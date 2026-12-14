import { prisma } from '../config/prisma.js'
import { ApiError } from '../utils/http.js'

const cartInclude = {
  items: {
    orderBy: { createdAt: 'asc' },
    include: {
      product: {
        include: {
          images: { orderBy: { position: 'asc' } },
          category: { select: { id: true, name: true, slug: true } },
        },
      },
      variant: { include: { inventory: true } },
    },
  },
}

export async function getOrCreateCart({ userId, guestId }) {
  if (userId) {
    const existing = await prisma.cart.findUnique({ where: { userId } })
    if (existing) return existing
    return prisma.cart.create({ data: { userId } })
  }
  if (!guestId) throw ApiError.badRequest('Unable to identify a cart for this session')
  const existing = await prisma.cart.findUnique({ where: { guestId } })
  if (existing) return existing
  return prisma.cart.create({ data: { guestId } })
}

/** Folds an anonymous cart into the customer's cart at sign-in. */
export async function mergeGuestCart(guestId, userId) {
  if (!guestId) return
  const guestCart = await prisma.cart.findUnique({ where: { guestId }, include: { items: true } })
  if (!guestCart) return

  const userCart = await getOrCreateCart({ userId })

  for (const item of guestCart.items) {
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
    })
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(existing.quantity + item.quantity, 20) },
      })
    } else {
      await prisma.cartItem.create({
        data: { cartId: userCart.id, productId: item.productId, variantId: item.variantId, quantity: item.quantity },
      })
    }
  }

  await prisma.cart.delete({ where: { id: guestCart.id } })
}

/** Loads a cart and shapes it for the storefront, with live stock checks. */
export async function loadCart(cartId) {
  const cart = await prisma.cart.findUnique({ where: { id: cartId }, include: cartInclude })
  if (!cart) throw ApiError.notFound('Cart not found')

  const items = cart.items.map((item) => {
    const stock = item.variant.inventory?.quantity ?? 0
    const unitPrice = Number(item.variant.priceOverride ?? item.product.price)
    const maxQuantity = Math.min(stock, 20)
    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      name: item.product.name,
      slug: item.product.slug,
      code: item.product.code,
      image: item.product.images[0]?.url || null,
      color: item.variant.color,
      colorHex: item.variant.colorHex,
      size: item.variant.size,
      unitPrice,
      quantity: item.quantity,
      lineTotal: Math.round(unitPrice * item.quantity * 100) / 100,
      stock,
      maxQuantity,
      inStock: stock > 0,
      available: stock >= item.quantity,
    }
  })

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  return { id: cart.id, items, itemCount: items.reduce((n, i) => n + i.quantity, 0), subtotal }
}
