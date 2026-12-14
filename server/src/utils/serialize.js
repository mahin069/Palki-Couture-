import { Prisma } from '@prisma/client'

/**
 * Recursively converts Prisma Decimal values to plain numbers so that API
 * responses contain JSON numbers (not strings) for prices and totals.
 */
export function toPlain(value) {
  if (value === null || value === undefined) return value
  if (Prisma.Decimal.isDecimal(value)) return value.toNumber()
  if (value instanceof Date) return value.toISOString()
  if (Array.isArray(value)) return value.map(toPlain)
  if (typeof value === 'object') {
    const out = {}
    for (const [key, val] of Object.entries(value)) out[key] = toPlain(val)
    return out
  }
  return value
}

/**
 * Shapes a product record for storefront consumption: flattens the variant
 * matrix into colour/size options and computes aggregate stock + rating.
 */
export function serializeProduct(product) {
  if (!product) return null

  const variants = product.variants || []
  const colors = []
  const sizes = []
  let totalStock = 0
  let inStock = false

  const variantList = variants.map((variant) => {
    const stock = variant.inventory?.quantity ?? 0
    totalStock += stock
    if (stock > 0) inStock = true
    if (!colors.find((c) => c.value === variant.color)) {
      colors.push({ value: variant.color, hex: variant.colorHex })
    }
    if (!sizes.find((s) => s.value === variant.size)) {
      sizes.push({ value: variant.size })
    }
    return {
      id: variant.id,
      sku: variant.sku,
      color: variant.color,
      colorHex: variant.colorHex,
      size: variant.size,
      price: (variant.priceOverride ?? product.price)?.toString?.() ?? variant.priceOverride ?? product.price,
      stock,
    }
  })

  const reviews = product.reviews || []
  const rating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : product.rating ?? 0

  const plain = toPlain(product)
  delete plain.variants
  delete plain.reviews

  return {
    ...plain,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice != null ? Number(product.compareAtPrice) : null,
    colors,
    sizes,
    variants: variantList.map((v) => ({ ...v, price: Number(v.price) })),
    images: (product.images || []).map((img) => ({ id: img.id, url: img.url, alt: img.alt })),
    rating: Number(rating.toFixed(1)),
    reviewCount: reviews.length || product.reviewCount || 0,
    totalStock,
    inStock,
    isOnSale: product.compareAtPrice != null && Number(product.compareAtPrice) > Number(product.price),
  }
}

/** Compact product representation used in grids, rails and cart lines. */
export function serializeProductSummary(product) {
  const full = serializeProduct(product)
  if (!full) return null
  return {
    id: full.id,
    name: full.name,
    slug: full.slug,
    code: full.code,
    price: full.price,
    compareAtPrice: full.compareAtPrice,
    isOnSale: full.isOnSale,
    isNewArrival: full.isNewArrival,
    isBestSeller: full.isBestSeller,
    gender: full.gender,
    category: full.category ? { id: full.category.id, name: full.category.name, slug: full.category.slug } : null,
    images: full.images,
    colors: full.colors,
    sizes: full.sizes,
    rating: full.rating,
    reviewCount: full.reviewCount,
    inStock: full.inStock,
    totalStock: full.totalStock,
  }
}
