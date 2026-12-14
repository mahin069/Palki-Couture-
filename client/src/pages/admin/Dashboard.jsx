import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  AlertTriangle,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import api from '../../lib/api'
import { classNames, formatDateTime, formatPrice, titleCase } from '../../lib/format'
import EmptyState from '../../components/ui/EmptyState'
import StatusBadge from '../../components/ui/StatusBadge'

const STAT_CARDS = [
  { key: 'revenue', label: 'Revenue', icon: DollarSign, money: true },
  { key: 'orders', label: 'Orders', icon: ShoppingBag },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'pendingOrders', label: 'Pending Orders', icon: Truck },
  { key: 'ordersThisMonth', label: 'Orders this month', icon: TrendingUp },
]

/** Section card used across the dashboard. */
function Panel({ title, description, action, children, className }) {
  return (
    <section className={classNames('card-hairline bg-ivory', className)}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-serif text-lg text-brown">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card-hairline bg-ivory p-5">
            <div className="h-2.5 w-16 animate-pulse bg-beige" />
            <div className="mt-4 h-6 w-24 animate-pulse bg-beige" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-hairline h-80 animate-pulse bg-ivory lg:col-span-2" />
        <div className="card-hairline h-80 animate-pulse bg-ivory" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-hairline h-72 animate-pulse bg-ivory lg:col-span-2" />
        <div className="card-hairline h-72 animate-pulse bg-ivory" />
      </div>
    </div>
  )
}

/** Admin landing page: KPIs, sales overview, active orders and stock alerts. */
export default function Dashboard() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const { data: payload } = await api.get('/admin/dashboard')
      return payload.data
    },
  })

  if (isLoading) return <Skeleton />

  if (isError) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Couldn't load the dashboard"
        description={error?.message || 'Please try again in a moment.'}
        action={{ label: 'Retry', onClick: () => refetch() }}
      />
    )
  }

  const totals = data?.totals || {}
  const monthlySales = Array.isArray(data?.monthlySales) ? data.monthlySales : []
  const recentOrders = Array.isArray(data?.recentOrders) ? data.recentOrders : []
  const lowStock = Array.isArray(data?.lowStock) ? data.lowStock : []
  const bestSellers = Array.isArray(data?.bestSellers) ? data.bestSellers : []
  const statusList = Object.entries(data?.statusCounts || {}).map(([status, count]) => ({ status, count }))
  const maxStatus = Math.max(1, ...statusList.map((entry) => entry.count))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="card-hairline bg-ivory p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider2 text-muted">{card.label}</p>
              <card.icon className="h-4 w-4 text-gold-dark" strokeWidth={1.6} />
            </div>
            <p className="mt-3 font-serif text-2xl text-brown">
              {card.money ? formatPrice(totals[card.key]) : Number(totals[card.key] || 0).toLocaleString('en-BD')}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Sales overview" description="Revenue over the last months" className="lg:col-span-2">
          {monthlySales.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted">No sales recorded yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlySales} margin={{ top: 10, right: 12, bottom: 0, left: -8 }}>
                <defs>
                  <linearGradient id="adminRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B99A5B" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#B99A5B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DAC5" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#8A7A63"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#E4DAC5' }}
                />
                <YAxis
                  stroke="#8A7A63"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                  tickFormatter={(value) => formatPrice(value)}
                />
                <Tooltip
                  formatter={(value) => [formatPrice(value), 'Revenue']}
                  labelStyle={{ color: '#49351F' }}
                  contentStyle={{ border: '1px solid #E4DAC5', background: '#FDFBF6', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B99A5B"
                  strokeWidth={2}
                  fill="url(#adminRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <Panel title="Order status" description="Current distribution">
          {statusList.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="space-y-3.5">
              {statusList.map((entry) => (
                <li key={entry.status}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-luxe text-brown/80">{titleCase(entry.status)}</span>
                    <span className="font-serif text-sm text-brown">{entry.count}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-sand">
                    <div
                      className="h-full bg-gold"
                      style={{ width: `${Math.round((entry.count / maxStatus) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Recent orders"
          description="Latest activity across the store"
          className="lg:col-span-2"
          action={
            <Link to="/admin/orders" className="text-[11px] uppercase tracking-luxe text-gold-dark hover:text-brown">
              View all
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">No recent orders.</p>
          ) : (
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] uppercase tracking-luxe text-muted">
                    <th className="px-5 py-3 font-medium">Order #</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 font-medium">Payment</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-line/70 transition-colors hover:bg-sand/50">
                      <td className="px-5 py-3">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="font-medium text-brown hover:text-gold-dark"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-brown/80">{order.fullName}</td>
                      <td className="px-5 py-3 font-serif text-brown">{formatPrice(order.total)}</td>
                      <td className="px-5 py-3 text-brown/80">{titleCase(order.paymentMethod)}</td>
                      <td className="px-5 py-3">
                        <StatusBadge value={order.status} />
                      </td>
                      <td className="px-5 py-3 text-xs text-muted">{formatDateTime(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Low stock"
            action={
              <Link
                to="/admin/inventory"
                className="text-[11px] uppercase tracking-luxe text-gold-dark hover:text-brown"
              >
                Manage
              </Link>
            }
          >
            {lowStock.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">Everything is well stocked.</p>
            ) : (
              <ul className="space-y-3">
                {lowStock.map((item) => (
                  <li key={item.variantId} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-brown">{item.productName}</p>
                      <p className="text-[11px] uppercase tracking-luxe text-muted">
                        {titleCase(item.color)} · {item.size}
                      </p>
                    </div>
                    <span className="shrink-0 border border-[#B4553F]/30 bg-[#B4553F]/10 px-2 py-0.5 text-xs text-[#9A4331]">
                      {item.quantity} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Best sellers">
            {bestSellers.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">No sales yet.</p>
            ) : (
              <ul className="space-y-3">
                {bestSellers.map((item) => (
                  <li key={item.productId} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-brown">{item.name}</p>
                      <p className="text-[11px] uppercase tracking-luxe text-muted">{item.unitsSold} sold</p>
                    </div>
                    <span className="shrink-0 font-serif text-sm text-brown">{formatPrice(item.revenue)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
