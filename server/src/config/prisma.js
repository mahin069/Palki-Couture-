import { PrismaClient } from '@prisma/client'
import { env } from './env.js'

// A single PrismaClient instance is reused across the process to avoid
// exhausting the database connection pool during development reloads.
const globalForPrisma = globalThis

export const prisma =
  globalForPrisma.__palkiPrisma ||
  new PrismaClient({
    log: env.isProduction ? ['error'] : ['error', 'warn'],
  })

if (!env.isProduction) {
  globalForPrisma.__palkiPrisma = prisma
}
