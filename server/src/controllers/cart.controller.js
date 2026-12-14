import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { ensureGuestId } from '../middleware/auth.js'
import { getOrCreateCart, loadCart } from '../services/cart.service.js'
import { computeTotals } from '../services/pricing.service.js'

const identityFor = (req, res) => (req.user ? { userId: req.user.id } : { guestId: ensureGuestId(req, res) })

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(identityFor(req, res))
  res.json({ success: true, data: await loadCart(cart.id) })
})

export const addItem = asyncHandler(async (req, res) => {
  const { variantId, quantity } = req.body
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { inventory: true, product: { select: { isActive: true } } },
  })
  if (!variant || !variant.isActive || !variant.product.isActive) {
    throw ApiError.notFound('That variation is no longer available')
  }

  const available = variant.inventory?.quantity ?? 0
  if (available <= 0) throw ApiError.badRequest('That size and colour is out of stock')

  const cart = await getOrCreateCart(identityFor(req, res))
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
  })

  const nextQuantity = Math.min((existing?.quantity || 0) + quantity, available, 20)
  if (nextQuantity <= 0) throw ApiError.badRequest('That size and colour is out of stock')

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQuantity } })
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: variant.productId, variantId, quantity: nextQuantity },
    })
  }

  res.status(201).json({ success: true, data: await loadCart(cart.id) })
})

export const updateItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params
  const { quantity } = req.body
  const cart = await getOrCreateCart(identityFor(req, res))

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { variant: { include: { inventory: true } } },
  })
  if (!item) throw ApiError.notFound('Cart item not found')

  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } })
  } else {
    const available = item.variant.inventory?.quantity ?? 0
    if (quantity > available) {
      throw ApiError.badRequest(`Only ${available} left in this variation`)
    }
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } })
  }

  res.json({ success: true, data: await loadCart(cart.id) })
})

export const removeItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params
  const cart = await getOrCreateCart(identityFor(req, res))
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } })
  res.json({ success: true, data: await loadCart(cart.id) })
})

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(identityFor(req, res))
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
  res.json({ success: true, data: await loadCart(cart.id) })
})

/** Validates a coupon against the current cart without persisting anything. */
export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body
  const cart = await getOrCreateCart(identityFor(req, res))
  const snapshot = await loadCart(cart.id)

  const coupon = await prisma.coupon.findUnique({ where: { code } })
  // evaluateCoupon throws a helpful message when the coupon is not applicable.
  const totals = await computeTotals(snapshot.subtotal, coupon)
  res.json({ success: true, data: totals })
})
