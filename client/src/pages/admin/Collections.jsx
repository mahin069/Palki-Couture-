import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Layers, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react'

import api from '../../lib/api'
import { classNames } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Checkbox, Field, Input, Textarea } from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const collectionSchema = z.object({
  name: z.string().trim().min(2, 'Collection name is required').max(80),
  description: z.string().trim().optional().default(''),
  coverImage: z.string().trim().optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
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

function Badge({ tone, children }) {
  const tones = {
    on: 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]',
    gold: 'border-gold/40 bg-gold/10 text-gold-dark',
    off: 'border-line bg-sand text-brown/70',
  }
  return (
    <span className={classNames('inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe', tones[tone])}>
      {children}
    </span>
  )
}

function CollectionForm({ collection, onSubmit, onCancel, pending }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      name: collection?.name || '',
      description: collection?.description || '',
      coverImage: collection?.coverImage || '',
      isFeatured: collection?.isFeatured ?? false,
      isActive: collection?.isActive ?? true,
      sortOrder: collection?.sortOrder ?? 0,
    },
  })

  const submit = (values) =>
    onSubmit({
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      coverImage: values.coverImage?.trim() || undefined,
      isFeatured: values.isFeatured,
      isActive: values.isActive,
      sortOrder: values.sortOrder,
    })

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Field label="Name" error={errors.name?.message} required>
        <Input {...register('name')} placeholder="e.g. Eid Edit" />
      </Field>
      <Field label="Description" hint="Optional — shown on the collection page" error={errors.description?.message}>
        <Textarea rows={3} {...register('description')} />
      </Field>
      <Field label="Cover image URL" hint="Optional hero image for the collection" error={errors.coverImage?.message}>
        <Input {...register('coverImage')} placeholder="https://… or /uploads/…" />
      </Field>
      <Field label="Sort order" hint="Lower numbers appear first">
        <Input type="number" {...register('sortOrder')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Checkbox label="Featured collection" {...register('isFeatured')} />
        <Checkbox label="Active (visible in the store)" {...register('isActive')} />
      </div>
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="gold" type="submit" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : collection ? 'Save changes' : 'Create collection'}
        </Button>
      </div>
    </form>
  )
}

/** Admin taxonomy: curated collections that group products. */
export default function Collections() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-collections'],
    queryFn: async () => {
      const { data: res } = await api.get('/collections', { params: { includeInactive: true } })
      return res.data || []
    },
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-collections'] })
    queryClient.invalidateQueries({ queryKey: ['collections'] })
  }

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editing
        ? api.patch(`/admin/collections/${editing.id}`, values)
        : api.post('/admin/collections', values),
    onSuccess: () => {
      pushToast(editing ? 'Collection updated.' : 'Collection created.', 'success')
      invalidate()
      setModalOpen(false)
      setEditing(null)
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/collections/${id}`),
    onSuccess: () => {
      pushToast('Collection deleted.', 'success')
      invalidate()
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const collections = data || []

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (collection) => {
    setEditing(collection)
    setModalOpen(true)
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Taxonomy</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Collections</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Curate seasonal edits and campaigns that group products together.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.6} /> New collection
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
            title="Couldn’t load collections"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : collections.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No collections yet"
            description="Create your first collection to group products into a curated edit."
            action={{ label: 'New collection', onClick: openCreate }}
          />
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>Name</Th>
                <Th>Slug</Th>
                <Th>Products</Th>
                <Th>Featured</Th>
                <Th>Order</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {collections.map((collection) => (
                <tr key={collection.id} className="align-middle transition-colors hover:bg-sand/40">
                  <Td className="font-serif text-base text-brown">{collection.name}</Td>
                  <Td className="text-xs text-muted">{collection.slug}</Td>
                  <Td className="text-brown/80">{collection.productCount ?? 0}</Td>
                  <Td>
                    {collection.isFeatured ? <Badge tone="gold">Featured</Badge> : <span className="text-xs text-muted">—</span>}
                  </Td>
                  <Td className="text-brown/80">{collection.sortOrder ?? 0}</Td>
                  <Td>
                    <Badge tone={collection.isActive ? 'on' : 'off'}>
                      {collection.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(collection)}
                        aria-label={`Edit ${collection.name}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(collection)}
                        aria-label={`Delete ${collection.name}`}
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
        title={editing ? 'Edit collection' : 'New collection'}
      >
        {modalOpen && (
          <CollectionForm
            key={editing?.id || 'new'}
            collection={editing}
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
        title="Delete collection"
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
          Delete <span className="font-medium text-brown">{pendingDelete?.name}</span>? Collections that
          still contain products cannot be removed — you’ll be asked to move them first.
        </p>
      </Modal>
    </section>
  )
}
