import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await prisma.userAddress.findMany({
    where: { userId: req.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  })
  res.json({ success: true, data: addresses })
})

export const createAddress = asyncHandler(async (req, res) => {
  const body = req.body
  const count = await prisma.userAddress.count({ where: { userId: req.user.id } })
  const makeDefault = body.isDefault || count === 0

  const address = await prisma.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.userAddress.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } })
    }
    return tx.userAddress.create({
      data: { ...body, isDefault: makeDefault, userId: req.user.id },
    })
  })
  res.status(201).json({ success: true, data: address })
})

export const updateAddress = asyncHandler(async (req, res) => {
  const { id } = req.params
  const existing = await prisma.userAddress.findFirst({ where: { id, userId: req.user.id } })
  if (!existing) throw ApiError.notFound('Address not found')

  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.userAddress.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } })
    }
    return tx.userAddress.update({ where: { id }, data: req.body })
  })
  res.json({ success: true, data: address })
})

export const deleteAddress = asyncHandler(async (req, res) => {
  const { id } = req.params
  await prisma.userAddress.deleteMany({ where: { id, userId: req.user.id } })
  res.json({ success: true })
})
