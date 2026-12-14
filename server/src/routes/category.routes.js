import { Router } from 'express'
import * as categories from '../controllers/category.controller.js'

const router = Router()

router.get('/', categories.listCategories)
router.get('/:slug', categories.getCategory)

export default router
