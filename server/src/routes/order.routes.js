import { Router } from 'express'
import * as orders from '../controllers/order.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { checkoutSchema, trackOrderSchema } from '../validators/schemas.js'

const router = Router()

// Public: track an order with its number and the phone used at checkout.
router.post('/track', validate(trackOrderSchema), orders.trackOrder)

// Checkout works for guests too, so only /mine and order lookup require auth.
router.post('/', validate(checkoutSchema), orders.createOrder)
router.get('/mine', requireAuth, orders.myOrders)
router.get('/:orderNumber', requireAuth, orders.getMyOrder)

export default router
