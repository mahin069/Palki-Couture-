import { Router } from 'express'
import * as admin from '../controllers/admin.controller.js'
import * as products from '../controllers/product.controller.js'
import * as categories from '../controllers/category.controller.js'
import * as collections from '../controllers/collection.controller.js'
import * as orders from '../controllers/order.controller.js'
import * as coupons from '../controllers/coupon.controller.js'
import * as reviews from '../controllers/review.controller.js'
import * as banners from '../controllers/banner.controller.js'
import * as content from '../controllers/content.controller.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  productSchema,
  categorySchema,
  collectionSchema,
  couponSchema,
  bannerSchema,
  settingsSchema,
  listQuerySchema,
  updateOrderStatusSchema,
  paymentUpdateSchema,
  reviewModerationSchema,
} from '../validators/schemas.js'

const router = Router()

// Every admin route requires an authenticated administrator.
router.use(requireAuth, requireAdmin)

// Products on the admin list must include unpublished items.
const includeInactive = (req, _res, next) => {
  req.query.includeInactive = 'true'
  next()
}

// -- Dashboard / analytics --------------------------------------------------
router.get('/dashboard', admin.getDashboard)

// -- Products ---------------------------------------------------------------
router.get('/products', includeInactive, validate(listQuerySchema, 'query'), products.listProducts)
router.post('/products', validate(productSchema), products.createProduct)
router.patch('/products/:id', validate(productSchema), products.updateProduct)
router.delete('/products/:id', products.deleteProduct)
router.patch('/inventory/:variantId', products.updateInventory)

// -- Catalog taxonomy -------------------------------------------------------
router.post('/categories', validate(categorySchema), categories.createCategory)
router.patch('/categories/:id', validate(categorySchema), categories.updateCategory)
router.delete('/categories/:id', categories.deleteCategory)

router.post('/collections', validate(collectionSchema), collections.createCollection)
router.patch('/collections/:id', validate(collectionSchema), collections.updateCollection)
router.delete('/collections/:id', collections.deleteCollection)

// -- Orders -----------------------------------------------------------------
router.get('/orders', orders.listOrders)
router.get('/orders/:id', orders.getOrder)
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), orders.updateOrderStatus)
router.patch('/orders/:id/payment', validate(paymentUpdateSchema), orders.updateOrderPayment)

// -- Customers & inventory --------------------------------------------------
router.get('/customers', admin.listCustomers)
router.get('/customers/:id', admin.getCustomer)
router.get('/inventory', admin.listInventory)

// -- Coupons ----------------------------------------------------------------
router.get('/coupons', coupons.listCoupons)
router.post('/coupons', validate(couponSchema), coupons.createCoupon)
router.patch('/coupons/:id', validate(couponSchema), coupons.updateCoupon)
router.delete('/coupons/:id', coupons.deleteCoupon)

// -- Reviews ----------------------------------------------------------------
router.get('/reviews', reviews.listAllReviews)
router.patch('/reviews/:id', validate(reviewModerationSchema), reviews.moderateReview)
router.delete('/reviews/:id', reviews.deleteReview)

// -- Banners ----------------------------------------------------------------
router.get('/banners', includeInactive, banners.listBanners)
router.post('/banners', validate(bannerSchema), banners.createBanner)
router.patch('/banners/:id', validate(bannerSchema), banners.updateBanner)
router.delete('/banners/:id', banners.deleteBanner)

// -- Editable content & policies -------------------------------------------
router.get('/content', content.getAdminContent)
router.put('/content', validate(settingsSchema), content.updateContent)
router.get('/messages', content.listContactMessages)
router.patch('/messages/:id', content.markContactMessageRead)
router.delete('/messages/:id', content.deleteContactMessage)

export default router
