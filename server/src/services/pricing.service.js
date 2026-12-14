import { prisma } from '../config/prisma.js'
import { ApiError } from '../utils/http.js'
import { getCommerceDefaults } from '../utils/settings.js'

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100

/**
 * Validates a coupon against the current subtotal and returns the discount
 * amount. Throws an ApiError with a helpful message when the coupon is not
 * applicable so the UI can explain why.
 */
export function evaluateCoupon(coupon, subtotal) {
  if (!coupon) throw ApiError.badRequest('Coupon code was not found')
  if (!coupon.isActive) throw ApiError.badRequest('This coupon is no longer active')

  const now = new Date()
  if (coupon.startsAt && coupon.startsAt > now) throw ApiError.badRequest('This coupon is not active yet')
  if (coupon.expiresAt && coupon.expiresAt < now) throw ApiError.badRequest('This coupon has expired')
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw ApiError.badRequest('This coupon has reached its usage limit')
  }

  const minOrder = Number(coupon.minOrderAmount) || 0
  if (subtotal < minOrder) {
    throw ApiError.badRequest(`This coupon requires a minimum order of BDT ${minOrder}`)
  }

  const value = Number(coupon.value)
  let discount = coupon.type === 'PERCENTAGE' ? (subtotal * value) / 100 : value
  discount = Math.min(discount, subtotal)
  return { code: coupon.code, discount: round2(discount), type: coupon.type, value }
}

/**
 * Single source of truth for order money math. Prices are always recomputed
 * on the server — values submitted by the client are never trusted.
 */
export async function computeTotals(subtotalInput, coupon = null) {
  const { deliveryCharge, freeDeliveryThreshold } = await getCommerceDefaults()
  const subtotal = round2(subtotalInput)
  const delivery = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : deliveryCharge
  const discount = coupon ? evaluateCoupon(coupon, subtotal).discount : 0
  const total = round2(subtotal - discount + delivery)

  return {
    subtotal,
    discount,
    deliveryCharge: delivery,
    total,
    appliedCoupon: coupon ? { code: coupon.code, discount, type: coupon.type, value: Number(coupon.value) } : null,
  }
}
