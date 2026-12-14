import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { serializeProductSummary } from '../utils/serialize.js'

const summaryInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: 'asc' } },
  variants: { include: { inventory: true } },
  reviews: { select: { rating: true } },
}

const ensureWishlist = async (userId) => {
  const existing = await prisma.wishlist.findUnique({ where: { userId } })
  if (existing) return existing
  return prisma.wishlist.create({ data: { userId } })
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await ensureWishlist(req.user.id)
  const items = await prisma.wishlistItem.findMany({
    where: { wishlistId: wishlist.id },
    orderBy: { createdAt: 'desc' },
    include: { product: { include: summaryInclude } },
  })

  res.json({
    success: true,
    data: {
      id: wishlist.id,
      items: items.map((item) => ({
        id: item.id,
        addedAt: item.createdAt,
        product: serializeProductSummary(item.product),
      })),
    },
  })
})

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body
  const product = await prisma.product.findUnique({ where: { id: productId } })
  if (!product) throw ApiError.notFound('Product not found')

  const wishlist = await ensureWishlist(req.user.id)
  await prisma.wishlistItem.upsert({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    update: {},
    create: { wishlistId: wishlist.id, productId },
  })
  res.status(201).json({ success: true, message: 'Added to wishlist' })
})

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params
  const wishlist = await ensureWishlist(req.user.id)
  await prisma.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id, productId } })
  res.json({ success: true, message: 'Removed from wishlist' })
})
