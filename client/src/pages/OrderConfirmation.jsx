import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, MapPin, Package, ShoppingBag } from 'lucide-react'
import api from '../lib/api'
import { classNames, formatDateTime, formatPrice, titleCase } from '../lib/format'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import StatusBadge from '../components/ui/StatusBadge'

/** Post-purchase confirmation that blends guest and signed-in experiences. */
export default function OrderConfirmation() {
  const { orderNumber } = useParams()
  const { isAuthenticated, loading: authLoading } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (authLoading || !isAuthenticated) return undefined
    let active = true
    setLoading(true)
    api
      .get(`/orders/${orderNumber}`)
      .then(({ data }) => {
        if (active) setOrder(data.data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [authLoading, isAuthenticated, orderNumber])

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      {/* Celebratory panel — always shown, regardless of auth state. */}
      <section className="border border-line bg-ivory px-6 py-12 text-center shadow-soft sm:px-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold-tint text-gold-dark">
          <Check className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h1 className="mt-6 font-serif text-3xl leading-tight text-brown sm:text-4xl">
          Thank you — your order is confirmed
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          A confirmation has been recorded against your order. We will begin preparing your pieces shortly.
        </p>
        <div className="mx-auto mt-7 inline-flex flex-col items-center border border-line bg-cream px-8 py-4">
          <span className="text-[10px] uppercase tracking-wider2 text-muted">Order number</span>
          <span className="mt-1 font-serif text-2xl text-brown">{orderNumber}</span>
        </div>
      </section>

      {/* Order detail */}
      {isAuthenticated && loading && (
        <div className="mt-10 flex items-center justify-center py-10">
          <Spinner className="h-6 w-6" />
        </div>
      )}

      {isAuthenticated && !loading && order && (
        <div className="mt-10 flex flex-col gap-8">
          {/* Items */}
          <section className="border border-line/70 bg-ivory p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl text-brown">
              <Package className="h-4 w-4 text-gold-dark" strokeWidth={1.5} />
              Items
            </h2>
            <ul className="mt-5 flex flex-col divide-y divide-line/70">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-serif text-base leading-snug text-brown">{item.name}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-luxe text-muted">
                      {item.size} · {item.color} · ×{item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm text-brown">{formatPrice(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Totals */}
          <section className="border border-line/70 bg-ivory p-6">
            <h2 className="font-serif text-xl text-brown">Totals</h2>
            <dl className="mt-5 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-brown">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Discount{order.couponCode ? ` (${order.couponCode})` : ''}</dt>
                  <dd className="text-gold-dark">−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="text-brown">{order.deliveryCharge === 0 ? 'Free' : formatPrice(order.deliveryCharge)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-line/70 pt-3">
                <dt className="text-[11px] uppercase tracking-luxe text-brown/70">Total</dt>
                <dd className="font-serif text-xl text-brown">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          {/* Delivery + payment */}
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="border border-line/70 bg-ivory p-6">
              <h2 className="flex items-center gap-2 font-serif text-xl text-brown">
                <MapPin className="h-4 w-4 text-gold-dark" strokeWidth={1.5} />
                Delivery address
              </h2>
              <address className="mt-4 flex flex-col gap-1 text-sm not-italic leading-relaxed text-brown/80">
                <span className="text-brown">{order.customer.fullName}</span>
                <span>{order.customer.phone}</span>
                <span>{order.customer.email}</span>
                <span>{order.customer.address}</span>
                <span>
                  {order.customer.city}, {order.customer.district}
                </span>
                {order.customer.note && <span className="mt-1 text-muted">Note: {order.customer.note}</span>}
              </address>
            </div>

            <div className="border border-line/70 bg-ivory p-6">
              <h2 className="font-serif text-xl text-brown">Payment</h2>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Method</span>
                  <span className="text-brown">{titleCase(order.paymentMethod)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Status</span>
                  <StatusBadge value={order.paymentStatus} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Placed</span>
                  <span className="text-brown/80">{formatDateTime(order.createdAt)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Tracking timeline */}
          {order.timeline?.length > 0 && (
            <section className="border border-line/70 bg-ivory p-6">
              <h2 className="font-serif text-xl text-brown">Tracking</h2>
              <ol className="mt-6 flex flex-col">
                {order.timeline.map((step, index) => (
                  <li key={step.status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={classNames(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
                          step.current
                            ? 'border-gold bg-gold text-brown-deep'
                            : step.reached
                              ? 'border-gold bg-gold-tint text-gold-dark'
                              : 'border-line bg-cream text-muted',
                        )}
                      >
                        {step.reached && !step.current ? (
                          <Check className="h-3 w-3" strokeWidth={2} />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        )}
                      </span>
                      {index < order.timeline.length - 1 && (
                        <span className={classNames('w-px flex-1', step.reached ? 'bg-gold/50' : 'bg-line')} />
                      )}
                    </div>
                    <div className="pb-7">
                      <p
                        className={classNames(
                          'text-[11px] uppercase tracking-luxe',
                          step.reached ? 'text-brown' : 'text-muted',
                        )}
                      >
                        {titleCase(step.status)}
                      </p>
                      {step.current && <p className="mt-1 text-xs text-gold-dark">Current status</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      {isAuthenticated && !loading && error && (
        <p className="mt-8 text-center text-sm text-muted">{error}</p>
      )}

      {/* CTAs */}
      <div className="mt-10 flex flex-col items-center gap-4">
        {isAuthenticated ? (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button to="/track-order">Track Your Order</Button>
            <Button to="/shop" variant="outline">
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted">
              <Link to="/login" state={{ from: '/order-confirmation/' + orderNumber }} className="text-gold-dark hover:text-brown">
                Sign in to view order details
              </Link>
            </p>
            <Button to="/track-order" variant="outline">
              Track Your Order
            </Button>
          </>
        )}
        <Link to="/shop" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-luxe text-muted transition-colors hover:text-gold-dark">
          <ShoppingBag className="h-3.5 w-3.5" />
          Browse the collection
        </Link>
      </div>
    </div>
  )
}
