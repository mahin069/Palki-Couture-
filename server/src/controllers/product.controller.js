import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { serializeProduct, serializeProductSummary } from '../utils/serialize.js'
import { slugify, uniqueSlug } from '../utils/ids.js'

const summaryInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: 'asc' } },
  variants: { include: { inventory: true } },
  reviews: { select: { rating: true } },
}

const detailInclude = {
  category: true,
  collection: true,
  images: { orderBy: { position: 'asc' } },
  variants: { include: { inventory: true } },
  reviews: {
    where: { isApproved: true },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true } } },
  },
}

/** Translates validated query params into a Prisma `where` clause. */
const buildWhere = (query, { publicOnly }) => {
  const where = {}
  if (publicOnly) where.isActive = true

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: 'insensitive' } },
      { code: { contains: query.q, mode: 'insensitive' } },
      { shortDescription: { contains: query.q, mode: 'insensitive' } },
      { category: { name: { contains: query.q, mode: 'insensitive' } } },
      { collection: { name: { contains: query.q, mode: 'insensitive' } } },
      { tags: { has: query.q } },
    ]
  }
  if (query.category) where.category = { slug: query.category }
  if (query.collection) where.collection = { slug: query.collection }
  if (query.gender) where.gender = query.gender
  if (query.type) where.tags = { has: query.type }
  if (query.featured) where.isFeatured = true
  if (query.newArrival) where.isNewArrival = true
  if (query.bestSeller) where.isBestSeller = true

  if (query.minPrice != null || query.maxPrice != null) {
    where.price = {}
    if (query.minPrice != null) where.price.gte = query.minPrice
    if (query.maxPrice != null) where.price.lte = query.maxPrice
  }

  if (query.size || query.color || query.inStock) {
    where.variants = { some: {} }
    if (query.size) where.variants.some.size = query.size
    if (query.color) where.variants.some.color = query.color
    if (query.inStock) where.variants.some.inventory = { quantity: { gt: 0 } }
  }

  return where
}

const orderByFor = (sort) => {
  switch (sort) {
    case 'newest':
      return [{ createdAt: 'desc' }]
    case 'price-asc':
      return [{ price: 'asc' }]
    case 'price-desc':
      return [{ price: 'desc' }]
    case 'name-asc':
      return [{ name: 'asc' }]
    case 'popular':
      return [{ isBestSeller: 'desc' }, { createdAt: 'desc' }]
    case 'featured':
    default:
      return [{ isFeatured: 'desc' }, { createdAt: 'desc' }]
  }
}

export const listProducts = asyncHandler(async (req, res) => {
  const query = req.query
  const publicOnly = req.user?.role !== 'ADMIN' || query.includeInactive !== true
  const where = buildWhere(query, { publicOnly })
  const page = query.page || 1
  const limit = query.limit || 12

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: summaryInclude,
      orderBy: orderByFor(query.sort),
      skip: (page - 1) * limit,
      take: limit,
    }),
  ])

  res.json({
    success: true,
    data: products.map(serializeProductSummary),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  })
})

export const getProductFacets = asyncHandler(async (_req, res) => {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { price: true, variants: { select: { size: true, color: true, colorHex: true } } },
  })

  const sizes = new Set()
  const colors = new Map()
  let maxPrice = 0
  for (const product of products) {
    maxPrice = Math.max(maxPrice, Number(product.price))
    for (const variant of product.variants) {
      sizes.add(variant.size)
      if (!colors.has(variant.color)) colors.set(variant.color, variant.colorHex)
    }
  }

  res.json({
    success: true,
    data: {
      sizes: [...sizes],
      colors: [...colors].map(([value, hex]) => ({ value, hex })),
      maxPrice: Math.ceil(maxPrice / 100) * 100 || 1000,
    },
  })
})

export const getProduct = asyncHandler(async (req, res) => {
  const { identifier } = req.params
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: identifier }, { id: identifier }, { code: identifier }] },
    include: detailInclude,
  })
  if (!product || (!product.isActive && req.user?.role !== 'ADMIN')) {
    throw ApiError.notFound('Product not found')
  }

  const related = await prisma.product.findMany({
    where: { isActive: true, categoryId: product.categoryId, NOT: { id: product.id } },
    include: summaryInclude,
    take: 4,
    orderBy: { isFeatured: 'desc' },
  })

  const serialized = serializeProduct(product)
  serialized.reviews = (product.reviews || []).map((review) => ({
    id: review.id,
    name: review.name || review.user?.name || 'Verified customer',
    rating: review.rating,
    title: review.title,
    body: review.body,
    createdAt: review.createdAt,
  }))

  res.json({
    success: true,
    data: serialized,
    related: related.map(serializeProductSummary),
  })
})

const generateSku = (code, color, size) => `${code}-${slugify(color)}-${slugify(size)}`.toUpperCase()

