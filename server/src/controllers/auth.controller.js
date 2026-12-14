import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { env } from '../config/env.js'
import { randomToken } from '../utils/ids.js'
import { getGuestId, setAuthCookie, clearAuthCookie, signToken } from '../middleware/auth.js'
import { mergeGuestCart } from '../services/cart.service.js'

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
})

const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw ApiError.conflict('An account with this email already exists')

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name, email, phone: phone || null, passwordHash, role: 'CUSTOMER' },
  })

  const guestId = getGuestId(req)
  if (guestId) await mergeGuestCart(guestId, user.id)

  setAuthCookie(res, signToken(user))
  res.status(201).json({ success: true, user: publicUser(user) })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.isActive) throw ApiError.unauthorized('Invalid email or password')

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) throw ApiError.unauthorized('Invalid email or password')

  const guestId = getGuestId(req)
  if (guestId) await mergeGuestCart(guestId, user.id)

  setAuthCookie(res, signToken(user))
  res.json({ success: true, user: publicUser(user) })
})

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res)
  res.json({ success: true })
})

export const me = asyncHandler(async (req, res) => {
  if (!req.user) throw ApiError.unauthorized()
  const user = await prisma.user.findUnique({ where: { id: req.user.id } })
  res.json({ success: true, user: publicUser(user) })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, phone: phone || null },
  })
  res.json({ success: true, user: publicUser(user) })
})

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await prisma.user.findUnique({ where: { id: req.user.id } })
  const valid = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!valid) throw ApiError.badRequest('Your current password is incorrect')

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 12) },
  })
  res.json({ success: true, message: 'Password updated' })
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body
  const user = await prisma.user.findUnique({ where: { email } })

  // Always respond with success so the endpoint cannot be used to enumerate accounts.
  const response = {
    success: true,
    message: 'If an account exists for that email, a reset link has been sent.',
  }

  if (!user) return res.json(response)

  const token = randomToken()
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: hashResetToken(token),
      resetTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 30),
    },
  })

  // No transactional email provider is configured. In development we return the
  // token so the reset flow is testable; in production it is only emailed and
  // never exposed through the API.
  if (!env.isProduction) {
    return res.json({
      ...response,
      devResetToken: token,
      devResetUrl: `${env.clientOrigins[0]}/reset-password?token=${token}`,
    })
  }
  return res.json(response)
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body
  const user = await prisma.user.findFirst({
    where: { resetToken: hashResetToken(token), resetTokenExpiresAt: { gt: new Date() } },
  })
  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired')

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(password, 12),
      resetToken: null,
      resetTokenExpiresAt: null,
    },
  })
  res.json({ success: true, message: 'Your password has been reset. You can now sign in.' })
})
