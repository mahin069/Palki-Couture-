import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  CalendarDays,
  ChevronDown,
  Heart,
  MapPin,
  Package,
  Plus,
  Receipt,
  Truck,
} from 'lucide-react'

import api from '../../lib/api'
import { classNames, formatDate, formatPrice, titleCase } from '../../lib/format'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import { useAddresses, useMyOrders } from '../../hooks/useCatalog'
import Button from '../../components/ui/Button'
import { Checkbox, Field, Input, Textarea } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import StatusBadge from '../../components/ui/StatusBadge'

const PHONE_REGEX = /^(\+?88)?01[3-9]\d{8}$/

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'orders', label: 'Orders' },
  { id: 'profile', label: 'Profile' },
  { id: 'addresses', label: 'Addresses' },
]

const profileSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .optional()
    .refine((value) => !value || PHONE_REGEX.test(value), 'Enter a valid Bangladeshi mobile number'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

const addressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  fullName: z.string().min(2, 'Enter the recipient name'),
  phone: z.string().min(1, 'Phone is required').regex(PHONE_REGEX, 'Enter a valid Bangladeshi mobile number'),
  district: z.string().min(1, 'District is required'),
  city: z.string().min(1, 'City is required'),
  address: z.string().min(5, 'Enter the full delivery address'),
  isDefault: z.boolean().optional(),
})

const orderItemCount = (order) =>
  (order.items || []).reduce((total, item) => total + (item.quantity || 0), 0)

