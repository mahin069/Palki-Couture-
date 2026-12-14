import { Router } from 'express'
import * as wishlist from '../controllers/wishlist.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { wishlistSchema } from '../validators/schemas.js'

const router = Router()

// A wishlist is tied to an account, so every route requires authentication.
router.use(requireAuth)
router.get('/', wishlist.getWishlist)
router.post('/', validate(wishlistSchema), wishlist.addToWishlist)
router.delete('/:productId', wishlist.removeFromWishlist)

export default router
