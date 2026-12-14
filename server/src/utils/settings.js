import { prisma } from '../config/prisma.js'
import { env } from '../config/env.js'
import { DEFAULT_SETTINGS } from './defaultSettings.js'

export { DEFAULT_SETTINGS }

const parseValue = (raw) => {
  if (typeof raw !== 'string') return raw
  const trimmed = raw.trim()
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed)
    } catch {
      return raw
    }
  }
  return raw
}

/** Returns every setting merged over the defaults. */
export async function getSettings() {
  const rows = await prisma.siteSetting.findMany()
  const stored = Object.fromEntries(rows.map((row) => [row.key, parseValue(row.value)]))
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function getSetting(key) {
  const row = await prisma.siteSetting.findUnique({ where: { key } })
  return row ? parseValue(row.value) : DEFAULT_SETTINGS[key]
}

/** Upserts a batch of settings, serialising complex values to JSON. */
export async function updateSettings(entries) {
  const operations = Object.entries(entries).map(([key, value]) => {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value)
    return prisma.siteSetting.upsert({
      where: { key },
      update: { value: serialized },
      create: { key, value: serialized },
    })
  })
  await prisma.$transaction(operations)
  return getSettings()
}

export const getCommerceDefaults = async () => {
  const settings = await getSettings()
  return {
    deliveryCharge: Number(settings['commerce.deliveryCharge']) || env.defaultDeliveryCharge,
    freeDeliveryThreshold:
      Number(settings['commerce.freeDeliveryThreshold']) || env.freeDeliveryThreshold,
  }
}
