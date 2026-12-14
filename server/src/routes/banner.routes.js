import { Router } from 'express'
import * as banners from '../controllers/banner.controller.js'

const router = Router()

router.get('/', banners.listBanners)

export default router
