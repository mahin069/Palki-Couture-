import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Info } from 'lucide-react'

import api from '../lib/api'
import { classNames, formatDate, formatPrice, titleCase } from '../lib/format'
import { useUI } from '../context/UIContext'
import Button from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import PageHeader from '../components/layout/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'

const PHONE_REGEX = /^(\+?88)?01[3-9]\d{8}$/

const schema = z.object({
  orderNumber: z.string().trim().min(4, 'Enter your order number'),
  phone: z.string().min(1, 'Phone number is required').regex(PHONE_REGEX, 'Enter a valid Bangladeshi mobile number'),
})

/** Public order tracking page — lookup by order number + phone. */
export default function OrderTracking() {
  const { pushToast } = useUI()
  const [order, setOrder] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { orderNumber: '', phone: '' },
  })

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      const { data } = await api.post('/orders/track', {
        orderNumber: values.orderNumber.trim(),
        phone: values.phone,
      })
      setOrder(data.data)
    } catch (error) {
      setOrder(null)
      pushToast(error.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Client services"
        title="Track Your Order"
        description="Enter your order number and the phone number used at checkout to follow your parcel from our atelier to your door."
        align="center"
      />

      <section className="bg-cream">
        <div className="container-shell py-12 sm:py-16">
          <div className="mx-auto max-w-md border border-line bg-ivory p-6 shadow-soft sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <Field label="Order number" error={errors.orderNumber?.message} required>
                <Input
                  placeholder="e.g. PC-2026-1024"
                  invalid={Boolean(errors.orderNumber)}
                  {...register('orderNumber')}
                />
              </Field>

              <Field label="Phone number" error={errors.phone?.message} required>
                <Input
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  invalid={Boolean(errors.phone)}
                  {...register('phone')}
                />
              </Field>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Searching…' : 'Track Order'}
              </Button>
            </form>

            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.6} />
              The phone number must match the one you used at checkout.
            </p>
          </div>

          {order && <TrackingPanel order={order} />}
        </div>
      </section>
    </>
  )
}

function TrackingPanel({ order }) {
  return (
    <div className="mx-auto mt-10 max-w-3xl animate-fade-up border border-line/70 bg-ivory">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 p-6">
        <div>
          <p className="text-[11px] uppercase tracking-luxe text-muted">Order</p>
          <p className="mt-1 font-serif text-2xl text-brown">#{order.orderNumber}</p>
          <p className="mt-1 text-xs uppercase tracking-luxe text-muted">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>
        <StatusBadge value={order.status} />
      </header>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
        <section>
          <h2 className="text-[11px] uppercase tracking-luxe text-muted">Timeline</h2>
          <Timeline steps={order.timeline} />
        </section>

        <section>
          <h2 className="text-[11px] uppercase tracking-luxe text-muted">Delivery address</h2>
          {order.customer ? (
            <div className="mt-4 text-sm leading-relaxed text-brown/80">
              <p className="text-brown">{order.customer.fullName}</p>
              <p className="text-muted">{order.customer.phone}</p>
              <p className="mt-2">
                {[order.customer.address, order.customer.city, order.customer.district]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              {order.customer.note && <p className="mt-2 text-muted">Note: {order.customer.note}</p>}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted">No delivery details available.</p>
          )}
        </section>
      </div>

      <div className="border-t border-line/70 p-6 sm:p-8">
        <h2 className="text-[11px] uppercase tracking-luxe text-muted">Items</h2>
        <ul className="mt-4 divide-y divide-line/60">
          {order.items?.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="text-sm text-brown">{item.name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {[item.color, item.size].filter(Boolean).join(' · ')}
                  {item.color || item.size ? ' · ' : ''}Qty {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-serif text-sm text-brown">{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-line/60 pt-4 text-sm">
          <TotalRow label="Subtotal" value={formatPrice(order.subtotal)} />
          {order.discount > 0 && (
            <TotalRow
              label={`Discount${order.couponCode ? ` (${order.couponCode})` : ''}`}
              value={`− ${formatPrice(order.discount)}`}
            />
          )}
          <TotalRow label="Delivery" value={formatPrice(order.deliveryCharge)} />
          <TotalRow label="Total" value={formatPrice(order.total)} emphasize />
        </dl>
      </div>
    </div>
  )
}

function TotalRow({ label, value, emphasize }) {
  return (
    <div
      className={classNames(
        'flex items-center justify-between',
        emphasize && 'border-t border-line/60 pt-2',
      )}
    >
      <dt className={emphasize ? 'text-brown' : 'text-muted'}>{label}</dt>
      <dd className={classNames(emphasize ? 'font-serif text-base text-brown' : 'text-brown/80')}>
        {value}
      </dd>
    </div>
  )
}

function Timeline({ steps = [] }) {
  if (!steps.length) return <p className="mt-4 text-sm text-muted">No tracking updates yet.</p>
  return (
    <ol className="mt-4">
      {steps.map((step, index) => (
        <li key={step.status} className="flex gap-4">
          <div className="flex flex-col items-center">
            <span
              className={classNames(
                'mt-1 h-3 w-3 shrink-0 rounded-full border',
                step.reached ? 'border-gold bg-gold' : 'border-line bg-ivory',
              )}
            />
            {index < steps.length - 1 && (
              <span className={classNames('w-px flex-1', step.reached ? 'bg-gold/40' : 'bg-line')} />
            )}
          </div>
          <p
            className={classNames(
              'pb-5 text-sm',
              step.current ? 'font-medium text-brown' : step.reached ? 'text-brown/80' : 'text-muted',
            )}
          >
            {titleCase(step.status)}
          </p>
        </li>
      ))}
    </ol>
  )
}
