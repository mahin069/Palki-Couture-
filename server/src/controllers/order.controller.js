import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/http.js'
import { generateOrderNumber } from '../utils/ids.js'
import { computeTotals } from '../services/pricing.service.js'

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100

const ORDER_ITEMS_INCLUDE = {
  items: true,
  payment: true,
}

const serializeOrder = (order) => ({
  id: order.id,
  orderNumber: order.orderNumber,
  status: order.status,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  customer: {
    fullName: order.fullName,
    phone: order.phone,
    email: order.email,
    district: order.district,
    city: order.city,
    address: order.address,
    note: order.note,
  },
  subtotal: Number(order.subtotal),
  discount: Number(order.discount),
  deliveryCharge: Number(order.deliveryCharge),
  total: Number(order.total),
  couponCode: order.couponCode,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
  items: (order.items || []).map((item) => ({
    id: item.id,
    productId: item.productId,
    name: item.name,
    code: item.code,
    color: item.color,
    size: item.size,
    unitPrice: Number(item.unitPrice),
    quantity: item.quantity,
    lineTotal: Number(item.lineTotal),
  })),
  payment: order.payment
    ? {
        method: order.payment.method,
        status: order.payment.status,
        amount: Number(order.payment.amount),
        transactionId: order.payment.transactionId,
      }
    : null,
  // Consumed by the frontend to render the tracking timeline.
  timeline: buildTimeline(order),
})

const STATUS_FLOW = ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED']

const buildTimeline = (order) => {
  const currentIndex = STATUS_FLOW.indexOf(order.status)
  const isTerminal = order.status === 'CANCELLED' || order.status === 'REFUNDED'
  return STATUS_FLOW.map((status, index) => ({
    status,
    reached: !isTerminal && currentIndex >= index,
    current: order.status === status,
  })).concat(
    isTerminal ? [{ status: order.status, reached: true, current: true }] : [],
  )
}

export const createOrder = asyncHandler(async (req, res) => {
  const body = req.body

  // Locate the active cart (customer or guest).
  const cart = req.user
    ? await prisma.cart.findUnique({ where: { userId: req.user.id } })
    : await prisma.cart.findUnique({ where: { guestId: req.cookies?.palki_guest || '__none__' } })

  const cartItems = cart
    ? await prisma.cartItem.findMany({
        where: { cartId: cart.id },
        include: { variant: { include: { inventory: true } }, product: true },
      })
    : []

  if (cartItems.length === 0) throw ApiError.badRequest('Your bag is empty')

  // Re-validate every line against live stock and current prices.
  for (const item of cartItems) {
    const available = item.variant.inventory?.quantity ?? 0
    if (!item.variant.isActive || !item.product.isActive) {
      throw ApiError.badRequest(`${item.product.name} is no longer available`)
    }
    if (available < item.quantity) {
      throw ApiError.badRequest(`Only ${available} left of ${item.product.name} (${item.variant.size}/${item.variant.color})`)
    }
  }

  const subtotal = cartItems.reduce((sum, item) => {
    const unitPrice = Number(item.variant.priceOverride ?? item.product.price)
    return sum + unitPrice * item.quantity
  }, 0)

  const coupon = body.couponCode
    ? await prisma.coupon.findUnique({ where: { code: body.couponCode } })
    : null
  const totals = await computeTotals(subtotal, coupon)

  const order = await prisma.$transaction(async (tx) => {
    // Create the order with server-computed totals only.
    let created
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        created = await tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            userId: req.user?.id || null,
            fullName: body.fullName,
            phone: body.phone,
            email: body.email,
            district: body.district,
            city: body.city,
            address: body.address,
            note: body.note || null,
            subtotal: totals.subtotal,
            discount: totals.discount,
            deliveryCharge: totals.deliveryCharge,
            total: totals.total,
            couponCode: totals.appliedCoupon?.code || null,
            status: 'PLACED',
            paymentMethod: body.paymentMethod,
            paymentStatus: 'PENDING',
            items: {
              create: cartItems.map((item) => {
                const unitPrice = Number(item.variant.priceOverride ?? item.product.price)
                return {
                  productId: item.productId,
                  variantId: item.variantId,
                  name: item.product.name,
                  code: item.product.code,
                  color: item.variant.color,
                  size: item.variant.size,
                  unitPrice,
                  quantity: item.quantity,
                  lineTotal: round2(unitPrice * item.quantity),
                }
              }),
            },
            payment: {
              create: { method: body.paymentMethod, status: 'PENDING', amount: totals.total },
            },
          },
          include: ORDER_ITEMS_INCLUDE,
        })
        break
      } catch (error) {
        if (error.code === 'P2002' && attempt < 4) continue // order number collision
        throw error
      }
    }

    // Atomically decrement stock; the guard prevents overselling under concurrency.
    for (const item of cartItems) {
      const result = await tx.inventory.updateMany({
        where: { variantId: item.variantId, quantity: { gte: item.quantity } },
        data: { quantity: { decrement: item.quantity } },
      })
      if (result.count === 0) {
        throw ApiError.badRequest(`Insufficient stock for ${item.product.name}`)
      }
    }

    if (coupon) {
      await tx.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } })
    }

    // Empty the cart now that it has become an order.
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })

    if (body.saveAddress && req.user) {
      await tx.userAddress.create({
        data: {
          userId: req.user.id,
          label: 'Saved from checkout',
          fullName: body.fullName,
          phone: body.phone,
          district: body.district,
          city: body.city,
          address: body.address,
        },
      })
    }

    return created
  })

  res.status(201).json({
    success: true,
    data: serializeOrder(order),
    // Online payment requires configured merchant credentials; COD needs none.
    paymentRequired: body.paymentMethod !== 'COD',
  })
})

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: ORDER_ITEMS_INCLUDE,
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: orders.map(serializeOrder) })
})

