import { z } from 'zod'

const emptyToUndefined = (val) => (val === '' || val === null ? undefined : val)

/** Parses query-string booleans ("true"/"false") without the coerce pitfall. */
const booleanParam = z.preprocess(
  (val) => (val === undefined || val === '' ? undefined : val === 'true' || val === true),
  z.boolean().optional(),
)

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number')

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number')

// -- Auth -------------------------------------------------------------------
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: emailSchema,
  phone: z.preprocess(emptyToUndefined, phoneSchema.optional()),
  password: passwordSchema,
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
})

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  password: passwordSchema,
})

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.preprocess(emptyToUndefined, phoneSchema.optional()),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
})

// -- Addresses --------------------------------------------------------------
export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default('Home'),
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  phone: phoneSchema,
  district: z.string().trim().min(1, 'District is required'),
  city: z.string().trim().min(1, 'City is required'),
  address: z.string().trim().min(6, 'Address is required'),
  isDefault: z.boolean().optional().default(false),
})

// -- Catalog ----------------------------------------------------------------
export const variantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().optional(),
  color: z.string().trim().min(1, 'Colour is required'),
  colorHex: z.string().trim().optional().default('#000000'),
  size: z.string().trim().min(1, 'Size is required'),
  stock: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).optional(),
  priceOverride: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive().optional(),
  ),
})

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(140),
  code: z.string().trim().min(2, 'Product code is required').max(40),
  categoryId: z.string().min(1, 'Category is required'),
  collectionId: z.preprocess(emptyToUndefined, z.string().optional().nullable()),
  shortDescription: z.preprocess(emptyToUndefined, z.string().trim().max(240).optional()),
  description: z.string().trim().min(10, 'Description is required'),
  fabric: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  careInstructions: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  deliveryInfo: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  price: z.coerce.number().positive('Price must be greater than zero'),
  compareAtPrice: z.preprocess(emptyToUndefined, z.coerce.number().positive().optional().nullable()),
  gender: z.enum(['WOMEN', 'MEN', 'UNISEX']).default('WOMEN'),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  images: z
    .array(z.object({ url: z.string().trim().min(1), alt: z.string().trim().optional() }))
    .optional()
    .default([]),
  variants: z.array(variantSchema).min(1, 'At least one variation is required'),
})

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  q: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  category: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  collection: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  gender: z.preprocess(emptyToUndefined, z.enum(['WOMEN', 'MEN', 'UNISEX']).optional()),
  type: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  size: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  color: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  minPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  maxPrice: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  inStock: booleanParam,
  featured: booleanParam,
  newArrival: booleanParam,
  bestSeller: booleanParam,
  includeInactive: booleanParam,
  sort: z
    .enum(['featured', 'newest', 'price-asc', 'price-desc', 'name-asc', 'popular'])
    .default('featured'),
})

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  description: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  gender: z.enum(['WOMEN', 'MEN', 'UNISEX']).default('UNISEX'),
  image: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  sortOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
})

export const collectionSchema = z.object({
  name: z.string().trim().min(2, 'Collection name is required').max(80),
  description: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  coverImage: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
})

// -- Cart & wishlist --------------------------------------------------------
export const addCartItemSchema = z.object({
  variantId: z.string().min(1, 'A variation must be selected'),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
})

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(20),
})

export const wishlistSchema = z.object({ productId: z.string().min(1) })

// -- Orders -----------------------------------------------------------------
export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  phone: phoneSchema,
  email: emailSchema,
  district: z.string().trim().min(1, 'District is required'),
  city: z.string().trim().min(1, 'City is required'),
  address: z.string().trim().min(6, 'A complete delivery address is required'),
  note: z.preprocess(emptyToUndefined, z.string().trim().max(500).optional()),
  paymentMethod: z.enum(['COD', 'BKASH', 'NAGAD', 'CARD']).default('COD'),
  couponCode: z.preprocess(emptyToUndefined, z.string().trim().toUpperCase().optional()),
  saveAddress: z.boolean().optional().default(false),
})

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(4, 'Order number is required'),
  phone: phoneSchema,
})

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PLACED',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
  ]),
  note: z.preprocess(emptyToUndefined, z.string().trim().max(500).optional()),
})

export const paymentUpdateSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']),
  transactionId: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  providerRef: z.preprocess(emptyToUndefined, z.string().trim().optional()),
})

// -- Coupons & reviews ------------------------------------------------------
export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3, 'Coupon code is required').max(30),
  description: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  type: z.enum(['PERCENTAGE', 'FIXED']).default('PERCENTAGE'),
  value: z.coerce.number().positive('Discount value must be greater than zero'),
  minOrderAmount: z.coerce.number().min(0).optional().default(0),
  startsAt: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  expiresAt: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  usageLimit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
  isActive: z.boolean().optional().default(true),
})

export const applyCouponSchema = z.object({ code: z.string().trim().toUpperCase().min(1) })

export const validateCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(1, 'Enter a coupon code'),
  subtotal: z.coerce.number().min(0).default(0),
})

export const reviewSchema = z.object({
  productId: z.string().min(1),
  name: z.string().trim().min(2, 'Please add your name').max(60),
  rating: z.coerce.number().int().min(1, 'Choose a rating').max(5),
  title: z.preprocess(emptyToUndefined, z.string().trim().max(120).optional()),
  body: z.string().trim().min(5, 'Please write a short review').max(1200),
})

export const reviewModerationSchema = z.object({ isApproved: z.boolean() })

// -- Content ----------------------------------------------------------------
export const newsletterSchema = z.object({ email: emailSchema })

export const bannerSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(140),
  subtitle: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  image: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  link: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  ctaLabel: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  placement: z.enum(['HOME_HERO', 'HOME_EDITORIAL', 'CATEGORY_WOMEN', 'CATEGORY_MEN', 'PROMO_STRIP']).default('HOME_HERO'),
  sortOrder: z.coerce.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
})

export const settingsSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.array(z.any()), z.record(z.any())]))

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: emailSchema,
  phone: z.preprocess(emptyToUndefined, phoneSchema.optional()),
  subject: z.preprocess(emptyToUndefined, z.string().trim().max(120).optional()),
  message: z.string().trim().min(10, 'Please tell us a little more').max(2000),
})
