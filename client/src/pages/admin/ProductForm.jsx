import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Image as ImageIcon, Plus, Trash2, TriangleAlert, Upload } from 'lucide-react'

import api, { assetUrl } from '../../lib/api'
import { titleCase } from '../../lib/format'
import Button from '../../components/ui/Button'
import { Checkbox, Field, Input, Select, Textarea } from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'
import { useCategories, useCollections } from '../../hooks/useCatalog'

const GENDERS = ['WOMEN', 'MEN', 'UNISEX']

const emptyToUndefined = (value) => (value === '' || value === null ? undefined : value)

const emptyVariant = () => ({
  id: '',
  color: '',
  colorHex: '#000000',
  size: '',
  stock: 0,
  lowStockThreshold: '',
  priceOverride: '',
})

const variantSchema = z.object({
  id: z.string().optional(),
  color: z.string().trim().min(1, 'Colour is required'),
  colorHex: z.string().trim().optional().default('#000000'),
  size: z.string().trim().min(1, 'Size is required'),
  stock: z.coerce.number().int('Enter a whole number').min(0, 'Stock cannot be negative'),
  lowStockThreshold: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).optional()),
  priceOverride: z.preprocess(emptyToUndefined, z.coerce.number().positive('Must be greater than zero').optional()),
})

const imageSchema = z.object({
  url: z.string().trim().min(1, 'An image URL is required'),
  alt: z.string().trim().optional().default(''),
})

const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(140),
  code: z.string().trim().min(2, 'Product code is required').max(40),
  categoryId: z.string().min(1, 'Select a category'),
  collectionId: z.string().optional().default(''),
  shortDescription: z.string().trim().max(240, 'Keep it under 240 characters').optional().default(''),
  description: z.string().trim().min(10, 'Description is required'),
  fabric: z.string().trim().optional().default(''),
  careInstructions: z.string().trim().optional().default(''),
  deliveryInfo: z.string().trim().optional().default(''),
  tags: z.string().optional().default(''),
  price: z.coerce.number().positive('Price must be greater than zero'),
  compareAtPrice: z.preprocess(emptyToUndefined, z.coerce.number().positive().optional()),
  gender: z.enum(['WOMEN', 'MEN', 'UNISEX']),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  images: z.array(imageSchema).default([]),
  variants: z.array(variantSchema).min(1, 'Add at least one variation'),
})

const blankDefaults = {
  name: '',
  code: '',
  categoryId: '',
  collectionId: '',
  shortDescription: '',
  description: '',
  fabric: '',
  careInstructions: '',
  deliveryInfo: '',
  tags: '',
  price: '',
  compareAtPrice: '',
  gender: 'WOMEN',
  isActive: true,
  isFeatured: false,
  isNewArrival: false,
  isBestSeller: false,
  images: [],
  variants: [emptyVariant()],
}

function Section({ title, description, children }) {
  return (
    <section className="border border-line bg-ivory p-5 sm:p-6">
      <header className="mb-5 border-b border-line pb-4">
        <h2 className="font-serif text-xl text-brown">{title}</h2>
        {description && <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>}
      </header>
      {children}
    </section>
  )
}

