import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { cloudinary, cloudinaryEnabled } from '../config/cloudinary.js'
import { ApiError, asyncHandler } from '../utils/http.js'

const UPLOAD_DIR = path.resolve('uploads')
if (!cloudinaryEnabled && !fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

const uploadBufferToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result)),
    )
    stream.end(buffer)
  })

/**
 * Accepts one or more image files and returns their public URLs.
 * Uses Cloudinary when credentials are configured, otherwise stores files
 * locally under /uploads so the app works without external services.
 */
export const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files?.length ? req.files : req.file ? [req.file] : []
  if (files.length === 0) throw ApiError.badRequest('No image files were provided')

  const results = []
  for (const file of files) {
    if (!file.mimetype?.startsWith('image/')) {
      throw ApiError.badRequest('Only image files can be uploaded')
    }
    if (cloudinaryEnabled) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, 'palki-couture')
      results.push({ url: uploaded.secure_url, publicId: uploaded.public_id, provider: 'cloudinary' })
    } else {
      const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname) || '.jpg'}`
      fs.writeFileSync(path.join(UPLOAD_DIR, name), file.buffer)
      results.push({ url: `/uploads/${name}`, provider: 'local' })
    }
  }

  res.status(201).json({ success: true, data: results, provider: cloudinaryEnabled ? 'cloudinary' : 'local' })
})
