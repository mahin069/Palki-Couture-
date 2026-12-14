import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Pencil, Plus, Tag, Trash2, TriangleAlert } from 'lucide-react'

import api from '../../lib/api'
import { classNames, formatDate, formatPrice } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Checkbox, Field, Input, Select, Textarea } from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const TYPES = ['PERCENTAGE', 'FIXED']

const emptyToUndefined = (value) => (value === '' || value === null ? undefined : value)

const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '')

const couponSchema = z.object({
  code: z.string().trim().min(3, 'Coupon code is required').max(30),
  description: z.string().trim().optional().default(''),
  type: z.enum(['PERCENTAGE', 'FIXED']),
  value: z.coerce.number().positive('Value must be greater than zero'),
  minOrderAmount: z.coerce.number().min(0, 'Cannot be negative').optional().default(0),
  startsAt: z.string().optional().default(''),
  expiresAt: z.string().optional().default(''),
  usageLimit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1, 'Must be at least 1').optional()),
  isActive: z.boolean().optional().default(true),
})

function Th({ children, className }) {
  return (
    <th scope="col" className={classNames('whitespace-nowrap px-4 py-3 font-medium', className)}>
      {children}
    </th>
  )
}

function Td({ children, className }) {
  return <td className={classNames('px-4 py-4', className)}>{children}</td>
}

function CouponForm({ coupon, onSubmit, onCancel, pending }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: coupon?.code || '',
      description: coupon?.description || '',
      type: coupon?.type || 'PERCENTAGE',
      value: coupon?.value ?? '',
      minOrderAmount: coupon?.minOrderAmount ?? 0,
      startsAt: toDateInput(coupon?.startsAt),
      expiresAt: toDateInput(coupon?.expiresAt),
      usageLimit: coupon?.usageLimit ?? '',
      isActive: coupon?.isActive ?? true,
    },
  })

  const submit = (values) =>
    onSubmit({
      code: values.code.trim().toUpperCase(),
      description: values.description?.trim() || undefined,
      type: values.type,
      value: values.value,
      minOrderAmount: values.minOrderAmount ?? 0,
      startsAt: values.startsAt || undefined,
      expiresAt: values.expiresAt || undefined,
      usageLimit: values.usageLimit === '' ? undefined : values.usageLimit,
      isActive: values.isActive,
    })

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Code" hint="Uppercased automatically" error={errors.code?.message} required>
          <Input {...register('code')} placeholder="e.g. EID25" className="uppercase" />
        </Field>
        <Field label="Type" required>
          <Select {...register('type')}>
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {type === 'PERCENTAGE' ? 'Percentage (%)' : 'Fixed amount (৳)'}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Description" hint="Optional — shown to customers" error={errors.description?.message}>
        <Textarea rows={2} {...register('description')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Value" hint="Percent off or fixed BDT amount" error={errors.value?.message} required>
          <Input type="number" min="0" step="0.01" {...register('value')} />
        </Field>
        <Field label="Minimum order (৳)" hint="0 for no minimum" error={errors.minOrderAmount?.message}>
          <Input type="number" min="0" step="0.01" {...register('minOrderAmount')} />
        </Field>
        <Field label="Starts" hint="Optional">
          <Input type="date" {...register('startsAt')} />
        </Field>
        <Field label="Expires" hint="Optional">
          <Input type="date" {...register('expiresAt')} />
        </Field>
        <Field label="Usage limit" hint="Leave blank for unlimited" error={errors.usageLimit?.message}>
          <Input type="number" min="1" {...register('usageLimit')} placeholder="Unlimited" />
        </Field>
      </div>
      <Checkbox label="Active" {...register('isActive')} />
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="gold" type="submit" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : coupon ? 'Save changes' : 'Create coupon'}
        </Button>
      </div>
    </form>
  )
}

/** Admin marketing: discount coupon management. */
export default function Coupons() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/coupons')
      return res.data || []
    },
  })

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editing ? api.patch(`/admin/coupons/${editing.id}`, values) : api.post('/admin/coupons', values),
    onSuccess: () => {
      pushToast(editing ? 'Coupon updated.' : 'Coupon created.', 'success')
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      setModalOpen(false)
      setEditing(null)
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/coupons/${id}`),
    onSuccess: () => {
      pushToast('Coupon deleted.', 'success')
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const coupons = data || []

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (coupon) => {
    setEditing(coupon)
    setModalOpen(true)
  }

  const displayValue = (coupon) =>
    coupon.type === 'PERCENTAGE' ? `${Number(coupon.value)}%` : formatPrice(coupon.value)

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Marketing</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Coupons</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Create discount codes, set limits and control when they run.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.6} /> New coupon
        </Button>
      </header>

      <div className="overflow-x-auto border border-line bg-ivory">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : isError ? (
          <EmptyState
            icon={TriangleAlert}
            title="Couldn’t load coupons"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : coupons.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="No coupons yet"
            description="Create your first discount code to run a promotion."
            action={{ label: 'New coupon', onClick: openCreate }}
          />
        ) : (
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>Code</Th>
                <Th>Type</Th>
                <Th>Value</Th>
                <Th>Min order</Th>
                <Th>Used</Th>
                <Th>Expires</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="align-middle transition-colors hover:bg-sand/40">
                  <Td>
                    <span className="font-medium uppercase tracking-luxe text-brown">{coupon.code}</span>
                    {coupon.description && <p className="mt-0.5 text-xs text-muted">{coupon.description}</p>}
                  </Td>
                  <Td className="whitespace-nowrap text-brown/80">
                    {coupon.type === 'PERCENTAGE' ? 'Percentage' : 'Fixed'}
                  </Td>
                  <Td className="whitespace-nowrap font-serif text-base text-brown">{displayValue(coupon)}</Td>
                  <Td className="whitespace-nowrap text-brown/80">
                    {Number(coupon.minOrderAmount) > 0 ? formatPrice(coupon.minOrderAmount) : '—'}
                  </Td>
                  <Td className="whitespace-nowrap text-brown/80">
                    {coupon.usedCount ?? 0}
                    {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ' / ∞'}
                  </Td>
                  <Td className="whitespace-nowrap text-brown/80">{coupon.expiresAt ? formatDate(coupon.expiresAt) : '—'}</Td>
                  <Td>
                    <span
                      className={classNames(
                        'inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe',
                        coupon.isActive
                          ? 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]'
                          : 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
                      )}
                    >
                      {coupon.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(coupon)}
                        aria-label={`Edit coupon ${coupon.code}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(coupon)}
                        aria-label={`Delete coupon ${coupon.code}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-[#9A4331]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        title={editing ? 'Edit coupon' : 'New coupon'}
      >
        {modalOpen && (
          <CouponForm
            key={editing?.id || 'new'}
            coupon={editing}
            onSubmit={(values) => saveMutation.mutate(values)}
            onCancel={() => {
              setModalOpen(false)
              setEditing(null)
            }}
            pending={saveMutation.isPending}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete coupon"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => deleteMutation.mutate(pendingDelete.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? <Spinner className="h-4 w-4" /> : 'Delete'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-brown/80">
          Delete the coupon <span className="font-medium uppercase text-brown">{pendingDelete?.code}</span>?
          This cannot be undone.
        </p>
      </Modal>
    </section>
  )
}
