import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { uniqueSlug } from '../utils/ids.js'

const withCounts = { _count: { select: { products: { where: { isActive: true } } } } }

export const listCollections = asyncHandler(async (req, res) => {
  const where = {}
  if (req.query.featured === 'true') where.isFeatured = true
  if (req.user?.role !== 'ADMIN' || req.query.includeInactive !== true) where.isActive = true

  const collections = await prisma.collection.findMany({
    where,
    include: withCounts,
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  })

  res.json({
    success: true,
    data: collections.map((collection) => ({
      ...collection,
      productCount: collection._count.products,
    })),
  })
})

export const getCollection = asyncHandler(async (req, res) => {
  const collection = await prisma.collection.findUnique({
    where: { slug: req.params.slug },
    include: withCounts,
  })
  if (!collection) throw ApiError.notFound('Collection not found')
  res.json({ success: true, data: { ...collection, productCount: collection._count.products } })
})

export const createCollection = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(prisma.collection, req.body.name)
  const collection = await prisma.collection.create({ data: { ...req.body, slug } })
  res.status(201).json({ success: true, data: collection })
})

export const updateCollection = asyncHandler(async (req, res) => {
  const { id } = req.params
  const existing = await prisma.collection.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Collection not found')

  const slug =
    req.body.name && req.body.name !== existing.name
      ? await uniqueSlug(prisma.collection, req.body.name, id)
      : existing.slug

  const collection = await prisma.collection.update({ where: { id }, data: { ...req.body, slug } })
  res.json({ success: true, data: collection })
})

export const deleteCollection = asyncHandler(async (req, res) => {
  const { id } = req.params
  const productCount = await prisma.product.count({ where: { collectionId: id } })
  if (productCount > 0) {
    throw ApiError.badRequest('Remove products from this collection before deleting it')
  }
  await prisma.collection.delete({ where: { id } })
  res.json({ success: true })
})