export const getMyOrder = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: ORDER_ITEMS_INCLUDE,
  })
  if (!order) throw ApiError.notFound('Order not found')
  if (order.userId && order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw ApiError.forbidden()
  }
  res.json({ success: true, data: serializeOrder(order) })
})

/** Public tracking: requires the order number and the phone used at checkout. */
export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber, phone } = req.body
  const order = await prisma.order.findUnique({
    where: { orderNumber: orderNumber.trim().toUpperCase() },
    include: ORDER_ITEMS_INCLUDE,
  })
  if (!order || order.phone !== phone) {
    throw ApiError.notFound('We could not find an order with those details')
  }
  res.json({ success: true, data: serializeOrder(order) })
})

// -- Admin ------------------------------------------------------------------

export const listOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Math.min(Number(req.query.limit) || 20, 100)
  const where = {}
  if (req.query.status) where.status = req.query.status
  if (req.query.q) {
    where.OR = [
      { orderNumber: { contains: req.query.q, mode: 'insensitive' } },
      { fullName: { contains: req.query.q, mode: 'insensitive' } },
      { phone: { contains: req.query.q } },
      { email: { contains: req.query.q, mode: 'insensitive' } },
    ]
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: ORDER_ITEMS_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ])

  res.json({
    success: true,
    data: orders.map(serializeOrder),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  })
})

export const getOrder = asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: ORDER_ITEMS_INCLUDE,
  })
  if (!order) throw ApiError.notFound('Order not found')
  res.json({ success: true, data: serializeOrder(order) })
})

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  const existing = await prisma.order.findUnique({ where: { id: req.params.id } })
  if (!existing) throw ApiError.notFound('Order not found')

  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: req.params.id },
      data: { status },
      include: ORDER_ITEMS_INCLUDE,
    })

    // Restock inventory when an order is cancelled or refunded.
    const restock = status === 'CANCELLED' || status === 'REFUNDED'
    const wasActive = existing.status !== 'CANCELLED' && existing.status !== 'REFUNDED'
    if (restock && wasActive) {
      const items = await tx.orderItem.findMany({ where: { orderId: existing.id } })
      for (const item of items) {
        if (item.variantId) {
          await tx.inventory.updateMany({
            where: { variantId: item.variantId },
            data: { quantity: { increment: item.quantity } },
          })
        }
      }
    }

    if (status === 'DELIVERED' && existing.paymentMethod === 'COD') {
      await tx.payment.updateMany({ where: { orderId: existing.id }, data: { status: 'PAID' } })
      await tx.order.update({ where: { id: existing.id }, data: { paymentStatus: 'PAID' } })
      updated.paymentStatus = 'PAID'
    }

    return updated
  })

  res.json({ success: true, data: serializeOrder(order) })
})

export const updateOrderPayment = asyncHandler(async (req, res) => {
  const { status, transactionId, providerRef } = req.body
  const existing = await prisma.order.findUnique({ where: { id: req.params.id } })
  if (!existing) throw ApiError.notFound('Order not found')

  const order = await prisma.$transaction(async (tx) => {
    await tx.payment.updateMany({
      where: { orderId: existing.id },
      data: { status, transactionId: transactionId || null, providerRef: providerRef || null },
    })
    return tx.order.update({
      where: { id: existing.id },
      data: { paymentStatus: status },
      include: ORDER_ITEMS_INCLUDE,
    })
  })
  res.json({ success: true, data: serializeOrder(order) })
})

export { serializeOrder }
