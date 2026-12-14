import { Router } from 'express'
import * as coupons from '../controllers/coupon.controller.js'
import { validate } from '../middleware/validate.js'
import { validateCouponSchema } from '../validators/schemas.js'

const router = Router()

// Public: the cart uses this to preview a discount before checkout.
router.post('/validate', validate(validateCouponSchema), coupons.validateCoupon)

export default router
