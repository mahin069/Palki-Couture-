import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, Boxes, Search, Save } from 'lucide-react'

import api from '../../lib/api'
import { classNames, formatDate, titleCase } from '../../lib/format'
import EmptyState from '../../components/ui/EmptyState'
import Spinner from '../../components/ui/Spinner'
import { Checkbox, Input } from '../../components/ui/Field'
import { useUI } from '../../context/UIContext'

/** Delays a rapidly changing value, used to throttle the search input. */
function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** A single editable inventory row with its own save mutation. */
function InventoryRow({ item }) {
  const queryClient = useQueryClient()
  const { pushToast } = useUI()
  const [quantity, setQuantity] = useState(item.quantity)
  const [threshold, setThreshold] = useState(item.lowStockThreshold)

  useEffect(() => {
    setQuantity(item.quantity)
    setThreshold(item.lowStockThreshold)
  }, [item.variantId, item.quantity, item.lowStockThreshold])

  const mutation = useMutation({
    mutationFn: () =>
      api
        .patch(`/admin/inventory/${item.variantId}`, {
          quantity: Number(quantity),
          lowStockThreshold: Number(threshold),
        })
        .then((response) => response.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] })
      pushToast('Inventory updated.', 'success')
    },
    onError: (error) => pushToast(error.message, 'error'),
  })

  const dirty =
    Number(quantity) !== item.quantity || Number(threshold) !== item.lowStockThreshold

  return (
    <tr
      className={classNames(
        'border-b border-line/70 transition-colors',
        item.isLowStock ? 'bg-[#B4553F]/[0.06]' : 'hover:bg-sand/50',
        mutation.isPending && 'opacity-60',
      )}
    >
      <td className="px-5 py-3">
        <p className="text-brown">{item.productName}</p>
        <p className="text-xs text-muted">{item.productCode}</p>
      </td>
      <td className="px-5 py-3 text-xs text-muted">{item.sku}</td>
      <td className="px-5 py-3 text-brown/80">{titleCase(item.color)}</td>
      <td className="px-5 py-3 text-brown/80">{item.size}</td>
      <td className="px-5 py-3">
        <Input
          type="number"
          min="0"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          aria-label={`Quantity for ${item.sku}`}
          className="w-24 px-2 py-1.5"
        />
      </td>
      <td className="px-5 py-3">
        <Input
          type="number"
          min="0"
          value={threshold}
          onChange={(event) => setThreshold(event.target.value)}
          aria-label={`Low stock threshold for ${item.sku}`}
          className="w-24 px-2 py-1.5"
        />
      </td>
      <td className="px-5 py-3">
        {item.isLowStock ? (
          <span className="inline-flex border border-[#B4553F]/30 bg-[#B4553F]/10 px-2.5 py-1 text-[10px] uppercase tracking-luxe text-[#9A4331]">
            Low stock
          </span>
        ) : (
          <span className="inline-flex border border-[#8FA98B]/40 bg-[#8FA98B]/10 px-2.5 py-1 text-[10px] uppercase tracking-luxe text-[#4F6B4A]">
            In stock
          </span>
        )}
      </td>
      <td className="px-5 py-3 text-xs text-muted">{formatDate(item.updatedAt)}</td>
      <td className="px-5 py-3 text-right">
        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={!dirty || mutation.isPending}
          className="inline-flex items-center gap-1.5 border border-line bg-ivory px-3 py-1.5 text-[11px] uppercase tracking-luxe text-brown transition-colors hover:border-gold hover:text-gold-dark disabled:cursor-not-allowed disabled:opacity-40"
        >
          {mutation.isPending ? <Spinner className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
      </td>
    </tr>
  )
}

/** Inventory overview with search, low-stock filter and inline quantity editing. */
export default function Inventory() {
  const [search, setSearch] = useState('')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const debouncedSearch = useDebounced(search)

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-inventory', { q: debouncedSearch, lowStock: lowStockOnly }],
    queryFn: async () => {
      const { data: payload } = await api.get('/admin/inventory', {
        params: {
          q: debouncedSearch || undefined,
          lowStock: lowStockOnly ? 'true' : undefined,
        },
      })
      return payload.data || []
    },
  })

  const items = data || []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-brown">Inventory</h2>
          <p className="mt-1 text-sm text-muted">Adjust stock quantities and low-stock thresholds by variant.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product or SKU"
              aria-label="Search inventory"
              className="pl-9 sm:w-72"
            />
          </div>
          <Checkbox
            label="Low stock only"
            checked={lowStockOnly}
            onChange={(event) => setLowStockOnly(event.target.checked)}
          />
        </div>
      </div>

      <div className="card-hairline bg-ivory">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-12 animate-pulse bg-sand" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Couldn't load inventory"
            description={error?.message || 'Please try again.'}
            action={{ label: 'Retry', onClick: () => refetch() }}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title="No variants found"
            description="Try a different search or turn off the low-stock filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className={`w-full min-w-[960px] text-sm ${isFetching ? 'opacity-60' : ''}`}>
              <thead>
                <tr className="border-b border-line text-left text-[10px] uppercase tracking-luxe text-muted">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Variant SKU</th>
                  <th className="px-5 py-3 font-medium">Colour</th>
                  <th className="px-5 py-3 font-medium">Size</th>
                  <th className="px-5 py-3 font-medium">Quantity</th>
                  <th className="px-5 py-3 font-medium">Threshold</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Updated</th>
                  <th className="px-5 py-3 text-right font-medium">Save</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <InventoryRow key={item.variantId} item={item} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
