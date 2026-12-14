import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronDown, PackageX } from 'lucide-react'
import api, { assetUrl } from '../lib/api'
import { classNames, formatDate, formatPrice } from '../lib/format'
import { useProduct } from '../hooks/useCatalog'
import { useCart } from '../context/CartContext'
import { useUI } from '../context/UIContext'
import { useContent } from '../context/ContentContext'
import { Field, Input, Select, Textarea } from '../components/ui/Field'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'
import Stars from '../components/ui/Stars'
import { Breadcrumbs } from '../components/layout/AnnouncementBar'
import ProductGrid from '../components/product/ProductGrid'
import ColorSwatch from '../components/product/ColorSwatch'
import QuantityStepper from '../components/product/QuantityStepper'
import WishlistButton from '../components/product/WishlistButton'

const reviewSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  rating: z.coerce.number().int().min(1, 'Choose a rating').max(5),
  title: z.string().min(2, 'Add a short title'),
  body: z.string().min(10, 'Please tell us a little more (at least 10 characters)'),
})

/** Collapsible content block used for description, care and policies. */
function Accordion({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="border-y border-line/70">
      {items.map((item, index) => {
        const isOpen = open === index
        return (
          <div key={item.title} className="border-b border-line/70 last:border-b-0">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span className="font-serif text-lg text-brown">{item.title}</span>
              <ChevronDown
                className={classNames(
                  'h-4 w-4 shrink-0 text-muted transition-transform duration-300',
                  isOpen && 'rotate-180',
                )}
              />
            </button>
            {isOpen && (
              <div className="pb-6 text-sm leading-relaxed text-muted">{item.content}</div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Review submission form; refreshes the product query on success. */
function ReviewForm({ productId, onSubmitted }) {
  const { pushToast } = useUI()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { name: '', rating: 5, title: '', body: '' },
  })

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post('/reviews', { productId, ...values })
      pushToast(data.message || 'Thank you for your review', 'success')
      reset()
      onSubmitted?.()
    } catch (error) {
      pushToast(error.message, 'error')
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-8 border border-line/70 bg-ivory p-6 shadow-soft sm:p-8"
    >
      <h3 className="font-serif text-2xl text-brown">Write a review</h3>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={errors.name?.message} required>
          <Input {...register('name')} placeholder="Your name" />
        </Field>
        <Field label="Rating" error={errors.rating?.message} required>
          <Select {...register('rating')}>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} {value === 1 ? 'star' : 'stars'}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="mt-5">
        <Field label="Title" error={errors.title?.message} required>
          <Input {...register('title')} placeholder="Sum it up in a few words" />
        </Field>
      </div>
      <div className="mt-5">
        <Field label="Review" error={errors.body?.message} required>
          <Textarea {...register('body')} placeholder="Share your thoughts on the piece" />
        </Field>
      </div>
      <div className="mt-6 flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : 'Submit review'}
        </Button>
      </div>
    </form>
  )
}

/** Full product detail view with gallery, variant selection and reviews. */
export default function ProductDetail() {
  const { slug } = useParams()
  const queryClient = useQueryClient()
  const { addItem } = useCart()
  const { content } = useContent()
  const { data, isLoading } = useProduct(slug)
  const product = data?.product
  const related = data?.related || []

  const [activeColor, setActiveColor] = useState('')
  const [activeSize, setActiveSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)
  const initialised = useRef(null)

  const variants = product?.variants || []
  const images = product?.images || []

  // Seed the selection with the first in-stock variant once per product.
  useEffect(() => {
    if (!product || initialised.current === product.id) return
    initialised.current = product.id
    const first = (product.variants || []).find((variant) => variant.stock > 0) || product.variants?.[0]
    setActiveColor(first?.color || product.colors?.[0]?.value || '')
    setActiveSize(first?.size || '')
    setQuantity(1)
    setActiveImage(0)
  }, [product])

  // When the colour changes, keep the size valid for the new colour.
  useEffect(() => {
    if (!product || !activeColor) return
    const stillValid = (product.variants || []).some(
      (variant) => variant.color === activeColor && variant.size === activeSize,
    )
    if (!stillValid) {
      const firstForColor = (product.variants || []).find((variant) => variant.color === activeColor)
      setActiveSize(firstForColor?.size || '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeColor])

  const selectedVariant = useMemo(
    () => variants.find((variant) => variant.color === activeColor && variant.size === activeSize) || null,
    [variants, activeColor, activeSize],
  )

  const colorVariants = variants.filter((variant) => variant.color === activeColor)
  const declaredSizes = (product?.sizes || []).map((size) => size.value)
  const sizeList = declaredSizes.length
    ? declaredSizes.filter((size) => colorVariants.some((variant) => variant.size === size))
    : colorVariants.map((variant) => variant.size)

  const price = selectedVariant?.price ?? product?.price ?? 0
  const compareAt = product?.compareAtPrice
  const onSale = Boolean(product?.isOnSale) && compareAt != null && Number(compareAt) > Number(price)
  const discount = onSale ? Math.round((1 - Number(price) / Number(compareAt)) * 100) : 0

  const canAdd = Boolean(selectedVariant) && selectedVariant.stock > 0
  const maxQuantity = Math.max(1, Math.min(selectedVariant?.stock ?? 0, 20))

  const reviews = product?.reviews || []
  const avgRating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length
    : product?.rating || 0
  const reviewCount = product?.reviewCount ?? reviews.length

  const policies = content?.policies || {}

  const handleAdd = async () => {
    if (!canAdd) return
    const variantId = selectedVariant.variantId ?? selectedVariant.id
    try {
      await addItem(variantId, quantity)
    } catch {
      // addItem already surfaces the failure through a toast.
    }
  }

  if (isLoading) {
    return (
      <div className="container-shell py-12 lg:py-16">
        <div className="grid animate-pulse gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="aspect-[4/5] w-full bg-sand" />
          <div className="space-y-5">
            <div className="h-4 w-1/3 bg-sand" />
            <div className="h-10 w-3/4 bg-sand" />
            <div className="h-4 w-1/2 bg-sand" />
            <div className="h-24 w-full bg-sand" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <EmptyState
        icon={PackageX}
        title="This piece isn't available"
        description="It may have been moved or removed. Explore the rest of the collection instead."
        action={{ label: 'Back to Shop', to: '/shop' }}
      />
    )
  }

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    ...(product.category
      ? [{ label: product.category.name, to: `/shop?category=${product.category.slug}` }]
      : []),
    { label: product.name },
  ]

  const accordionItems = [
    { title: 'Description', content: product.description },
    (product.fabric || product.careInstructions) && {
      title: 'Fabric & Care',
      content: (
        <div className="space-y-3">
          {product.fabric && <p>{product.fabric}</p>}
          {product.careInstructions && <p>{product.careInstructions}</p>}
        </div>
      ),
    },
    (product.deliveryInfo || policies.shipping || policies.returns) && {
      title: 'Delivery & Returns',
      content: (
        <div className="space-y-3">
          <p>{product.deliveryInfo || policies.shipping}</p>
          {policies.returns && <p>{policies.returns}</p>}
        </div>
      ),
    },
    policies.sizeGuide && { title: 'Size Guide', content: <p>{policies.sizeGuide}</p> },
  ].filter((item) => item && item.content)

  const addLabel = !selectedVariant ? 'Select a size' : selectedVariant.stock <= 0 ? 'Sold out' : 'Add to Bag'

  return (
    <div className="pb-20">
      <div className="container-shell pt-8">
        <Breadcrumbs items={breadcrumbs} />
      </div>

      <div className="container-shell mt-8 lg:mt-12">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          {/* Gallery */}
          <div>
            <div className="relative overflow-hidden border border-line/60 bg-sand">
              <div className="relative aspect-[4/5] w-full">
                {images[activeImage] ? (
                  <img
                    src={assetUrl(images[activeImage].url)}
                    alt={images[activeImage].alt || product.name}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">
                    No image
                  </div>
                )}
              </div>
              {product.isNewArrival ? (
                <span className="absolute left-4 top-4 bg-cream/90 px-2.5 py-1 text-[10px] uppercase tracking-luxe text-brown">
                  New
                </span>
              ) : onSale ? (
                <span className="absolute left-4 top-4 bg-brown px-2.5 py-1 text-[10px] uppercase tracking-luxe text-cream">
                  Sale
                </span>
              ) : null}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-3" role="listbox" aria-label="Product images">
                {images.map((image, index) => (
                  <button
                    key={image.id || index}
                    type="button"
                    role="option"
                    aria-selected={index === activeImage}
                    aria-label={`View image ${index + 1}`}
                    onClick={() => setActiveImage(index)}
                    className={classNames(
                      'h-20 w-16 overflow-hidden border transition-colors',
                      index === activeImage ? 'border-gold' : 'border-line/70 hover:border-gold/60',
                    )}
                  >
                    <img
                      src={assetUrl(image.url)}
                      alt={image.alt || `${product.name} thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">{product.category?.name || 'Palki Couture'}</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight text-brown sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-center gap-4">
              <Stars value={avgRating} count={reviewCount} size="md" />
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-serif text-3xl text-brown">{formatPrice(price)}</span>
              {onSale && (
                <>
                  <span className="text-sm text-muted line-through">{formatPrice(compareAt)}</span>
                  <span className="text-[11px] uppercase tracking-luxe text-gold-dark">
                    {discount}% off
                  </span>
                </>
              )}
            </div>

            {product.shortDescription && (
              <p className="mt-5 text-sm leading-relaxed text-muted">{product.shortDescription}</p>
            )}

            {/* Colour selection */}
            {product.colors?.length > 0 && (
              <div className="mt-8">
                <p className="field-label">
                  Colour
                  <span className="ml-2 normal-case tracking-normal text-brown">
                    {activeColor}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {product.colors.map((color) => {
                    const active = color.value === activeColor
                    return (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => {
                          setActiveColor(color.value)
                          setQuantity(1)
                        }}
                        aria-label={`Select colour ${color.value}`}
                        aria-pressed={active}
                        className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        <ColorSwatch color={color.value} hex={color.hex} active={active} />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Size selection */}
            <div className="mt-8">
              <p className="field-label">
                Size
                {activeSize && (
                  <span className="ml-2 normal-case tracking-normal text-brown">{activeSize}</span>
                )}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {sizeList.map((size) => {
                  const variant = colorVariants.find((item) => item.size === size)
                  const disabled = !variant || variant.stock <= 0
                  const active = size === activeSize
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setActiveSize(size)
                        setQuantity(1)
                      }}
                      aria-pressed={active}
                      className={classNames(
                        'min-w-12 border px-4 py-2.5 text-[11px] uppercase tracking-luxe transition-colors',
                        active
                          ? 'border-brown bg-brown text-cream'
                          : 'border-line bg-ivory text-brown hover:border-gold',
                        disabled && 'cursor-not-allowed border-line/60 text-muted/60 line-through hover:border-line/60',
                      )}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Quantity + actions */}
            <div className="mt-8 flex items-center gap-4">
              <QuantityStepper value={quantity} onChange={setQuantity} min={1} max={maxQuantity} />
              <p className="text-xs text-muted">
                {selectedVariant?.stock > 0
                  ? `${selectedVariant.stock} in stock`
                  : 'Currently unavailable'}
              </p>
            </div>

            <div className="mt-6 flex items-stretch gap-3">
              <Button
                className="flex-1"
                disabled={!canAdd}
                onClick={handleAdd}
              >
                {addLabel}
              </Button>
              <WishlistButton productId={product.id} />
            </div>

            {/* Detail accordions */}
            <div className="mt-10">
              <Accordion items={accordionItems} />
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="container-shell mt-20">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-3xl text-brown sm:text-4xl">Reviews</h2>
            <div className="flex items-center gap-3">
              <Stars value={avgRating} size="md" />
              <span className="text-sm text-muted">
                {avgRating ? avgRating.toFixed(1) : '—'} · {reviewCount}{' '}
                {reviewCount === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          </div>

          <div className="mt-8">
            {reviews.length === 0 ? (
              <p className="text-sm text-muted">
                No reviews yet — be the first to share your thoughts.
              </p>
            ) : (
              reviews.map((review) => (
                <article key={review.id} className="border-b border-line/70 py-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Stars value={review.rating} />
                      {review.title && (
                        <h4 className="mt-2 font-serif text-lg text-brown">{review.title}</h4>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-muted">{formatDate(review.createdAt)}</span>
                  </div>
                  {review.body && (
                    <p className="mt-3 text-sm leading-relaxed text-muted">{review.body}</p>
                  )}
                  <p className="mt-3 text-[11px] uppercase tracking-luxe text-brown/70">— {review.name}</p>
                </article>
              ))
            )}
          </div>

          <ReviewForm
            productId={product.id}
            onSubmitted={() => queryClient.invalidateQueries({ queryKey: ['product', slug] })}
          />
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="container-shell mt-20">
          <h2 className="font-serif text-3xl text-brown sm:text-4xl">You may also like</h2>
          <div className="mt-10">
            <ProductGrid products={related} columns={4} />
          </div>
        </section>
      )}
    </div>
  )
}
