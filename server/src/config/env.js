import dotenv from 'dotenv'

dotenv.config()

const required = ['DATABASE_URL', 'JWT_SECRET']

for (const key of required) {
  if (!process.env[key]) {
    // Fail fast rather than booting with insecure defaults.
    throw new Error(`Missing required environment variable: ${key}`)
  }
}

const toNumber = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: toNumber(process.env.PORT, 5000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  defaultDeliveryCharge: toNumber(process.env.DEFAULT_DELIVERY_CHARGE, 80),
  freeDeliveryThreshold: toNumber(process.env.FREE_DELIVERY_THRESHOLD, 5000),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  payments: {
    bkashBaseUrl: process.env.BKASH_BASE_URL || '',
    bkashAppKey: process.env.BKASH_APP_KEY || '',
    bkashAppSecret: process.env.BKASH_APP_SECRET || '',
    nagadBaseUrl: process.env.NAGAD_BASE_URL || '',
    nagadMerchantId: process.env.NAGAD_MERCHANT_ID || '',
    nagadMerchantKey: process.env.NAGAD_MERCHANT_KEY || '',
  },
  admin: {
    name: process.env.ADMIN_NAME || 'Store Administrator',
    email: process.env.ADMIN_EMAIL || '',
    password: process.env.ADMIN_PASSWORD || '',
  },
}
