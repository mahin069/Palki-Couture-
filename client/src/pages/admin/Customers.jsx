import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AlertTriangle, Search, UserRound } from 'lucide-react'

import api from '../../lib/api'
import { formatDate, formatPrice } from '../../lib/format'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { Input } from '../../components/ui/Field'

/** Delays a rapidly changing value, used to throttle the search input. */
function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** Customer directory with a detail drawer of addresses and order history. */
export default function Customers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState(null)
  const debouncedSearch = useDebounced(search)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-customers', { page, q: debouncedSearch }],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data: payload } = await api.get('/admin/customers', {
        params: { page, q: debouncedSearch || undefined },
      })
      return {
        customers: payload.data || [],
        pagination: payload.pagination || { page: 1, totalPages: 1, total: 0 },
      }
    },
  })

  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ['admin-customer', selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      const { data: payload } = await api.get(`/admin/customers/${selectedId}`)
      return payload.data
    },
  })

  const customers = data?.customers || []
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-brown">Customers</h2>
          <p className="mt-1 text-sm text-muted">Browse everyone who has shopped with the atelier.</p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search customers"
            className="pl-9 sm:w-80"
          />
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
            title="Couldn't load customers"
            description={error?.message || 'Please try again.'}
            action={{ label: 'Retry', onClick: () => refetch() }}
          />
        ) : customers.length === 0 ? (
          <EmptyState icon={UserRound} title="No customers found" description="Try a different search." />
        ) : (
          <div className="overflow-x-auto">
            <table className={`w-full min-w-[820px] text-sm ${isFetching ? 'opacity-60' : ''}`}>
              <thead>
                <tr className="border-b border-line text-left text-[10px] uppercase tracking-luxe text-muted">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Orders</th>
                  <th className="px-5 py-3 font-medium">Total spent</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-line/70 hover:bg-sand/50">
                    <td className="px-5 py-3 text-brown">{customer.name || '—'}</td>
                    <td className="px-5 py-3 text-brown/80">{customer.email}</td>
                    <td className="px-5 py-3 text-brown/80">{customer.phone || '—'}</td>
                    <td className="px-5 py-3 text-brown">{customer.orderCount ?? 0}</td>
                    <td className="px-5 py-3 font-serif text-brown">{formatPrice(customer.totalSpent)}</td>
                    <td className="px-5 py-3 text-xs text-muted">{formatDate(customer.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(customer.id)}
                        className="text-[11px] uppercase tracking-luxe text-gold-dark hover:text-brown"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />

      <Modal
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title="Customer details"
        size="lg"
      >
        {detailLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner />
          </div>
        ) : !detail ? (
          <p className="py-8 text-center text-sm text-muted">No details available.</p>
        ) : (
          <div className="space-y-6">
            <div>
              <h3 className="font-serif text-xl text-brown">{detail.name || 'Customer'}</h3>
              <p className="mt-1 text-sm text-muted">
                {detail.email}
                {detail.phone ? ` · ${detail.phone}` : ''}
              </p>
              <p className="mt-1 text-xs text-muted">Joined {formatDate(detail.createdAt)}</p>
            </div>

            <div>
              <p className="eyebrow mb-3">Addresses</p>
              {(detail.addresses || []).length === 0 ? (
                <p className="text-sm text-muted">No saved addresses.</p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {(detail.addresses || []).map((address) => (
                    <li key={address.id} className="card-hairline bg-cream p-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] uppercase tracking-luxe text-gold-dark">
                          {address.label}
                        </span>
                        {address.isDefault && (
                          <span className="border border-line px-1.5 py-0.5 text-[9px] uppercase tracking-luxe text-muted">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-brown">{address.fullName}</p>
                      <p className="text-xs text-muted">{address.phone}</p>
                      <p className="mt-1 text-brown/80">
                        {address.address}
                        <br />
                        {[address.city, address.district].filter(Boolean).join(', ')}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="eyebrow mb-3">Order history</p>
              {(detail.orders || []).length === 0 ? (
                <p className="text-sm text-muted">No orders yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[460px] text-sm">
                    <thead>
                      <tr className="border-b border-line text-left text-[10px] uppercase tracking-luxe text-muted">
                        <th className="py-2.5 pr-4 font-medium">Order #</th>
                        <th className="py-2.5 pr-4 font-medium">Total</th>
                        <th className="py-2.5 pr-4 font-medium">Status</th>
                        <th className="py-2.5 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(detail.orders || []).map((order) => (
                        <tr key={order.id || order.orderNumber} className="border-b border-line/70 last:border-0">
                          <td className="py-2.5 pr-4 text-brown">{order.orderNumber}</td>
                          <td className="py-2.5 pr-4 font-serif text-brown">{formatPrice(order.total)}</td>
                          <td className="py-2.5 pr-4">
                            <StatusBadge value={order.status} />
                          </td>
                          <td className="py-2.5 text-xs text-muted">{formatDate(order.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
