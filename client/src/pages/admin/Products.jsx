import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Image as ImageIcon, Pencil, Plus, Search, Trash2, TriangleAlert } from 'lucide-react'

import api, { assetUrl } from '../../lib/api'
import { classNames, formatPrice, titleCase } from '../../lib/format'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { useUI } from '../../context/UIContext'

const LIMIT = 12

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

const FLAG_TONES = {
  new: 'border-gold/40 bg-gold/10 text-gold-dark',
  best: 'border-brown/20 bg-brown/5 text-brown',
  active: 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]',
  inactive: 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
}

function Flag({ tone, children }) {
  return (
    <span
      className={classNames(
        'inline-flex items-center border px-2 py-0.5 text-[10px] uppercase tracking-luxe',
        FLAG_TONES[tone],
      )}
    >
      {children}
    </span>
  )
}

function productFlags(product) {
  const flags = []
  if (product.isNewArrival) flags.push({ tone: 'new', label: 'New' })
  if (product.isBestSeller) flags.push({ tone: 'best', label: 'Best' })
  if (product.isActive === false) flags.push({ tone: 'inactive', label: 'Inactive' })
  else if (product.isActive === true) flags.push({ tone: 'active', label: 'Active' })
  return flags
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-4 py-5">
          <span className="h-12 w-10 shrink-0 animate-pulse bg-sand" />
          <div className="flex-1 space-y-2">
            <span className="block h-3 w-1/3 animate-pulse bg-sand" />
            <span className="block h-3 w-1/5 animate-pulse bg-sand/70" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Admin catalogue: searchable, paginated product list with delete handling. */
export default function Products() {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()

  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(q.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(timer)
  }, [q])

  const filters = { page, limit: LIMIT, q: debouncedQ }

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ['admin-products', filters],
    queryFn: async () => {
      const { data: res } = await api.get('/admin/products', {
        params: { page, limit: LIMIT, q: debouncedQ || undefined, includeInactive: true },
      })
      return {
        products: res.data || [],
        pagination: res.pagination || { page: 1, totalPages: 1, total: 0 },
      }
    },
    placeholderData: keepPreviousData,
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/products/${id}`),
    onSuccess: (response) => {
      if (response.data?.archived) {
        pushToast('This product is linked to past orders, so it was archived instead of deleted.', 'info')
      } else {
        pushToast('Product deleted.', 'success')
      }
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    },
    onError: (err) => pushToast(err.message, 'error'),
    onSettled: () => setPendingDelete(null),
  })

  const products = data?.products || []
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 }

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="mt-2 font-serif text-3xl text-brown sm:text-4xl">Products</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Create, edit and organise every piece in your store.
          </p>
        </div>
        <Button to="/admin/products/new" variant="gold">
          <Plus className="h-4 w-4" strokeWidth={1.6} /> New product
        </Button>
      </header>

      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search by name, code or category"
            aria-label="Search products"
            className="field-input pl-10"
          />
        </div>
        {pagination.total > 0 && (
          <span className="hidden text-[11px] uppercase tracking-luxe text-muted sm:block">
            {pagination.total} {pagination.total === 1 ? 'product' : 'products'}
          </span>
        )}
      </div>

      <div className={classNames('overflow-x-auto border border-line bg-ivory', isFetching && 'opacity-70 transition-opacity')}>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <EmptyState
            icon={TriangleAlert}
            title="Couldn’t load products"
            description={error?.message || 'Something went wrong. Please try again.'}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={ImageIcon}
            title="No products yet"
            description={
              debouncedQ
                ? 'No products match your search. Try a different term.'
                : 'Your catalogue is empty. Add your first piece to get started.'
            }
            action={debouncedQ ? undefined : { label: 'New product', to: '/admin/products/new' }}
          />
        ) : (
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase tracking-luxe text-muted">
                <Th>Product</Th>
                <Th>Code</Th>
                <Th>Category</Th>
                <Th>Price</Th>
                <Th>Stock</Th>
                <Th>Flags</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((product) => {
                const flags = productFlags(product)
                return (
                  <tr key={product.id} className="align-middle transition-colors hover:bg-sand/40">
                    <Td>
                      <div className="flex items-center gap-3">
                        <span className="h-12 w-10 shrink-0 overflow-hidden border border-line bg-sand">
                          {product.images?.[0]?.url ? (
                            <img
                              src={assetUrl(product.images[0].url)}
                              alt={product.images[0].alt || product.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-muted">
                              <ImageIcon className="h-4 w-4" strokeWidth={1.4} />
                            </span>
                          )}
                        </span>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${product.slug}`}
                            className="block truncate font-serif text-base text-brown transition-colors hover:text-gold-dark"
                          >
                            {product.name}
                          </Link>
                          <span className="text-xs text-muted">{titleCase(product.gender)}</span>
                        </div>
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-xs text-brown/70">{product.code}</Td>
                    <Td className="whitespace-nowrap text-brown/80">{product.category?.name || '—'}</Td>
                    <Td className="whitespace-nowrap font-serif text-base text-brown">
                      {formatPrice(product.price)}
                      {product.isOnSale && (
                        <span className="ml-2 text-xs text-muted line-through">
                          {formatPrice(product.compareAtPrice)}
                        </span>
                      )}
                    </Td>
                    <Td className="whitespace-nowrap">
                      <span className={classNames(product.totalStock > 0 ? 'text-brown/80' : 'text-[#9A4331]')}>
                        {product.totalStock}
                      </span>
                    </Td>
                    <Td>
                      {flags.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {flags.map((flag) => (
                            <Flag key={flag.label} tone={flag.tone}>
                              {flag.label}
                            </Flag>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          aria-label={`Edit ${product.name}`}
                          className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-gold-dark"
                        >
                          <Pencil className="h-4 w-4" strokeWidth={1.5} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-[#9A4331]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete product"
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
          Delete <span className="font-medium text-brown">{pendingDelete?.name}</span>? Products that
          appear on past orders are archived rather than removed so order history stays intact.
        </p>
      </Modal>
    </section>
  )
}
