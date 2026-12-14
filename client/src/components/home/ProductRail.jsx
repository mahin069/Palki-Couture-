import SectionHeading from '../ui/SectionHeading'
import ProductGrid, { ProductGridSkeleton } from '../product/ProductGrid'
import { useProducts } from '../../hooks/useCatalog'

/**
 * A titled rail of products. Used for New Arrivals and Best Sellers; when
 * `background` is set the section gains a soft tint to separate it visually.
 */
export default function ProductRail({
  eyebrow,
  title,
  description,
  params = {},
  actionLabel,
  actionTo,
  background = false,
}) {
  const { data, isLoading, isError } = useProducts({ limit: 4, ...params })
  const products = data?.products || []

  return (
    <section className={background ? 'bg-sand/60 py-16 sm:py-20' : 'py-16 sm:py-20'}>
      <div className="container-shell">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={actionTo ? { label: actionLabel, to: actionTo } : undefined}
        />
        <div className="mt-10">
          {isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : isError || products.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">New pieces are on their way.</p>
          ) : (
            <ProductGrid products={products} />
          )}
        </div>
      </div>
    </section>
  )
}
