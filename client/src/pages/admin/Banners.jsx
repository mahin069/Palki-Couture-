import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Image as ImageIcon, Pencil, Plus, Trash2, TriangleAlert, Upload } from 'lucide-react'

import api, { assetUrl } from '../../lib/api'
import { classNames } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Checkbox, Field, Input, Select } from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const PLACEMENTS = [
  { value: 'HOME_HERO', label: 'Home · Hero' },
  { value: 'HOME_EDITORIAL', label: 'Home · Editorial' },
  { value: 'CATEGORY_WOMEN', label: 'Category · Women' },
  { value: 'CATEGORY_MEN', label: 'Category · Men' },
  { value: 'PROMO_STRIP', label: 'Promo strip' },
]

const placementLabel = (value) => PLACEMENTS.find((item) => item.value === value)?.label || value

const bannerSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(140),
  subtitle: z.string().trim().optional().default(''),
  image: z.string().trim().optional().default(''),
  link: z.string().trim().optional().default(''),
  ctaLabel: z.string().trim().optional().default(''),
  placement: z.enum(['HOME_HERO', 'HOME_EDITORIAL', 'CATEGORY_WOMEN', 'CATEGORY_MEN', 'PROMO_STRIP']),
  sortOrder: z.coerce.number().int().optional().default(0),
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

function BannerForm({ banner, onSubmit, onCancel, pending }) {
  const { pushToast } = useUI()
  const [uploading, setUploading] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: banner?.title || '',
      subtitle: banner?.subtitle || '',
      image: banner?.image || '',
      link: banner?.link || '',
      ctaLabel: banner?.ctaLabel || '',
      placement: banner?.placement || 'HOME_HERO',
      sortOrder: banner?.sortOrder ?? 0,
      isActive: banner?.isActive ?? true,
    },
  })

  const image = watch('image')

  const submit = (values) =>
    onSubmit({
      title: values.title.trim(),
      subtitle: values.subtitle?.trim() || undefined,
      image: values.image?.trim() || undefined,
      link: values.link?.trim() || undefined,
      ctaLabel: values.ctaLabel?.trim() || undefined,
      placement: values.placement,
      sortOrder: values.sortOrder,
      isActive: values.isActive,
    })

  const onUpload = async (event) => {
    const files = event.target.files
    if (!files?.length) return
    const formData = new FormData()
    Array.from(files).forEach((file) => formData.append('images', file))
    setUploading(true)
    try {
      const { data } = await api.post('/upload', formData)
      const url = data.data?.[0]?.url
      if (url) {
        setValue('image', url, { shouldValidate: true })
        pushToast('Image uploaded.', 'success')
      }
    } catch (err) {
      pushToast(err.message, 'error')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Field label="Title" error={errors.title?.message} required>
        <Input {...register('title')} placeholder="e.g. The Wedding Edit" />
      </Field>
      <Field label="Subtitle" hint="Optional supporting line" error={errors.subtitle?.message}>
        <Input {...register('subtitle')} />
      </Field>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <span className="h-20 w-28 shrink-0 overflow-hidden border border-line bg-sand">
          {image ? (
            <img src={assetUrl(image)} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-muted">
              <ImageIcon className="h-5 w-5" strokeWidth={1.4} />
            </span>
          )}
        </span>
        <div className="flex-1 space-y-2">
          <Field label="Image URL" error={errors.image?.message}>
            <Input {...register('image')} placeholder="https://… or /uploads/…" />
          </Field>
          <label className="btn btn-outline cursor-pointer">
            {uploading ? <Spinner className="h-4 w-4" /> : <Upload className="h-4 w-4" strokeWidth={1.6} />}
            {uploading ? 'Uploading…' : 'Upload image'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={onUpload}
              disabled={uploading}
              aria-label="Upload banner image"
            />
          </label>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Link" hint="Where the banner points, e.g. /shop?collection=eid" error={errors.link?.message}>
          <Input {...register('link')} placeholder="/shop" />
        </Field>
        <Field label="Button label" hint="Optional CTA text" error={errors.ctaLabel?.message}>
          <Input {...register('ctaLabel')} placeholder="Shop now" />
        </Field>
        <Field label="Placement" required>
          <Select {...register('placement')}>
            {PLACEMENTS.map((placement) => (
              <option key={placement.value} value={placement.value}>
                {placement.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Sort order" hint="Lower numbers appear first">
          <Input type="number" {...register('sortOrder')} />
        </Field>
      </div>
      <Checkbox label="Active" {...register('isActive')} />
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="gold" type="submit" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : banner ? 'Save changes' : 'Create banner'}
        </Button>
      </div>
    </form>
  )
}

/** Admin marketing: storefront banners and promotional placements. */
export default function Banners() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/banners', { params: { includeInactive: true } })
      return res.data || []
    },
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-banners'] })
    queryClient.invalidateQueries({ queryKey: ['banners'] })
  }

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editing ? api.patch(`/admin/banners/${editing.id}`, values) : api.post('/admin/banners', values),
    onSuccess: () => {
      pushToast(editing ? 'Banner updated.' : 'Banner created.', 'success')
      invalidate()
      setModalOpen(false)
      setEditing(null)
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/banners/${id}`),
    onSuccess: () => {
      pushToast('Banner deleted.', 'success')
      invalidate()
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const banners = data || []

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (banner) => {
    setEditing(banner)
    setModalOpen(true)
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Marketing</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Banners</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Manage the hero, editorial and promotional imagery across the storefront.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.6} /> New banner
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
            title="Couldn’t load banners"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : banners.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="No banners yet"
            description="Add your first banner to feature a campaign on the storefront."
            action={{ label: 'New banner', onClick: openCreate }}
          />
        ) : (
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>Image</Th>
                <Th>Title</Th>
                <Th>Placement</Th>
                <Th>Link</Th>
                <Th>Order</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {banners.map((banner) => (
                <tr key={banner.id} className="align-middle transition-colors hover:bg-sand/40">
                  <Td>
                    <span className="block h-12 w-20 overflow-hidden border border-line bg-sand">
                      {banner.image ? (
                        <img
                          src={assetUrl(banner.image)}
                          alt={banner.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-muted">
                          <ImageIcon className="h-4 w-4" strokeWidth={1.4} />
                        </span>
                      )}
                    </span>
                  </Td>
                  <Td>
                    <span className="font-serif text-base text-brown">{banner.title}</span>
                    {banner.subtitle && <p className="mt-0.5 text-xs text-muted">{banner.subtitle}</p>}
                  </Td>
                  <Td className="whitespace-nowrap text-brown/80">{placementLabel(banner.placement)}</Td>
                  <Td className="max-w-[180px] truncate text-xs text-muted">{banner.link || '—'}</Td>
                  <Td className="text-brown/80">{banner.sortOrder ?? 0}</Td>
                  <Td>
                    <span
                      className={classNames(
                        'inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe',
                        banner.isActive
                          ? 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]'
                          : 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
                      )}
                    >
                      {banner.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(banner)}
                        aria-label={`Edit ${banner.title}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(banner)}
                        aria-label={`Delete ${banner.title}`}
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
        title={editing ? 'Edit banner' : 'New banner'}
      >
        {modalOpen && (
          <BannerForm
            key={editing?.id || 'new'}
            banner={editing}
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
        title="Delete banner"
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
          Delete the banner <span className="font-medium text-brown">“{pendingDelete?.title}”</span>? This
          cannot be undone.
        </p>
      </Modal>
    </section>
  )
}
