import { prisma } from '../config/prisma.js'
import { asyncHandler } from '../utils/http.js'

export const listBanners = asyncHandler(async (req, res) => {
  const where = {}
  if (req.query.placement) where.placement = req.query.placement
  if (req.user?.role !== 'ADMIN' || req.query.includeInactive !== true) where.isActive = true

  const banners = await prisma.banner.findMany({
    where,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  })
  res.json({ success: true, data: banners })
})

export const createBanner = asyncHandler(async (req, res) => {
  const banner = await prisma.banner.create({ data: req.body })
  res.status(201).json({ success: true, data: banner })
})

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await prisma.banner.update({ where: { id: req.params.id }, data: req.body })
  res.json({ success: true, data: banner })
})

export const deleteBanner = asyncHandler(async (req, res) => {
  await prisma.banner.delete({ where: { id: req.params.id } })
  res.json({ success: true })
})
