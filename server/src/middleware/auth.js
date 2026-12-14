import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { ApiError } from '../utils/http.js'

export const AUTH_COOKIE = 'palki_token'

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSecure ? 'none' : 'lax',
  maxAge: 1000 * 60 * 60 * 24 * 7,
  path: '/',
})

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  })
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, cookieOptions())
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions(), maxAge: 0 })
}

const readToken = (req) => {
  if (req.cookies?.[AUTH_COOKIE]) return req.cookies[AUTH_COOKIE]
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) return header.slice(7)
  return null
}

/**
 * Resolves the caller if a valid token is present. Never rejects — used for
 * routes that behave differently for signed-in customers (e.g. cart, wishlist).
 */
export async function attachUser(req, _res, next) {
  try {
    const token = readToken(req)
    if (!token) return next()
    const payload = jwt.verify(token, env.jwtSecret)
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true },
    })
    if (user && user.isActive) req.user = user
    return next()
  } catch {
    // Invalid or expired token — treat the request as anonymous.
    return next()
  }
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized())
  return next()
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized())
  if (req.user.role !== 'ADMIN') return next(ApiError.forbidden('Administrator access required'))
  return next()
}

/**
 * Provides a stable identifier for anonymous visitors so guest carts persist
 * across requests until the visitor signs in.
 */
export const GUEST_COOKIE = 'palki_guest'

export function ensureGuestId(req, res) {
  if (req.user) return null
  let guestId = req.cookies?.[GUEST_COOKIE]
  if (!guestId) {
    guestId = `guest_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    res.cookie(GUEST_COOKIE, guestId, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: env.cookieSecure ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 30,
      path: '/',
    })
  }
  return guestId
}

export function getGuestId(req) {
  if (req.user) return null
  return req.cookies?.[GUEST_COOKIE] || null
}
