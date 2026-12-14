import { Router } from 'express'
import * as cart from '../controllers/cart.controller.js'
import { validate } from '../middleware/validate.js'
import { addCartItemSchema, updateCartItemSchema, applyCouponSchema } from '../validators/schemas.js'

const router = Router()

router.get('/', cart.getCart)
router.post('/items', validate(addCartItemSchema), cart.addItem)
router.patch('/items/:itemId', validate(updateCartItemSchema), cart.updateItem)
router.delete('/items/:itemId', cart.removeItem)
router.delete('/', cart.clearCart)
router.post('/coupon', validate(applyCouponSchema), cart.applyCoupon)

export default router
