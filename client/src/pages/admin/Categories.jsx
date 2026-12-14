import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FolderTree, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react'

import api from '../../lib/api'
import { classNames, titleCase } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Checkbox, Field, Input, Select, Textarea } from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const GENDERS = ['WOMEN', 'MEN', 'UNISEX']

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  description: z.string().trim().optional().default(''),
  gender: z.enum(['WOMEN', 'MEN', 'UNISEX']),
  image: z.string().trim().optional().default(''),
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

function CategoryForm({ category, onSubmit, onCancel, pending }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || '',
      description: category?.description || '',
      gender: category?.gender || 'UNISEX',
      image: category?.image || '',
      sortOrder: category?.sortOrder ?? 0,
      isActive: category?.isActive ?? true,
    },
  })

  const submit = (values) =>
    onSubmit({
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      gender: values.gender,
      image: values.image?.trim() || undefined,
      sortOrder: values.sortOrder,
      isActive: values.isActive,
    })

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Field label="Name" error={errors.name?.message} required>
        <Input {...register('name')} placeholder="e.g. Dresses" />
      </Field>
      <Field label="Description" hint="Optional — shown on the category page" error={errors.description?.message}>
        <Textarea rows={3} {...register('description')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Shop" required>
          <Select {...register('gender')}>
            {GENDERS.map((gender) => (
              <option key={gender} value={gender}>
                {titleCase(gender)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Sort order" hint="Lower numbers appear first">
          <Input type="number" {...register('sortOrder')} />
        </Field>
      </div>
      <Field label="Image URL" hint="Optional category image" error={errors.image?.message}>
        <Input {...register('image')} placeholder="https://… or /uploads/…" />
      </Field>
      <Checkbox label="Active (visible in the store)" {...register('isActive')} />
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="gold" type="submit" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : category ? 'Save changes' : 'Create category'}
        </Button>
      </div>
    </form>
  )
}

/** Admin taxonomy: manage storefront product categories. */
export default function Categories() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data: res } = await api.get('/categories', { params: { includeInactive: true } })
      return res.data || []
    },
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    queryClient.invalidateQueries({ queryKey: ['categories'] })
  }

  const saveMutation = useMutation({
    mutationFn: (values) =>
      editing ? api.patch(`/admin/categories/${editing.id}`, values) : api.post('/admin/categories', values),
    onSuccess: () => {
      pushToast(editing ? 'Category updated.' : 'Category created.', 'success')
      invalidate()
      setModalOpen(false)
      setEditing(null)
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/categories/${id}`),
    onSuccess: () => {
      pushToast('Category deleted.', 'success')
      invalidate()
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const categories = data || []

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setModalOpen(true)
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Taxonomy</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Categories</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Organise your catalogue into the categories shoppers browse.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.6} /> New category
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
            title="Couldn’t load categories"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={FolderTree}
            title="No categories yet"
            description="Create your first category to start organising products."
            action={{ label: 'New category', onClick: openCreate }}
          />
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>Name</Th>
                <Th>Slug</Th>
                <Th>Shop</Th>
                <Th>Products</Th>
                <Th>Order</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((category) => (
                <tr key={category.id} className="align-middle transition-colors hover:bg-sand/40">
                  <Td className="font-serif text-base text-brown">{category.name}</Td>
                  <Td className="text-xs text-muted">{category.slug}</Td>
                  <Td className="whitespace-nowrap text-brown/80">{titleCase(category.gender)}</Td>
                  <Td className="text-brown/80">{category.productCount ?? 0}</Td>
                  <Td className="text-brown/80">{category.sortOrder ?? 0}</Td>
                  <Td>
                    <span
                      className={classNames(
                        'inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe',
                        category.isActive
                          ? 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]'
                          : 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
                      )}
                    >
                      {category.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        aria-label={`Edit ${category.name}`}
                        className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(category)}
                        aria-label={`Delete ${category.name}`}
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
        title={editing ? 'Edit category' : 'New category'}
      >
        {modalOpen && (
          <CategoryForm
            key={editing?.id || 'new'}
            category={editing}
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
        title="Delete category"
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
          Delete <span className="font-medium text-brown">{pendingDelete?.name}</span>? Categories that
          still contain products cannot be removed — you’ll be asked to move them first.
        </p>
      </Modal>
    </section>
  )
}
