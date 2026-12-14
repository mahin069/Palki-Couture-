import { Router } from 'express'
import * as products from '../controllers/product.controller.js'
import { validate } from '../middleware/validate.js'
import { listQuerySchema } from '../validators/schemas.js'

const router = Router()

router.get('/', validate(listQuerySchema, 'query'), products.listProducts)
router.get('/facets', products.getProductFacets)
router.get('/:identifier', products.getProduct)

export default router
