import { Router } from 'express'
import * as collections from '../controllers/collection.controller.js'

const router = Router()

router.get('/', collections.listCollections)
router.get('/:slug', collections.getCollection)

export default router