/** Tabbed customer account area served at /account. */
export default function Dashboard() {
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()
  const { pushToast } = useUI()
  const [tab, setTab] = useState('overview')

  const ordersQuery = useMyOrders(Boolean(user))
  const orders = ordersQuery.data || []

  const totalSpent = useMemo(
    () => orders.reduce((sum, order) => sum + (order.total || 0), 0),
    [orders],
  )

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  // Defensive guard — the route is wrapped in RequireAuth but we never render unauthenticated.
  if (!user) return null

  const handleSignOut = async () => {
    await logout()
    pushToast('Signed out', 'success')
    navigate('/')
  }

  return (
    <>
      <section className="border-b border-line/70 bg-sand/50">
        <div className="container-shell py-10 sm:py-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">My Account</p>
              <h1 className="mt-3 font-serif text-4xl text-brown sm:text-5xl">Hello, {user.name}</h1>
              <p className="mt-2 text-sm text-muted">{user.email}</p>
            </div>
            <Button variant="outline" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </div>
      </section>

      <div className="container-shell">
        <nav className="flex flex-wrap gap-6 border-b border-line/70">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={classNames(
                '-mb-px border-b-2 px-0 py-4 text-[11px] uppercase tracking-luxe transition-colors',
                tab === item.id
                  ? 'border-gold text-brown'
                  : 'border-transparent text-muted hover:text-brown',
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="py-10 sm:py-12">
          {tab === 'overview' && (
            <OverviewTab
              user={user}
              orders={orders}
              loading={ordersQuery.isLoading}
              totalSpent={totalSpent}
              onGoToTab={setTab}
            />
          )}
          {tab === 'orders' && <OrdersTab orders={orders} loading={ordersQuery.isLoading} />}
          {tab === 'profile' && <ProfileTab user={user} />}
          {tab === 'addresses' && <AddressesTab />}
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ Overview */

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="border border-line/70 bg-ivory p-5">
      <span className="flex h-9 w-9 items-center justify-center border border-line text-gold-dark">
        <Icon className="h-4 w-4" strokeWidth={1.5} />
      </span>
      <p className="mt-4 text-[11px] uppercase tracking-luxe text-muted">{label}</p>
      <p className="mt-1 font-serif text-2xl text-brown">{value}</p>
    </div>
  )
}

function OverviewTab({ user, orders, loading, totalSpent, onGoToTab }) {
  if (loading) {
    return (
      <div className="flex min-h-[220px] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  const recent = orders.slice(0, 3)

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Receipt} label="Total orders" value={orders.length} />
        <StatCard icon={Truck} label="Total spent" value={formatPrice(totalSpent)} />
        <StatCard
          icon={CalendarDays}
          label="Member since"
          value={user.createdAt ? formatDate(user.createdAt) : '—'}
        />
      </div>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl text-brown">Recent orders</h2>
          <button
            type="button"
            onClick={() => onGoToTab('orders')}
            className="text-[11px] uppercase tracking-luxe text-gold-dark transition-colors hover:text-brown"
          >
            View all
          </button>
        </div>

        {recent.length === 0 ? (
          <p className="mt-5 border border-line/70 bg-ivory px-5 py-8 text-center text-sm text-muted">
            You have not placed any orders yet.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-line/70 border border-line/70 bg-ivory">
            {recent.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-serif text-lg text-brown">#{order.orderNumber}</p>
                  <p className="mt-1 text-xs uppercase tracking-luxe text-muted">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden font-serif text-base text-brown sm:block">
                    {formatPrice(order.total)}
                  </span>
                  <StatusBadge value={order.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Button to="/wishlist" variant="outline">
          <Heart className="h-4 w-4" strokeWidth={1.6} />
          My wishlist
        </Button>
        <Button to="/track-order" variant="outline">
          <Truck className="h-4 w-4" strokeWidth={1.6} />
          Track an order
        </Button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------- Orders */

function OrdersTab({ orders, loading }) {
  if (loading) {
    return (
      <div className="flex min-h-[220px] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="Once you place an order it will appear here with its status and tracking."
        action={{ label: 'Start shopping', to: '/shop' }}
      />
    )
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  )
}

function OrderCard({ order }) {
  return (
    <details className="group border border-line/70 bg-ivory">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="font-serif text-lg text-brown">#{order.orderNumber}</p>
          <p className="mt-1 text-xs uppercase tracking-luxe text-muted">
            {formatDate(order.createdAt)} · {orderItemCount(order)} item(s)
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <span className="hidden font-serif text-lg text-brown sm:block">{formatPrice(order.total)}</span>
          <StatusBadge value={order.status} />
          <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
        </div>
      </summary>

      <div className="border-t border-line/70 p-5">
        <ul className="divide-y divide-line/60">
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

        <Timeline steps={order.timeline} />
      </div>
    </details>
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
      <dd
        className={classNames(
          emphasize ? 'font-serif text-base text-brown' : 'text-brown/80',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

function Timeline({ steps = [] }) {
  if (!steps.length) return null
  return (
    <div className="mt-6 border-t border-line/60 pt-4">
      <p className="text-[11px] uppercase tracking-luxe text-muted">Tracking</p>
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
                <span
                  className={classNames('w-px flex-1', step.reached ? 'bg-gold/40' : 'bg-line')}
                />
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
    </div>
  )
}

/* ------------------------------------------------------------------- Profile */

function ProfileTab({ user }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <ProfileForm user={user} />
      <PasswordForm />
    </div>
  )
}

function ProfileForm({ user }) {
  const { updateProfile } = useAuth()
  const { pushToast } = useUI()
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name || '', phone: user.phone || '' },
  })

  const onSubmit = async (values) => {
    setSaving(true)
    try {
      await updateProfile({ name: values.name, phone: values.phone?.trim() || undefined })
      pushToast('Profile updated', 'success')
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="border border-line/70 bg-ivory p-6 sm:p-8">
      <h2 className="font-serif text-2xl text-brown">Profile</h2>
      <p className="mt-2 text-sm text-muted">Keep your contact details up to date.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
        <Field label="Full name" error={errors.name?.message} required>
          <Input invalid={Boolean(errors.name)} {...register('name')} />
        </Field>
        <Field label="Email">
          <Input value={user.email} disabled readOnly />
        </Field>
        <Field label="Phone" error={errors.phone?.message} hint="Optional · e.g. 01XXXXXXXXX">
          <Input type="tel" invalid={Boolean(errors.phone)} {...register('phone')} />
        </Field>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </Button>
      </form>
    </section>
  )
}

function PasswordForm() {
  const { pushToast } = useUI()
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async (values) => {
    setSaving(true)
    try {
      const { data } = await api.patch('/auth/password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      pushToast(data?.message || 'Password updated', 'success')
      reset()
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="border border-line/70 bg-ivory p-6 sm:p-8">
      <h2 className="font-serif text-2xl text-brown">Change password</h2>
      <p className="mt-2 text-sm text-muted">Use at least 8 characters with a letter and a number.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
        <Field label="Current password" error={errors.currentPassword?.message} required>
          <Input
            type="password"
            autoComplete="current-password"
            invalid={Boolean(errors.currentPassword)}
            {...register('currentPassword')}
          />
        </Field>
        <Field label="New password" error={errors.newPassword?.message} required>
          <Input
            type="password"
            autoComplete="new-password"
            invalid={Boolean(errors.newPassword)}
            {...register('newPassword')}
          />
        </Field>
        <Field label="Confirm new password" error={errors.confirmPassword?.message} required>
          <Input
            type="password"
            autoComplete="new-password"
            invalid={Boolean(errors.confirmPassword)}
            {...register('confirmPassword')}
          />
        </Field>
        <Button type="submit" variant="outline" disabled={saving}>
          {saving ? 'Updating…' : 'Update Password'}
        </Button>
      </form>
    </section>
  )
}

/* ----------------------------------------------------------------- Addresses */

function AddressesTab() {
  const { pushToast } = useUI()
  const { data: addresses = [], isLoading, refetch } = useAddresses(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (address) => {
    setEditing(address)
    setModalOpen(true)
  }

  const handleDelete = async (address) => {
    const confirmed = window.confirm(`Remove the "${address.label}" address?`)
    if (!confirmed) return
    setDeletingId(address.id)
    try {
      await api.delete(`/addresses/${address.id}`)
      pushToast('Address removed', 'success')
      refetch()
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[220px] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-end justify-between">
        <h2 className="font-serif text-2xl text-brown">Addresses</h2>
        <Button variant="gold" onClick={openAdd}>
          <Plus className="h-4 w-4" strokeWidth={1.8} />
          Add address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          description="Add a delivery address to make checkout faster."
          action={{ label: 'Add address', onClick: openAdd }}
        />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id} className="border border-line/70 bg-ivory p-5">
              <div className="flex items-center gap-2">
                <p className="text-[11px] uppercase tracking-luxe text-gold-dark">{address.label}</p>
                {address.isDefault && (
                  <span className="border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] uppercase tracking-luxe text-gold-dark">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm text-brown">{address.fullName}</p>
              <p className="text-sm text-muted">{address.phone}</p>
              <p className="mt-2 text-sm leading-relaxed text-brown/80">
                {address.address}, {address.city}, {address.district}
              </p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={() => openEdit(address)}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => handleDelete(address)}
                  disabled={deletingId === address.id}
                >
                  {deletingId === address.id ? 'Removing…' : 'Remove'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddressFormModal
        open={modalOpen}
        address={editing}
        onClose={() => setModalOpen(false)}
        onSaved={refetch}
      />
    </div>
  )
}

function AddressFormModal({ open, onClose, address, onSaved }) {
  const { pushToast } = useUI()
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: '',
      fullName: '',
      phone: '',
      district: '',
      city: '',
      address: '',
      isDefault: false,
    },
  })

  const isDefault = watch('isDefault')

  useEffect(() => {
    if (!open) return
    reset({
      label: address?.label || '',
      fullName: address?.fullName || '',
      phone: address?.phone || '',
      district: address?.district || '',
      city: address?.city || '',
      address: address?.address || '',
      isDefault: Boolean(address?.isDefault),
    })
  }, [open, address, reset])

  const onSubmit = async (values) => {
    setSaving(true)
    try {
      const payload = { ...values, isDefault: Boolean(values.isDefault) }
      if (address) await api.patch(`/addresses/${address.id}`, payload)
      else await api.post('/addresses', payload)
      pushToast(address ? 'Address updated' : 'Address added', 'success')
      onSaved()
      onClose()
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={address ? 'Edit address' : 'Add address'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="address-form" disabled={saving}>
            {saving ? 'Saving…' : 'Save address'}
          </Button>
        </>
      }
    >
      <form id="address-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Label" error={errors.label?.message} hint="e.g. Home, Office" required>
            <Input invalid={Boolean(errors.label)} {...register('label')} />
          </Field>
          <Field label="Full name" error={errors.fullName?.message} required>
            <Input invalid={Boolean(errors.fullName)} {...register('fullName')} />
          </Field>
        </div>

        <Field label="Phone" error={errors.phone?.message} required>
          <Input type="tel" placeholder="01XXXXXXXXX" invalid={Boolean(errors.phone)} {...register('phone')} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="District" error={errors.district?.message} required>
            <Input invalid={Boolean(errors.district)} {...register('district')} />
          </Field>
          <Field label="City" error={errors.city?.message} required>
            <Input invalid={Boolean(errors.city)} {...register('city')} />
          </Field>
        </div>

        <Field label="Address" error={errors.address?.message} required>
          <Textarea rows={3} invalid={Boolean(errors.address)} {...register('address')} />
        </Field>

        <Checkbox
          label="Set as default address"
          checked={Boolean(isDefault)}
          onChange={(event) => setValue('isDefault', event.target.checked)}
        />
      </form>
    </Modal>
  )
}
