import { Router } from 'express'
import multer from 'multer'
import * as upload from '../controllers/upload.controller.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

// Files are held in memory and streamed to Cloudinary or written to disk.
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 8 },
})

router.post('/', requireAdmin, memoryUpload.array('images', 8), upload.uploadImages)

export default router