/** Create / edit form covering every field of the product schema. */
export default function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [uploading, setUploading] = useState(false)

  const { data: categories } = useCategories({ includeInactive: true })
  const { data: collections } = useCollections({ includeInactive: true })

  const productQuery = useQuery({
    queryKey: ['admin-product', id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`)
      return data.data
    },
    enabled: isEdit,
  })

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(productSchema), defaultValues: blankDefaults })

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: 'variants' })

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({ control, name: 'images' })

  useEffect(() => {
    const product = productQuery.data
    if (!product) return
    reset({
      name: product.name || '',
      code: product.code || '',
      categoryId: product.category?.id || '',
      collectionId: product.collection?.id || '',
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      fabric: product.fabric || '',
      careInstructions: product.careInstructions || '',
      deliveryInfo: product.deliveryInfo || '',
      tags: (product.tags || []).join(', '),
      price: product.price ?? '',
      compareAtPrice: product.compareAtPrice ?? '',
      gender: product.gender || 'WOMEN',
      isActive: product.isActive ?? true,
      isFeatured: product.isFeatured ?? false,
      isNewArrival: product.isNewArrival ?? false,
      isBestSeller: product.isBestSeller ?? false,
      images: (product.images || []).map((image) => ({ url: image.url, alt: image.alt || '' })),
      variants: (product.variants || []).length
        ? product.variants.map((variant) => ({
            id: variant.id,
            color: variant.color || '',
            colorHex: variant.colorHex || '#000000',
            size: variant.size || '',
            stock: variant.stock ?? 0,
            lowStockThreshold: '',
            priceOverride:
              variant.price != null && Number(variant.price) !== Number(product.price) ? variant.price : '',
          }))
        : [emptyVariant()],
    })
  }, [productQuery.data, reset])

  const mutation = useMutation({
    mutationFn: (payload) =>
      isEdit ? api.patch(`/admin/products/${id}`, payload) : api.post('/admin/products', payload),
    onSuccess: () => {
      pushToast(isEdit ? 'Product updated.' : 'Product created.', 'success')
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      if (isEdit) queryClient.invalidateQueries({ queryKey: ['admin-product', id] })
      navigate('/admin/products')
    },
    onError: (err) => pushToast(err.message, 'error'),
  })

  const onSubmit = (values) => {
    mutation.mutate({
      name: values.name.trim(),
      code: values.code.trim(),
      categoryId: values.categoryId,
      collectionId: values.collectionId || undefined,
      shortDescription: values.shortDescription?.trim() || undefined,
      description: values.description.trim(),
      fabric: values.fabric?.trim() || undefined,
      careInstructions: values.careInstructions?.trim() || undefined,
      deliveryInfo: values.deliveryInfo?.trim() || undefined,
      tags: values.tags
        ? values.tags
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      price: values.price,
      compareAtPrice: values.compareAtPrice ?? undefined,
      gender: values.gender,
      isActive: values.isActive,
      isFeatured: values.isFeatured,
      isNewArrival: values.isNewArrival,
      isBestSeller: values.isBestSeller,
      images: (values.images || []).map((image) => ({
        url: image.url.trim(),
        alt: image.alt?.trim() || undefined,
      })),
      variants: values.variants.map((variant) => ({
        id: variant.id || undefined,
        color: variant.color.trim(),
        colorHex: variant.colorHex || '#000000',
        size: variant.size.trim(),
        stock: variant.stock,
        lowStockThreshold: variant.lowStockThreshold === '' ? undefined : variant.lowStockThreshold,
        priceOverride: variant.priceOverride === '' ? undefined : variant.priceOverride,
      })),
    })
  }

  const onUpload = async (event) => {
    const files = event.target.files
    if (!files?.length) return
    const formData = new FormData()
    Array.from(files).forEach((file) => formData.append('images', file))
    setUploading(true)
    try {
      const { data } = await api.post('/upload', formData)
      const urls = (data.data || []).map((uploaded) => uploaded.url)
      urls.forEach((url) => appendImage({ url, alt: '' }))
      pushToast(urls.length === 1 ? 'Image uploaded.' : `${urls.length} images uploaded.`, 'success')
    } catch (err) {
      pushToast(err.message, 'error')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  if (isEdit && productQuery.isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (isEdit && productQuery.isError) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="Couldn’t load this product"
        description={productQuery.error?.message || 'Something went wrong. Please try again.'}
        action={{ label: 'Back to products', to: '/admin/products' }}
      />
    )
  }

  return (
    <section className="space-y-5">
      <header>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-luxe text-muted transition-colors hover:text-gold-dark"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} /> Products
        </Link>
        <h1 className="mt-3 font-serif text-3xl text-brown sm:text-4xl">
          {isEdit ? 'Edit product' : 'New product'}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          {isEdit
            ? 'Update the details, imagery and variations of this piece.'
            : 'Add a new piece to your catalogue — details, pricing, imagery and variations.'}
        </p>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <Section title="Basics" description="The core identity of the product as it appears in the store.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Product name" error={errors.name?.message} required>
              <Input {...register('name')} placeholder="e.g. Silk Wrap Dress" />
            </Field>
            <Field label="Product code" error={errors.code?.message} hint="Unique SKU prefix" required>
              <Input {...register('code')} placeholder="e.g. PALKI-001" />
            </Field>
            <Field label="Category" error={errors.categoryId?.message} required>
              <Select {...register('categoryId')}>
                <option value="">Select a category</option>
                {(categories || []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name} · {titleCase(category.gender)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Collection" hint="Optional" error={errors.collectionId?.message}>
              <Select {...register('collectionId')}>
                <option value="">No collection</option>
                {(collections || []).map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Shop" hint="Which department this piece belongs to" required>
              <Select {...register('gender')}>
                {GENDERS.map((gender) => (
                  <option key={gender} value={gender}>
                    {titleCase(gender)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Short description"
              hint="A one-line summary shown on cards (max 240 characters)"
              error={errors.shortDescription?.message}
            >
              <Input {...register('shortDescription')} placeholder="A soft, fluid wrap silhouette" />
            </Field>
          </div>
        </Section>

        <Section title="Details" description="Full description and fabric, care and delivery information.">
          <div className="grid gap-5">
            <Field label="Description" error={errors.description?.message} required>
              <Textarea rows={5} {...register('description')} placeholder="Describe the piece, its cut and its feel…" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Fabric" error={errors.fabric?.message}>
                <Input {...register('fabric')} placeholder="e.g. 100% Mulberry Silk" />
              </Field>
              <Field label="Care instructions" error={errors.careInstructions?.message}>
                <Input {...register('careInstructions')} placeholder="e.g. Dry clean only" />
              </Field>
              <Field label="Delivery info" error={errors.deliveryInfo?.message}>
                <Input {...register('deliveryInfo')} placeholder="e.g. Ships in 2–3 working days" />
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Pricing & tags" description="Amounts are in BDT. Leave the sale price blank if not on offer.">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Price (৳)" error={errors.price?.message} required>
              <Input type="number" min="0" step="0.01" {...register('price')} placeholder="0" />
            </Field>
            <Field label="Compare-at price (৳)" hint="Original price, shown struck through" error={errors.compareAtPrice?.message}>
              <Input type="number" min="0" step="0.01" {...register('compareAtPrice')} placeholder="Optional" />
            </Field>
            <Field label="Tags" hint="Comma separated, e.g. Traditional, Occasion wear" error={errors.tags?.message}>
              <Input {...register('tags')} placeholder="Traditional, Festive" />
            </Field>
          </div>
        </Section>

        <Section title="Visibility" description="Control where and how this product appears.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Checkbox label="Active (visible in the store)" {...register('isActive')} />
            <Checkbox label="Featured" {...register('isFeatured')} />
            <Checkbox label="New arrival" {...register('isNewArrival')} />
            <Checkbox label="Best seller" {...register('isBestSeller')} />
          </div>
        </Section>

        <Section title="Images" description="Paste image URLs or upload files. The first image is used as the thumbnail.">
          <div className="space-y-3">
            {imageFields.map((field, index) => {
              const url = watch(`images.${index}.url`)
              return (
                <div key={field.id} className="flex flex-col gap-3 border border-line bg-cream p-3 sm:flex-row sm:items-start">
                  <span className="h-16 w-16 shrink-0 overflow-hidden border border-line bg-sand">
                    {url ? (
                      <img src={assetUrl(url)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-muted">
                        <ImageIcon className="h-5 w-5" strokeWidth={1.4} />
                      </span>
                    )}
                  </span>
                  <div className="flex-1 space-y-2">
                    <Input
                      {...register(`images.${index}.url`)}
                      placeholder="https://… or /uploads/…"
                      aria-label={`Image ${index + 1} URL`}
                      invalid={Boolean(errors.images?.[index]?.url)}
                    />
                    {errors.images?.[index]?.url && (
                      <span className="block text-xs text-[#B4553F]">{errors.images[index].url.message}</span>
                    )}
                    <Input
                      {...register(`images.${index}.alt`)}
                      placeholder="Alt text (for accessibility)"
                      aria-label={`Image ${index + 1} alt text`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove image ${index + 1}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center text-muted transition-colors hover:text-[#9A4331]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              )
            })}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="outline" onClick={() => appendImage({ url: '', alt: '' })}>
                <Plus className="h-4 w-4" strokeWidth={1.6} /> Add image URL
              </Button>
              <label className="btn btn-outline cursor-pointer">
                {uploading ? <Spinner className="h-4 w-4" /> : <Upload className="h-4 w-4" strokeWidth={1.6} />}
                {uploading ? 'Uploading…' : 'Upload images'}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="sr-only"
                  onChange={onUpload}
                  disabled={uploading}
                  aria-label="Upload images"
                />
              </label>
            </div>
          </div>
        </Section>

        <Section
          title="Variations"
          description="Every buyable colour and size. Stock is tracked per variation — at least one is required."
        >
          <div className="space-y-3">
            {variantFields.map((field, index) => (
              <div key={field.id} className="grid gap-3 border border-line bg-cream p-4 sm:grid-cols-12">
                <input type="hidden" {...register(`variants.${index}.id`)} />
                <Field
                  className="sm:col-span-3"
                  label="Colour"
                  error={errors.variants?.[index]?.color?.message}
                  required
                >
                  <Input {...register(`variants.${index}.color`)} placeholder="e.g. Ivory" />
                </Field>
                <Field className="sm:col-span-2" label="Swatch" hint="Hex colour">
                  <input
                    type="color"
                    {...register(`variants.${index}.colorHex`)}
                    aria-label={`Variation ${index + 1} colour swatch`}
                    className="h-11 w-full cursor-pointer border border-line bg-ivory p-1"
                  />
                </Field>
                <Field className="sm:col-span-2" label="Size" error={errors.variants?.[index]?.size?.message} required>
                  <Input {...register(`variants.${index}.size`)} placeholder="e.g. M" />
                </Field>
                <Field className="sm:col-span-2" label="Stock" error={errors.variants?.[index]?.stock?.message}>
                  <Input type="number" min="0" {...register(`variants.${index}.stock`)} />
                </Field>
                <Field
                  className="sm:col-span-2"
                  label="Low-stock alert"
                  hint="Default 5"
                  error={errors.variants?.[index]?.lowStockThreshold?.message}
                >
                  <Input type="number" min="0" {...register(`variants.${index}.lowStockThreshold`)} placeholder="5" />
                </Field>
                <Field
                  className="sm:col-span-2"
                  label="Price override"
                  hint="Optional"
                  error={errors.variants?.[index]?.priceOverride?.message}
                >
                  <Input type="number" min="0" step="0.01" {...register(`variants.${index}.priceOverride`)} placeholder="—" />
                </Field>
                <div className="flex justify-end sm:col-span-12">
                  <Button
                    variant="ghost"
                    onClick={() => removeVariant(index)}
                    disabled={variantFields.length === 1}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} /> Remove
                  </Button>
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={() => appendVariant(emptyVariant())}>
              <Plus className="h-4 w-4" strokeWidth={1.6} /> Add variation
            </Button>
          </div>
        </Section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" type="button" onClick={() => navigate('/admin/products')}>
            Cancel
          </Button>
          <Button variant="gold" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? <Spinner className="h-4 w-4" /> : isEdit ? 'Save changes' : 'Create product'}
          </Button>
        </div>
      </form>
    </section>
  )
}