const persistVariants = async (tx, product, variants) => {
  const incomingIds = variants.filter((v) => v.id).map((v) => v.id)

  // Existing variations not present in the payload are deactivated rather than
  // deleted so historical orders keep their references.
  await tx.productVariant.updateMany({
    where: { productId: product.id, NOT: { id: { in: incomingIds } } },
    data: { isActive: false },
  })

  for (const variant of variants) {
    const data = {
      sku: variant.sku || generateSku(product.code, variant.color, variant.size),
      color: variant.color,
      colorHex: variant.colorHex || '#000000',
      size: variant.size,
      priceOverride: variant.priceOverride ?? null,
      isActive: true,
    }
    let saved
    if (variant.id) {
      saved = await tx.productVariant.update({ where: { id: variant.id }, data })
    } else {
      saved = await tx.productVariant.create({ data: { ...data, productId: product.id } })
    }
    await tx.inventory.upsert({
      where: { variantId: saved.id },
      update: {
        quantity: variant.stock ?? 0,
        ...(variant.lowStockThreshold != null ? { lowStockThreshold: variant.lowStockThreshold } : {}),
      },
      create: {
        variantId: saved.id,
        quantity: variant.stock ?? 0,
        lowStockThreshold: variant.lowStockThreshold ?? 5,
      },
    })
  }
}

export const createProduct = asyncHandler(async (req, res) => {
  const body = req.body
  const slug = await uniqueSlug(prisma.product, body.name)

  const codeExists = await prisma.product.findUnique({ where: { code: body.code } })
  if (codeExists) throw ApiError.conflict('A product with this code already exists')

  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        name: body.name,
        slug,
        code: body.code,
        shortDescription: body.shortDescription || null,
        description: body.description,
        fabric: body.fabric || null,
        careInstructions: body.careInstructions || null,
        deliveryInfo: body.deliveryInfo || null,
        tags: body.tags || [],
        price: body.price,
        compareAtPrice: body.compareAtPrice ?? null,
        gender: body.gender,
        categoryId: body.categoryId,
        collectionId: body.collectionId || null,
        isActive: body.isActive,
        isFeatured: body.isFeatured,
        isNewArrival: body.isNewArrival,
        isBestSeller: body.isBestSeller,
      },
    })

    if (body.images?.length) {
      await tx.productImage.createMany({
        data: body.images.map((img, index) => ({
          productId: created.id,
          url: img.url,
          alt: img.alt || body.name,
          position: index,
        })),
      })
    }
    await persistVariants(tx, created, body.variants)
    return created
  })

  const full = await prisma.product.findUnique({ where: { id: product.id }, include: detailInclude })
  res.status(201).json({ success: true, data: serializeProduct(full) })
})

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params
  const body = req.body

  const existing = await prisma.product.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Product not found')

  if (body.code && body.code !== existing.code) {
    const codeTaken = await prisma.product.findUnique({ where: { code: body.code } })
    if (codeTaken) throw ApiError.conflict('A product with this code already exists')
  }

  const slug =
    body.name && body.name !== existing.name
      ? await uniqueSlug(prisma.product, body.name, id)
      : existing.slug

  await prisma.$transaction(async (tx) => {
    const updated = await tx.product.update({
      where: { id },
      data: {
        name: body.name,
        slug,
        code: body.code,
        shortDescription: body.shortDescription || null,
        description: body.description,
        fabric: body.fabric || null,
        careInstructions: body.careInstructions || null,
        deliveryInfo: body.deliveryInfo || null,
        tags: body.tags || [],
        price: body.price,
        compareAtPrice: body.compareAtPrice ?? null,
        gender: body.gender,
        categoryId: body.categoryId,
        collectionId: body.collectionId || null,
        isActive: body.isActive,
        isFeatured: body.isFeatured,
        isNewArrival: body.isNewArrival,
        isBestSeller: body.isBestSeller,
      },
    })

    await tx.productImage.deleteMany({ where: { productId: id } })
    if (body.images?.length) {
      await tx.productImage.createMany({
        data: body.images.map((img, index) => ({
          productId: id,
          url: img.url,
          alt: img.alt || body.name,
          position: index,
        })),
      })
    }
    await persistVariants(tx, updated, body.variants)
  })

  const full = await prisma.product.findUnique({ where: { id }, include: detailInclude })
  res.json({ success: true, data: serializeProduct(full) })
})

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params
  const product = await prisma.product.findUnique({ where: { id }, include: { orderItems: true } })
  if (!product) throw ApiError.notFound('Product not found')

  // Products that appear on historical orders are archived instead of deleted.
  if (product.orderItems.length > 0) {
    await prisma.product.update({ where: { id }, data: { isActive: false, isFeatured: false } })
    return res.json({ success: true, archived: true, message: 'Product archived (linked to past orders)' })
  }

  await prisma.product.delete({ where: { id } })
  res.json({ success: true, message: 'Product deleted' })
})

export const updateInventory = asyncHandler(async (req, res) => {
  const { variantId } = req.params
  const { quantity, lowStockThreshold } = req.body
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } })
  if (!variant) throw ApiError.notFound('Variation not found')

  const inventory = await prisma.inventory.upsert({
    where: { variantId },
    update: {
      ...(quantity != null ? { quantity: Number(quantity) } : {}),
      ...(lowStockThreshold != null ? { lowStockThreshold: Number(lowStockThreshold) } : {}),
    },
    create: {
      variantId,
      quantity: Number(quantity) || 0,
      lowStockThreshold: Number(lowStockThreshold) || 5,
    },
  })
  res.json({ success: true, data: inventory })
})
