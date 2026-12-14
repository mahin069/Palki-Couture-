import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { uniqueSlug } from '../utils/ids.js'

const withCounts = {
  _count: { select: { products: { where: { isActive: true } } } },
}

export const listCategories = asyncHandler(async (req, res) => {
  const where = {}
  if (req.query.gender) where.gender = req.query.gender
  // Customers only ever see active categories.
  if (req.user?.role !== 'ADMIN' || req.query.includeInactive !== true) where.isActive = true

  const categories = await prisma.category.findMany({
    where,
    include: withCounts,
    orderBy: [{ gender: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
  })

  res.json({
    success: true,
    data: categories.map((category) => ({ ...category, productCount: category._count.products })),
  })
})

export const getCategory = asyncHandler(async (req, res) => {
  const category = await prisma.category.findUnique({
    where: { slug: req.params.slug },
    include: withCounts,
  })
  if (!category) throw ApiError.notFound('Category not found')
  res.json({ success: true, data: { ...category, productCount: category._count.products } })
})

export const createCategory = asyncHandler(async (req, res) => {
  const body = req.body
  const slug = await uniqueSlug(prisma.category, body.name)
  const category = await prisma.category.create({ data: { ...body, slug } })
  res.status(201).json({ success: true, data: category })
})

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params
  const existing = await prisma.category.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Category not found')

  const slug =
    req.body.name && req.body.name !== existing.name
      ? await uniqueSlug(prisma.category, req.body.name, id)
      : existing.slug

  const category = await prisma.category.update({ where: { id }, data: { ...req.body, slug } })
  res.json({ success: true, data: category })
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params
  const productCount = await prisma.product.count({ where: { categoryId: id } })
  if (productCount > 0) {
    throw ApiError.badRequest('Move or delete this category’s products before removing it')
  }
  await prisma.category.delete({ where: { id } })
  res.json({ success: true })
})
