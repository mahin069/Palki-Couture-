import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { evaluateCoupon } from '../services/pricing.service.js'

/** Public: validate a coupon code against a supplied subtotal (cart preview). */
export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } })
  const result = evaluateCoupon(coupon, Number(subtotal) || 0)
  res.json({ success: true, data: result })
})

export const listCoupons = asyncHandler(async (_req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ success: true, data: coupons.map((c) => ({ ...c, value: Number(c.value), minOrderAmount: Number(c.minOrderAmount) })) })
})

export const createCoupon = asyncHandler(async (req, res) => {
  const body = { ...req.body, code: req.body.code.toUpperCase() }
  const existing = await prisma.coupon.findUnique({ where: { code: body.code } })
  if (existing) throw ApiError.conflict('A coupon with this code already exists')
  const coupon = await prisma.coupon.create({ data: body })
  res.status(201).json({ success: true, data: coupon })
})

export const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params
  const existing = await prisma.coupon.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Coupon not found')

  const body = { ...req.body }
  if (body.code) body.code = body.code.toUpperCase()

  const coupon = await prisma.coupon.update({ where: { id }, data: body })
  res.json({ success: true, data: coupon })
})

export const deleteCoupon = asyncHandler(async (req, res) => {
  await prisma.coupon.delete({ where: { id: req.params.id } })
  res.json({ success: true })
})
