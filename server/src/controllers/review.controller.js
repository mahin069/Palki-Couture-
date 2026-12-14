import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'

export const listProductReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { productId: req.params.productId, isApproved: true },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: reviews })
})

export const createReview = asyncHandler(async (req, res) => {
  const { productId, name, rating, title, body } = req.body
  const product = await prisma.product.findUnique({ where: { id: productId } })
  if (!product) throw ApiError.notFound('Product not found')

  const review = await prisma.review.create({
    data: {
      productId,
      userId: req.user?.id || null,
      name,
      rating,
      title: title || null,
      body,
      // Reviews from signed-in customers publish immediately; the rest wait for approval.
      isApproved: Boolean(req.user),
    },
  })
  res.status(201).json({
    success: true,
    data: review,
    message: req.user ? 'Thank you — your review is live.' : 'Thank you — your review will appear once approved.',
  })
})

export const listAllReviews = asyncHandler(async (req, res) => {
  const where = {}
  if (req.query.approved === 'true') where.isApproved = true
  if (req.query.approved === 'false') where.isApproved = false
  const reviews = await prisma.review.findMany({
    where,
    include: { product: { select: { id: true, name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: reviews })
})

export const moderateReview = asyncHandler(async (req, res) => {
  const review = await prisma.review.update({
    where: { id: req.params.id },
    data: { isApproved: req.body.isApproved },
  })
  res.json({ success: true, data: review })
})

export const deleteReview = asyncHandler(async (req, res) => {
  await prisma.review.delete({ where: { id: req.params.id } })
  res.json({ success: true })
})
