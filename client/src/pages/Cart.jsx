import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, X } from 'lucide-react'
import { assetUrl } from '../lib/api'
import { formatPrice } from '../lib/format'
import { useCart } from '../context/CartContext'
import { useContent } from '../context/ContentContext'
import { useUI } from '../context/UIContext'
import QuantityStepper from '../components/product/QuantityStepper'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'

/** Full shopping bag page, distinct from the header drawer. */
export default function Cart() {
  const { items, itemCount, subtotal, updateItem, removeItem, pending, loading, previewCoupon } = useCart()
  const { content } = useContent()
  const { pushToast } = useUI()

  const [couponInput, setCouponInput] = useState('')
  const [couponCode, setCouponCode] = useState(() => sessionStorage.getItem('palki_coupon') || '')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [couponPending, setCouponPending] = useState(false)

  const deliveryCharge = Number(content.commerce?.deliveryCharge || 0)
  const freeThreshold = Number(content.commerce?.freeDeliveryThreshold || 0)
  const qualifiesForFree = deliveryCharge === 0 || subtotal >= freeThreshold
  const deliveryLabel = qualifiesForFree ? 'Free' : formatPrice(deliveryCharge)

  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase()
    if (!code) return
    setCouponPending(true)
    try {
      const result = await previewCoupon(code)
      const discount = result?.appliedCoupon?.discount ?? result?.discount ?? 0
      sessionStorage.setItem('palki_coupon', code)
      setCouponCode(code)
      setCouponDiscount(discount)
      setCouponInput('')
      pushToast(`Coupon ${code} applied — ${formatPrice(discount)} off`, 'success')
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setCouponPending(false)
    }
  }

  const removeCoupon = () => {
    sessionStorage.removeItem('palki_coupon')
    setCouponCode('')
    setCouponDiscount(0)
  }

  if (loading) {
    return (
      <div className="container-shell flex min-h-[50vh] items-center justify-center py-20">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container-shell py-16 sm:py-20">
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Discover pieces made to be worn and loved — begin with our newest arrivals."
          action={{ label: 'Continue Shopping', to: '/shop' }}
        />
      </div>
    )
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <header className="mb-8 border-b border-line/70 pb-6 sm:mb-10">
        <p className="eyebrow">Your Bag</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-brown sm:text-5xl">Shopping Bag</h1>
        <p className="mt-2 text-sm text-muted">
          {itemCount} {itemCount === 1 ? 'piece' : 'pieces'} in your bag
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-12">
        {/* Line items */}
        <section aria-label="Bag items">
          <ul className="divide-y divide-line/70 border-y border-line/70">
            {items.map((item) => (
              <li key={item.id} className="flex gap-5 py-6">
                <Link
                  to={`/product/${item.slug}`}
                  className="h-36 w-28 shrink-0 overflow-hidden border border-line/60 bg-sand sm:h-40 sm:w-32"
                >
                  <img src={assetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-serif text-lg leading-snug text-brown">
                        <Link to={`/product/${item.slug}`} className="transition-colors hover:text-gold-dark">
                          {item.name}
                        </Link>
                      </h2>
                      <p className="mt-1 text-[11px] uppercase tracking-luxe text-muted">
                        {item.size} · {item.color}
                      </p>
                      {!item.available && (
                        <p className="mt-1.5 text-[11px] text-[#B4553F]">
                          Only {item.stock} in stock — please adjust
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-muted transition-colors hover:text-[#B4553F]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-4">
                    <div className="flex items-center gap-4">
                      <QuantityStepper
                        value={item.quantity}
                        max={Math.max(item.maxQuantity, 1)}
                        onChange={(quantity) => updateItem(item.id, quantity)}
                        className={pending ? 'pointer-events-none opacity-60' : ''}
                      />
                      <span className="text-xs text-muted">{formatPrice(item.unitPrice)} each</span>
                    </div>
                    <span className="font-serif text-lg text-brown">{formatPrice(item.lineTotal)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Order summary */}
        <aside className="lg:sticky lg:top-24">
          <div className="border border-line bg-ivory p-6 shadow-soft">
            <h2 className="font-serif text-xl text-brown">Order Summary</h2>

            <dl className="mt-6 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-brown">{formatPrice(subtotal)}</dd>
              </div>
              {couponCode && couponDiscount > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Discount</dt>
                  <dd className="text-gold-dark">−{formatPrice(couponDiscount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-muted">Estimated delivery</dt>
                <dd className="text-brown">{deliveryLabel}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted">Final delivery calculated at checkout.</p>

            {/* Coupon */}
            <div className="mt-6 border-t border-line/70 pt-6">
              {couponCode ? (
                <div className="flex items-center justify-between border border-gold/40 bg-gold-tint/40 px-3 py-2.5">
                  <span className="flex items-center gap-2 text-[11px] uppercase tracking-luxe text-gold-dark">
                    <span aria-hidden="true">✧</span>
                    {couponCode}
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="text-muted transition-colors hover:text-[#B4553F]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        applyCoupon()
                      }
                    }}
                    placeholder="Coupon code"
                    aria-label="Coupon code"
                    className="field-input flex-1"
                  />
                  <Button
                    variant="outline"
                    onClick={applyCoupon}
                    disabled={couponPending || !couponInput.trim()}
                    className="shrink-0 px-5"
                  >
                    {couponPending ? <Spinner className="h-4 w-4" /> : 'Apply'}
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Button to="/checkout" className="w-full">
                Proceed to Checkout
              </Button>
              <Button to="/shop" variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
