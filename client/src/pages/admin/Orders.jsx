import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AlertTriangle, Search } from 'lucide-react'

import api from '../../lib/api'
import { formatDateTime, formatPrice, titleCase } from '../../lib/format'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/ui/Pagination'
import StatusBadge from '../../components/ui/StatusBadge'
import { Input, Select } from '../../components/ui/Field'

const ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
]

/** Delays a rapidly changing value, used to throttle the search input. */
function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** Admin order list with search, status filter and pagination. */
export default function Orders() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const debouncedSearch = useDebounced(search)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, status, limit])

  const filters = { page, limit, status, q: debouncedSearch }

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-orders', filters],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data: payload } = await api.get('/admin/orders', {
        params: {
          page,
          limit,
          status: status || undefined,
          q: debouncedSearch || undefined,
        },
      })
      return {
        orders: payload.data || [],
        pagination: payload.pagination || { page: 1, totalPages: 1, total: 0 },
      }
    },
  })

  const orders = data?.orders || []
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-brown">Orders</h2>
          <p className="mt-1 text-sm text-muted">Track and manage every order placed in the store.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order # or customer"
              aria-label="Search orders"
              className="pl-9 sm:w-72"
            />
          </div>
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by status"
            className="sm:w-52"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {titleCase(value)}
              </option>
            ))}
          </Select>
          <Select
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
            aria-label="Rows per page"
            className="sm:w-32"
          >
            {[10, 20, 50].map((value) => (
              <option key={value} value={value}>
                {value} / page
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="card-hairline bg-ivory">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-12 animate-pulse bg-sand" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load orders"
            description={error?.message || 'Please try again.'}
            action={{ label: 'Retry', onClick: () => refetch() }}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No orders found"
            description="Try adjusting the search or status filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[10px] uppercase tracking-luxe text-muted">
                  <th className="px-5 py-3 font-medium">Order #</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 font-medium">Payment status</th>
                  <th className="px-5 py-3 font-medium">Order status</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                {orders.map((order) => {
                  const customer = order.customer || {}
                  const paymentMethod = order.paymentMethod || order.payment?.method
                  const paymentStatus = order.paymentStatus || order.payment?.status
                  return (
                    <tr key={order.id} className="border-b border-line/70 hover:bg-sand/50">
                      <td className="px-5 py-3">
                        <Link to={`/admin/orders/${order.id}`} className="font-medium text-brown hover:text-gold-dark">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-brown">{customer.fullName || order.fullName || '—'}</p>
                        <p className="text-xs text-muted">{customer.phone || order.phone || ''}</p>
                      </td>
                      <td className="px-5 py-3 font-serif text-brown">{formatPrice(order.total)}</td>
                      <td className="px-5 py-3 text-brown/80">{titleCase(paymentMethod)}</td>
                      <td className="px-5 py-3">
                        {paymentStatus ? <StatusBadge value={paymentStatus} /> : <span className="text-muted">—</span>}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge value={order.status} />
                      </td>
                      <td className="px-5 py-3 text-xs text-muted">{formatDateTime(order.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="text-[11px] uppercase tracking-luxe text-gold-dark hover:text-brown"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
    </div>
  )
}
