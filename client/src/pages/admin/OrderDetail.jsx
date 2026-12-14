import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ArrowLeft, Info } from 'lucide-react'

import api from '../../lib/api'
import { classNames, formatDateTime, formatPrice, titleCase } from '../../lib/format'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import { Input, Select } from '../../components/ui/Field'
import { useUI } from '../../context/UIContext'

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

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED']

/** Hairline section card used throughout the order detail. */
function Section({ title, children, className }) {
  return (
    <section className={classNames('card-hairline bg-ivory', className)}>
      <h2 className="border-b border-line px-5 py-3.5 font-serif text-lg text-brown">{title}</h2>
      <div className="p-5">{children}</div>
    </section>
  )
}

function SummaryRow({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={classNames('text-sm', strong ? 'text-brown' : 'text-muted')}>{label}</span>
      <span className={classNames('font-serif', strong ? 'text-lg text-brown' : 'text-sm text-brown')}>{value}</span>
    </div>
  )
}

/** Full order view with status/payment controls and a delivery timeline. */
export default function OrderDetail() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const { pushToast } = useUI()

  const { data: order, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-order', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get(`/admin/orders/${id}`)
      return data.data
    },
  })

  const [statusValue, setStatusValue] = useState('')
  const [payStatus, setPayStatus] = useState('')
  const [transactionId, setTransactionId] = useState('')

  useEffect(() => {
    if (!order) return
    setStatusValue(order.status || '')
    setPayStatus(order.paymentStatus || order.payment?.status || '')
    setTransactionId(order.payment?.transactionId || '')
  }, [order])

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-order', id] })
    queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
  }

  const statusMutation = useMutation({
    mutationFn: (next) => api.patch(`/admin/orders/${id}/status`, { status: next }).then((r) => r.data.data),
    onSuccess: () => {
      invalidate()
      pushToast('Order status updated.', 'success')
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const paymentMutation = useMutation({
    mutationFn: (payload) => api.patch(`/admin/orders/${id}/payment`, payload).then((r) => r.data.data),
    onSuccess: () => {
      invalidate()
      pushToast('Payment details updated.', 'success')
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Couldn't load this order"
        description={error?.message || 'The order may no longer exist.'}
        action={{ label: 'Retry', onClick: () => refetch() }}
      />
    )
  }

  const items = order.items || []
  const customer = order.customer || {}
  const payment = order.payment || null
  const timeline = order.timeline || []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-luxe text-muted hover:text-gold-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-2xl text-brown">{order.orderNumber}</h2>
            <StatusBadge value={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Items">
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] uppercase tracking-luxe text-muted">
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-5 py-3 font-medium">Colour</th>
                    <th className="px-5 py-3 font-medium">Size</th>
                    <th className="px-5 py-3 font-medium">Unit price</th>
                    <th className="px-5 py-3 font-medium">Qty</th>
                    <th className="px-5 py-3 text-right font-medium">Line total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-line/70 last:border-0">
                      <td className="px-5 py-3">
                        <p className="text-brown">{item.name}</p>
                        <p className="text-xs text-muted">{item.code}</p>
                      </td>
                      <td className="px-5 py-3 text-brown/80">{titleCase(item.color)}</td>
                      <td className="px-5 py-3 text-brown/80">{item.size}</td>
                      <td className="px-5 py-3 text-brown">{formatPrice(item.unitPrice)}</td>
                      <td className="px-5 py-3 text-brown">{item.quantity}</td>
                      <td className="px-5 py-3 text-right font-serif text-brown">{formatPrice(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 space-y-3 border-t border-line pt-5">
              <SummaryRow label="Subtotal" value={formatPrice(order.subtotal)} />
              {order.discount > 0 && (
                <SummaryRow
                  label={order.couponCode ? `Discount (${order.couponCode})` : 'Discount'}
                  value={`− ${formatPrice(order.discount)}`}
                />
              )}
              <SummaryRow label="Delivery" value={formatPrice(order.deliveryCharge)} />
              <div className="border-t border-line pt-3">
                <SummaryRow label="Total" value={formatPrice(order.total)} strong />
              </div>
            </div>
          </Section>

          <Section title="Timeline">
            {timeline.length === 0 ? (
              <p className="text-sm text-muted">No timeline available.</p>
            ) : (
              <ol>
                {timeline.map((step, index) => (
                  <li key={step.status} className="relative flex gap-3 pb-6 last:pb-0">
                    {index < timeline.length - 1 && (
                      <span
                        className={classNames(
                          'absolute left-[6px] top-4 h-full w-px',
                          step.reached ? 'bg-gold/50' : 'bg-line',
                        )}
                      />
                    )}
                    <span
                      className={classNames(
                        'relative z-10 mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2',
                        step.reached ? 'border-gold bg-gold' : 'border-line bg-ivory',
                      )}
                    />
                    <div>
                      <p
                        className={classNames(
                          'text-sm',
                          step.current ? 'font-medium text-brown' : step.reached ? 'text-brown' : 'text-muted',
                        )}
                      >
                        {titleCase(step.status)}
                      </p>
                      {step.current && (
                        <p className="text-[11px] uppercase tracking-luxe text-gold-dark">Current stage</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Manage order">
            <div className="space-y-5">
              <div>
                <label className="field-label" htmlFor="order-status">
                  Order status
                </label>
                <Select
                  id="order-status"
                  value={statusValue}
                  onChange={(event) => setStatusValue(event.target.value)}
                >
                  {ORDER_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {titleCase(value)}
                    </option>
                  ))}
                </Select>
                <Button
                  variant="primary"
                  className="mt-3 w-full"
                  onClick={() => statusMutation.mutate(statusValue)}
                  disabled={statusMutation.isPending || !statusValue || statusValue === order.status}
                >
                  {statusMutation.isPending ? <Spinner className="h-4 w-4" /> : 'Update status'}
                </Button>
              </div>

              <div className="border-t border-line pt-5">
                <label className="field-label" htmlFor="payment-status">
                  Payment status
                </label>
                <Select
                  id="payment-status"
                  value={payStatus}
                  onChange={(event) => setPayStatus(event.target.value)}
                >
                  {PAYMENT_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {titleCase(value)}
                    </option>
                  ))}
                </Select>

                <label className="field-label mt-4" htmlFor="transaction-id">
                  Transaction ID
                </label>
                <Input
                  id="transaction-id"
                  value={transactionId}
                  onChange={(event) => setTransactionId(event.target.value)}
                  placeholder="e.g. bKash reference"
                />

                <Button
                  variant="outline"
                  className="mt-3 w-full"
                  onClick={() =>
                    paymentMutation.mutate({
                      status: payStatus,
                      transactionId: transactionId || undefined,
                    })
                  }
                  disabled={paymentMutation.isPending || !payStatus}
                >
                  {paymentMutation.isPending ? <Spinner className="h-4 w-4" /> : 'Update payment'}
                </Button>
              </div>

              <p className="flex gap-2 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" />
                <span>
                  Cancelling or refunding an order automatically restocks its inventory. Cash-on-delivery orders
                  are marked as paid once they are delivered.
                </span>
              </p>
            </div>
          </Section>

          <Section title="Customer & delivery">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-luxe text-muted">Name</dt>
                <dd className="text-brown">{customer.fullName}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-luxe text-muted">Phone</dt>
                <dd className="text-brown">{customer.phone}</dd>
              </div>
              {customer.email && (
                <div>
                  <dt className="text-[11px] uppercase tracking-luxe text-muted">Email</dt>
                  <dd className="break-all text-brown">{customer.email}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] uppercase tracking-luxe text-muted">Address</dt>
                <dd className="text-brown">
                  {customer.address}
                  <br />
                  {[customer.city, customer.district].filter(Boolean).join(', ')}
                </dd>
              </div>
              {customer.note && (
                <div>
                  <dt className="text-[11px] uppercase tracking-luxe text-muted">Note</dt>
                  <dd className="text-brown">{customer.note}</dd>
                </div>
              )}
            </dl>
          </Section>

          <Section title="Payment">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[11px] uppercase tracking-luxe text-muted">Method</dt>
                <dd className="text-brown">{titleCase(payment?.method || order.paymentMethod)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[11px] uppercase tracking-luxe text-muted">Status</dt>
                <dd>
                  <StatusBadge value={payment?.status || order.paymentStatus} />
                </dd>
              </div>
              {payment?.amount != null && (
                <div className="flex items-center justify-between">
                  <dt className="text-[11px] uppercase tracking-luxe text-muted">Amount</dt>
                  <dd className="font-serif text-brown">{formatPrice(payment.amount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-[11px] uppercase tracking-luxe text-muted">Transaction ID</dt>
                <dd className="break-all text-right text-brown">{payment?.transactionId || '—'}</dd>
              </div>
            </dl>
          </Section>
        </div>
      </div>
    </div>
  )
}
