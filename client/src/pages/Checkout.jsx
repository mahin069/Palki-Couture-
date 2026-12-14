import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Info, Lock, ShoppingBag } from 'lucide-react'
import api from '../lib/api'
import { classNames, formatPrice } from '../lib/format'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useContent } from '../context/ContentContext'
import { useUI } from '../context/UIContext'
import { Field, Input, Textarea, Checkbox } from '../components/ui/Field'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'

const schema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  district: z.string().trim().min(1, 'District is required'),
  city: z.string().trim().min(1, 'City is required'),
  address: z.string().trim().min(6, 'A complete delivery address is required'),
  note: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(['COD', 'BKASH', 'NAGAD', 'CARD']).default('COD'),
  couponCode: z.string().trim().optional(),
  saveAddress: z.boolean().optional().default(false),
})

const METHODS = [
  { value: 'COD', label: 'Cash on Delivery', note: 'Pay the courier when your parcel arrives.' },
  { value: 'BKASH', label: 'bKash', note: 'Complete payment securely via bKash after ordering.' },
  { value: 'NAGAD', label: 'Nagad', note: 'Complete payment securely via Nagad after ordering.' },
  { value: 'CARD', label: 'Card', note: 'Complete payment securely by card after ordering.' },
]

/** Checkout: delivery details, payment method and an authoritative order summary. */
export default function Checkout() {
  const { items, subtotal, clearCart, loading: cartLoading } = useCart()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { content } = useContent()
  const { pushToast } = useUI()
  const navigate = useNavigate()

  const placedRef = useRef(false)
  const storedCoupon = sessionStorage.getItem('palki_coupon') || ''
  const [preview, setPreview] = useState(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      district: '',
      city: '',
      address: '',
      note: '',
      paymentMethod: 'COD',
      couponCode: storedCoupon,
      saveAddress: false,
    },
  })

  const paymentMethod = watch('paymentMethod')
  const couponCode = watch('couponCode')

  // Redirect an empty bag back to the cart (unless we just placed an order).
  useEffect(() => {
    if (!cartLoading && !placedRef.current && items.length === 0) {
      navigate('/cart', { replace: true })
    }
  }, [cartLoading, items.length, navigate])

  // Preview the server discount whenever a coupon code is present.
  useEffect(() => {
    const code = (couponCode || '').trim().toUpperCase()
    if (!code) {
      setPreview(null)
      return undefined
    }
    let active = true
    const timer = setTimeout(() => {
      api
        .post('/cart/coupon', { code })
        .then(({ data }) => {
          if (active) setPreview(data.data)
        })
        .catch((error) => {
          if (!active) return
          setPreview(null)
          setValue('couponCode', '')
          pushToast(error.message, 'error')
        })
    }, 350)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [couponCode, setValue, pushToast])

  const deliveryCharge = Number(content.commerce?.deliveryCharge || 0)
  const freeThreshold = Number(content.commerce?.freeDeliveryThreshold || 0)
  const delivery = preview
    ? preview.deliveryCharge
    : deliveryCharge === 0 || subtotal >= freeThreshold
      ? 0
      : deliveryCharge
  const discount = preview ? preview.discount : 0
  const displayTotal = preview ? preview.total : subtotal + delivery
  const couponApplied = Boolean((couponCode || '').trim()) && preview

  const enabledMethods = METHODS.filter((method) => content.commerce?.methods?.[method.value])
  const methods = enabledMethods.length > 0 ? enabledMethods : [METHODS[0]]

  const onSubmit = async (values) => {
    try {
      const payload = {
        fullName: values.fullName,
        phone: values.phone,
        email: values.email,
        district: values.district,
        city: values.city,
        address: values.address,
        note: values.note || undefined,
        paymentMethod: values.paymentMethod,
        couponCode: (values.couponCode || '').trim().toUpperCase() || undefined,
        saveAddress: isAuthenticated ? Boolean(values.saveAddress) : false,
      }
      const { data } = await api.post('/orders', payload)
      const order = data.data
      placedRef.current = true
      clearCart()
      sessionStorage.removeItem('palki_coupon')
      pushToast('Order placed', 'success')
      if (data.paymentRequired) {
        pushToast('You will be redirected to complete payment with the provider.', 'info')
      }
      navigate(`/order-confirmation/${order.orderNumber}`)
    } catch (error) {
      pushToast(error.message, 'error')
    }
  }

  if (authLoading || cartLoading) {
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
          description="Add a few pieces before heading to checkout."
          action={{ label: 'Continue Shopping', to: '/shop' }}
        />
      </div>
    )
  }

  return (
    <div className="container-shell py-10 sm:py-14">
      <header className="mb-8 border-b border-line/70 pb-6 sm:mb-10">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-brown sm:text-5xl">Complete your order</h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-12">
        {/* Delivery details */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8" noValidate>
          {!isAuthenticated && (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-sand/60 px-4 py-3 text-sm">
              <span className="text-muted">Sign in for faster checkout</span>
              <Link
                to="/login"
                state={{ from: '/checkout' }}
                className="text-[11px] uppercase tracking-luxe text-gold-dark transition-colors hover:text-brown"
              >
                Sign in
              </Link>
            </div>
          )}

          <section className="flex flex-col gap-5">
            <h2 className="font-serif text-xl text-brown">Delivery details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" error={errors.fullName?.message} required>
                <Input {...register('fullName')} autoComplete="name" invalid={errors.fullName} />
              </Field>
              <Field label="Mobile number" error={errors.phone?.message} required>
                <Input {...register('phone')} autoComplete="tel" placeholder="01XXXXXXXXX" invalid={errors.phone} />
              </Field>
            </div>
            <Field label="Email" error={errors.email?.message} required>
              <Input {...register('email')} type="email" autoComplete="email" invalid={errors.email} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="District" error={errors.district?.message} required>
                <Input {...register('district')} invalid={errors.district} />
              </Field>
              <Field label="City / Area" error={errors.city?.message} required>
                <Input {...register('city')} invalid={errors.city} />
              </Field>
            </div>
            <Field label="Full address" error={errors.address?.message} required>
              <Textarea {...register('address')} rows={3} invalid={errors.address} />
            </Field>
            <Field label="Order note" error={errors.note?.message} hint="Optional — delivery instructions or a gift note.">
              <Textarea {...register('note')} rows={2} invalid={errors.note} />
            </Field>
            {isAuthenticated && (
              <Checkbox label="Save this address for next time" {...register('saveAddress')} />
            )}
          </section>

          {/* Payment */}
          <section className="flex flex-col gap-4 border-t border-line/70 pt-8">
            <h2 className="font-serif text-xl text-brown">Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {methods.map((method) => {
                const selected = paymentMethod === method.value
                return (
                  <label
                    key={method.value}
                    className={classNames(
                      'flex cursor-pointer gap-3 border p-4 transition-colors duration-300',
                      selected ? 'border-gold bg-gold-tint/40' : 'border-line bg-ivory hover:border-gold/50',
                    )}
                  >
                    <input
                      type="radio"
                      value={method.value}
                      {...register('paymentMethod')}
                      className="mt-0.5 h-4 w-4 accent-[#B99A5B]"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm text-brown">{method.label}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted">{method.note}</span>
                    </span>
                  </label>
                )
              })}
            </div>
            <p className="flex items-start gap-2 border border-line bg-sand/50 px-4 py-3 text-xs leading-relaxed text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" />
              Online payments are completed through the payment provider after your order is placed. They are not
              simulated here — follow the provider's secure page when redirected.
            </p>
          </section>
        </form>

        {/* Order summary */}
        <aside className="lg:sticky lg:top-24">
          <div className="border border-line bg-ivory p-6 shadow-soft">
            <h2 className="font-serif text-xl text-brown">Your order</h2>

            <ul className="mt-6 flex flex-col gap-4 border-b border-line/70 pb-5">
              {items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4">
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

            {/* Coupon */}
            <div className="mt-5">
              <Field label="Coupon code">
                <Input {...register('couponCode')} placeholder="Enter code" autoComplete="off" />
              </Field>
              {couponApplied && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-gold-dark">
                  <Info className="h-3.5 w-3.5" />
                  Coupon {preview.appliedCoupon?.code || couponCode} applied
                </p>
              )}
            </div>

            <dl className="mt-5 flex flex-col gap-3 border-t border-line/70 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-brown">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-muted">Discount</dt>
                  <dd className="text-gold-dark">−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="text-brown">{delivery === 0 ? 'Free' : formatPrice(delivery)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-line/70 pt-3">
                <dt className="text-[11px] uppercase tracking-luxe text-brown/70">Total</dt>
                <dd className="font-serif text-xl text-brown">{formatPrice(displayTotal)}</dd>
              </div>
            </dl>

            <p className="mt-3 text-xs text-muted">
              Totals are confirmed by the server when your order is placed.
            </p>

            <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting} className="mt-6 w-full">
              {isSubmitting ? (
                <>
                  <Spinner className="h-4 w-4" /> Placing order…
                </>
              ) : (
                'Place Order'
              )}
            </Button>
            <Button to="/cart" variant="ghost" className="mt-2 w-full">
              Back to Bag
            </Button>
          </div>
        </aside>
      </div>
    </div>
  )
}
