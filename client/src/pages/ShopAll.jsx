import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, PackageSearch } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import ProductFilters from '../components/product/ProductFilters'
import ProductGrid, { ProductGridSkeleton } from '../components/product/ProductGrid'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import Pagination from '../components/ui/Pagination'
import { Select } from '../components/ui/Field'
import { useCategories, useCollections, useProducts } from '../hooks/useCatalog'
import { classNames, titleCase } from '../lib/format'

const LIMIT = 12

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Name A–Z', value: 'name-asc' },
  { label: 'Popular', value: 'popular' },
]

const TABS = [
  { label: 'All Pieces', to: '/shop' },
  { label: 'Women', to: '/women' },
  { label: 'Men', to: '/men' },
]

// Resolve the active category name only when a category slug is present, so
// the request is deferred until it's actually needed.
function ActiveCategoryName({ slug }) {
  const { data } = useCategories()
  const match = (data || []).find((category) => category.slug === slug)
  return match ? match.name : null
}

function ActiveCollectionName({ slug }) {
  const { data } = useCollections()
  const match = (data || []).find((collection) => collection.slug === slug)
  return match ? match.name : null
}

/**
 * The main catalog page. All filter state lives in the URL query string so a
 * given view can be bookmarked and shared. Rendered at /shop, /women and /men.
 */
export default function ShopAll({ lockedGender }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { pathname } = useLocation()
  const lockedLabel = lockedGender ? titleCase(lockedGender) : null

  const getParam = useCallback((key) => searchParams.get(key) || '', [searchParams])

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

  // Ensure a locked gender is always reflected in the URL.
  useEffect(() => {
    if (lockedGender && getParam('gender') !== lockedGender) {
      updateParams({ gender: lockedGender })
    }
  }, [lockedGender, getParam, updateParams])

  const gender = lockedGender || getParam('gender')
  const q = getParam('q')
  const category = getParam('category')
  const collection = getParam('collection')
  const sort = getParam('sort') || 'featured'
  const page = Number(getParam('page')) || 1

  const filters = {
    type: getParam('type'),
    size: getParam('size'),
    color: getParam('color'),
    maxPrice: getParam('maxPrice'),
    inStock: getParam('inStock'),
  }

  const params = { page, limit: LIMIT, sort }
  if (q) params.q = q
  if (category) params.category = category
  if (collection) params.collection = collection
  if (gender) params.gender = gender
  if (filters.type) params.type = filters.type
  if (filters.size) params.size = filters.size
  if (filters.color) params.color = filters.color
  if (filters.maxPrice) params.maxPrice = filters.maxPrice
  if (filters.inStock === 'true') params.inStock = true

  const { data, isLoading, isError } = useProducts(params)
  const products = data?.products || []
  const pagination = data?.pagination || {}
  const total = pagination.total ?? 0

  const handleFilterChange = (patch) => updateParams({ ...patch, page: '' })

  const handleClear = () => {
    updateParams({ type: '', size: '', color: '', maxPrice: '', inStock: '', page: '' })
  }

  const handlePage = (next) => {
    updateParams({ page: next <= 1 ? '' : next })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const header = lockedGender
    ? {
        eyebrow: lockedLabel,
        title: lockedLabel,
        breadcrumbs: [{ label: 'Home', to: '/' }, { label: lockedLabel }],
      }
    : {
        eyebrow: 'Discover Palki',
        title: 'The Collection',
        description:
          'Timeless silhouettes and thoughtful details, gathered in one place.',
        breadcrumbs: [{ label: 'Shop All', to: '/shop' }, { label: 'The Collection' }],
      }

  const [filtersOpen, setFiltersOpen] = useState(false)

  return (
    <>
      <PageHeader {...header}>
        {(category || collection) && (
          <p className="text-[11px] uppercase tracking-luxe text-muted">
            Browsing{' '}
            <span className="text-brown">
              {category && <ActiveCategoryName slug={category} />}
              {category && collection && ' · '}
              {collection && <ActiveCollectionName slug={collection} />}
            </span>
          </p>
        )}
      </PageHeader>

      <div className="container-shell py-8 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line/70">
          {!lockedGender && (
            <nav className="flex items-center gap-7" aria-label="Shop by gender">
              {TABS.map((tab) => {
                const active = pathname === tab.to
                return (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    className={classNames(
                      '-mb-px border-b-2 pb-3 text-[11px] uppercase tracking-luxe transition-colors',
                      active
                        ? 'border-gold text-brown'
                        : 'border-transparent text-muted hover:text-gold-dark',
                    )}
                  >
                    {tab.label}
                  </Link>
                )
              })}
            </nav>
          )}
          <p className="ml-auto pb-3 text-[11px] uppercase tracking-luxe text-muted">
            {total} {total === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="hidden text-sm italic text-muted sm:block">
            Every piece, a point of view.
          </p>
          <div className="ml-auto flex items-center gap-3">
            <Button
              variant="outline"
              className="lg:hidden"
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </Button>
            <label className="flex items-center gap-3">
              <span className="hidden text-[11px] uppercase tracking-luxe text-muted sm:inline">
                Sort
              </span>
              <Select
                aria-label="Sort products"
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
        </div>

        <div className="mt-10 lg:grid lg:grid-cols-[260px_1fr] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <ProductFilters filters={filters} onChange={handleFilterChange} onClear={handleClear} />
            </div>
          </aside>

          <div className="min-w-0">
            {isLoading ? (
              <ProductGridSkeleton count={6} columns={3} />
            ) : isError ? (
              <EmptyState
                icon={PackageSearch}
                title="We couldn't load the collection"
                description="Something went wrong. Please try again in a moment."
                action={{ label: 'Clear filters', onClick: handleClear }}
              />
            ) : products.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title="No pieces match your filters"
                description="Try widening your filters or clearing them to see the full collection."
                action={{ label: 'Clear filters', onClick: handleClear }}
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
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" size="sm">
        <ProductFilters filters={filters} onChange={handleFilterChange} onClear={handleClear} />
        <div className="mt-6">
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>
            View results
          </Button>
        </div>
      </Modal>
    </>
  )
}
