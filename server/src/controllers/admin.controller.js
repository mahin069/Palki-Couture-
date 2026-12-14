import { prisma } from '../config/prisma.js'
import { asyncHandler } from '../utils/http.js'

const REVENUE_EXCLUDED = ['CANCELLED', 'REFUNDED']

const toNumber = (value) => Number(value || 0)

export const getDashboard = asyncHandler(async (_req, res) => {
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const since = new Date()
  since.setMonth(since.getMonth() - 11)
  since.setDate(1)
  since.setHours(0, 0, 0, 0)

  const [
    revenueAgg,
    totalOrders,
    totalCustomers,
    totalProducts,
    pendingOrders,
    thisMonthOrders,
    recentOrders,
    statusGroups,
    lowStockRows,
    bestSellerGroups,
    monthlySales,
  ] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { notIn: REVENUE_EXCLUDED } },
    }),
    prisma.order.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.order.count({ where: { status: 'PLACED' } }),
    prisma.order.count({ where: { createdAt: { gte: startOfMonth }, status: { notIn: REVENUE_EXCLUDED } } }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        fullName: true,
        total: true,
        status: true,
        paymentMethod: true,
        createdAt: true,
      },
    }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.inventory.findMany({
      where: { quantity: { lte: prisma.inventory.fields.lowStockThreshold } },
      include: { variant: { include: { product: { select: { id: true, name: true, slug: true } } } } },
      orderBy: { quantity: 'asc' },
      take: 8,
    }),
    prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, lineTotal: true },
      where: { productId: { not: null } },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
    prisma.$queryRaw`
      SELECT to_char(date_trunc('month', "createdAt"), 'YYYY-MM') AS month,
             SUM("total")::float8 AS revenue,
             COUNT(*)::int AS orders
      FROM "Order"
      WHERE "status"::text <> ALL(${REVENUE_EXCLUDED}::text[]) AND "createdAt" >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `,
  ])

  // Best sellers need product names, fetched in a single follow-up query.
  const bestSellerIds = bestSellerGroups.map((row) => row.productId).filter(Boolean)
  const bestSellerProducts = bestSellerIds.length
    ? await prisma.product.findMany({
        where: { id: { in: bestSellerIds } },
        select: { id: true, name: true, slug: true, price: true },
      })
    : []
  const productById = new Map(bestSellerProducts.map((p) => [p.id, p]))

  const statusCounts = statusGroups.reduce((acc, row) => {
    acc[row.status] = row._count._all
    return acc
  }, {})

  res.json({
    success: true,
    data: {
      totals: {
        revenue: toNumber(revenueAgg._sum.total),
        orders: totalOrders,
        customers: totalCustomers,
        products: totalProducts,
        pendingOrders,
        ordersThisMonth: thisMonthOrders,
      },
      statusCounts,
      recentOrders: recentOrders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        fullName: order.fullName,
        total: toNumber(order.total),
        status: order.status,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
      })),
      lowStock: lowStockRows.map((row) => ({
        variantId: row.variantId,
        productName: row.variant.product.name,
        productSlug: row.variant.product.slug,
        color: row.variant.color,
        size: row.variant.size,
        quantity: row.quantity,
        threshold: row.lowStockThreshold,
      })),
      bestSellers: bestSellerGroups.map((row) => ({
        productId: row.productId,
        name: productById.get(row.productId)?.name || 'Unavailable product',
        slug: productById.get(row.productId)?.slug,
        unitsSold: row._sum.quantity || 0,
        revenue: toNumber(row._sum.lineTotal),
      })),
      monthlySales: monthlySales.map((row) => ({
        month: row.month,
        revenue: toNumber(row.revenue),
        orders: row.orders,
      })),
    },
  })
})

export const listCustomers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1
  const limit = Math.min(Number(req.query.limit) || 20, 100)
  const where = { role: 'CUSTOMER' }
  if (req.query.q) {
    where.OR = [
      { name: { contains: req.query.q, mode: 'insensitive' } },
      { email: { contains: req.query.q, mode: 'insensitive' } },
      { phone: { contains: req.query.q } },
    ]
  }

  const [total, customers] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { orders: true } },
        orders: { select: { total: true }, where: { status: { notIn: REVENUE_EXCLUDED } } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ])

  res.json({
    success: true,
    data: customers.map((customer) => ({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      createdAt: customer.createdAt,
      orderCount: customer._count.orders,
      totalSpent: customer.orders.reduce((sum, order) => sum + toNumber(order.total), 0),
    })),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  })
})

export const getCustomer = asyncHandler(async (req, res) => {
  const customer = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      addresses: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          orderNumber: true,
          total: true,
          status: true,
          paymentMethod: true,
          paymentStatus: true,
          createdAt: true,
        },
      },
    },
  })
  if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' })

  res.json({
    success: true,
    data: {
      ...customer,
      totalSpent: customer.orders.reduce((sum, order) => sum + toNumber(order.total), 0),
    },
  })
})

/** Inventory view for the admin dashboard, sorted with low stock first. */
export const listInventory = asyncHandler(async (req, res) => {
  const where = {}
  if (req.query.lowStock === 'true') {
    where.quantity = { lte: prisma.inventory.fields.lowStockThreshold }
  }
  if (req.query.q) {
    where.variant = {
      OR: [
        { sku: { contains: req.query.q, mode: 'insensitive' } },
        { product: { name: { contains: req.query.q, mode: 'insensitive' } } },
      ],
    }
  }

  const rows = await prisma.inventory.findMany({
    where,
    include: { variant: { include: { product: { select: { id: true, name: true, code: true } } } } },
    orderBy: { quantity: 'asc' },
    take: 300,
  })

  res.json({
    success: true,
    data: rows.map((row) => ({
      variantId: row.variantId,
      sku: row.variant.sku,
      productId: row.variant.product.id,
      productName: row.variant.product.name,
      productCode: row.variant.product.code,
      color: row.variant.color,
      size: row.variant.size,
      quantity: row.quantity,
      lowStockThreshold: row.lowStockThreshold,
      isLowStock: row.quantity <= row.lowStockThreshold,
      updatedAt: row.updatedAt,
    })),
  })
})
