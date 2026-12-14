import { v2 as cloudinary } from 'cloudinary'
import { env } from './env.js'

// Cloudinary is optional. When credentials are absent the upload route stores
// files on local disk instead, so the app still works out of the box.
export const cloudinaryEnabled = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
)

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  })
}

export { cloudinary }
