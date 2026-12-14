import { Router } from 'express'
import * as reviews from '../controllers/review.controller.js'
import { validate } from '../middleware/validate.js'
import { reviewSchema } from '../validators/schemas.js'

const router = Router()

router.get('/product/:productId', reviews.listProductReviews)
router.post('/', validate(reviewSchema), reviews.createReview)

export default router
