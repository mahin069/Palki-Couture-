import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import ProductGrid, { ProductGridSkeleton } from '../components/product/ProductGrid'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'
import { Select } from '../components/ui/Field'
import { useProducts } from '../hooks/useCatalog'

const LIMIT = 12

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Name A–Z', value: 'name-asc' },
  { label: 'Popular', value: 'popular' },
]

const SUGGESTIONS = ['Embroidered', 'Kurta', 'Occasion wear', 'Co-ord', 'New arrivals']

/** Search results page driven entirely by the `q`, `sort` and `page` params. */
export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const sort = searchParams.get('sort') || 'featured'
  const page = Number(searchParams.get('page')) || 1

  const updateParams = useCallback(
    (patch) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        Object.entries(patch).forEach(([key, value]) => {
          if (value === '' || value == null || value === false) next.delete(key)
          else next.set(key, String(value))
        })
        return next
      })
    },
    [setSearchParams],
  )

  const params = { page, limit: LIMIT, sort }
  if (q) params.q = q

  const { data, isLoading, isError } = useProducts(params)
  const products = data?.products || []
  const pagination = data?.pagination || {}
  const total = pagination.total ?? 0

  const hasQuery = Boolean(q.trim())

  const handlePage = (next) => {
    updateParams({ page: next <= 1 ? '' : next })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const showEmpty = !hasQuery || (!isLoading && !isError && products.length === 0)

  const emptyState = (
    <div className="mx-auto max-w-xl">
      <EmptyState
        icon={Search}
        title={hasQuery ? `No results for “${q}”` : 'Search Palki Couture'}
        description={
          hasQuery
            ? 'We couldn’t find anything matching your search. Try a different term or explore the collection.'
            : 'Discover silhouettes, fabrics and finishes from across the atelier.'
        }
        action={{ label: 'Browse the collection', to: '/shop' }}
      />
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <span className="w-full text-center text-[11px] uppercase tracking-luxe text-muted">
          Try searching for
        </span>
        {SUGGESTIONS.map((term) => (
          <Link
            key={term}
            to={`/search?q=${encodeURIComponent(term)}`}
            className="border border-line bg-ivory px-4 py-2 text-[11px] uppercase tracking-luxe text-brown transition-colors hover:border-gold hover:text-gold-dark"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <PageHeader eyebrow="Search" title={hasQuery ? `Results for “${q}”` : 'Search'} />

      <div className="container-shell py-10 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 pb-4">
          <p className="text-sm text-muted">
            {hasQuery
              ? `${total} ${total === 1 ? 'result' : 'results'} for “${q}”`
              : 'Search the collection'}
          </p>
          <label className="flex items-center gap-3">
            <span className="hidden text-[11px] uppercase tracking-luxe text-muted sm:inline">
              Sort
            </span>
            <Select
              aria-label="Sort results"
              value={sort}
              onChange={(event) => updateParams({ sort: event.target.value, page: '' })}
              className="min-w-[190px]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </label>
        </div>

        <div className="mt-10">
          {showEmpty ? (
            emptyState
          ) : isLoading ? (
            <ProductGridSkeleton count={6} columns={3} />
          ) : isError ? (
            <EmptyState
              icon={Search}
              title="We couldn't run your search"
              description="Something went wrong. Please try again in a moment."
              action={{ label: 'Browse the collection', to: '/shop' }}
            />
          ) : (
            <>
              <ProductGrid products={products} columns={3} />
              <Pagination
                page={pagination.page || page}
                totalPages={pagination.totalPages || 1}
                onChange={handlePage}
                className="mt-14"
              />
            </>
          )}
        </div>
      </div>
    </>
  )
}
