import { Select, Checkbox } from '../ui/Field'
import { useFacets } from '../../hooks/useCatalog'
import { formatPrice, classNames } from '../../lib/format'

// The Type radio list maps directly onto the raw `type` tag query value.
// "All" is represented by an empty value so it clears the filter.
const TYPE_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'Traditional', value: 'Traditional' },
  { label: 'Occasion wear', value: 'Occasion wear' },
  { label: 'Contemporary', value: 'Contemporary' },
  { label: 'Ready to wear', value: 'Ready to wear' },
  { label: 'Everyday classics', value: 'Everyday classics' },
]

/** A titled filter block separated by a hairline rule. */
function Section({ title, children }) {
  return (
    <div className="border-b border-line/70 py-6 first:pt-0 last:border-b-0 last:pb-0">
      <h3 className="eyebrow mb-4">{title}</h3>
      {children}
    </div>
  )
}

const asValue = (entry) => (typeof entry === 'string' ? entry : entry?.value)

/**
 * Left-hand catalog filter sidebar. Controlled: it receives the active
 * `filters` object and emits partial updates through `onChange`.
 */
export default function ProductFilters({ filters = {}, onChange, onClear }) {
  const { data: facets, isLoading } = useFacets()

  const sizes = (facets?.sizes || []).map(asValue).filter(Boolean)
  const colors = (facets?.colors || []).map((color) =>
    typeof color === 'string' ? { value: color, hex: '' } : color,
  )
  const maxPrice = Number(facets?.maxPrice) || 0

  const activeType = filters.type || ''
  const priceValue = filters.maxPrice ? Number(filters.maxPrice) : maxPrice
  const inStockChecked = filters.inStock === true || filters.inStock === 'true'

  return (
    <div className="text-brown">
      <div className="flex items-center justify-between">
        <h2 className="eyebrow">Refine</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-[11px] uppercase tracking-luxe text-gold-dark underline-offset-4 transition-colors hover:text-brown hover:underline"
        >
          Clear filters
        </button>
      </div>

      <div className="mt-5">
        <Section title="Refine by Type">
          <div role="radiogroup" aria-label="Refine by type" className="flex flex-col gap-2.5">
            {TYPE_OPTIONS.map((option) => {
              const checked = activeType === option.value
              return (
                <label
                  key={option.label}
                  className="flex cursor-pointer items-center gap-3 text-sm text-brown/80 transition-colors hover:text-brown"
                >
                  <input
                    type="radio"
                    name="product-type"
                    value={option.value}
                    checked={checked}
                    onChange={() => onChange({ type: option.value })}
                    className="h-4 w-4 accent-[#B99A5B]"
                  />
                  <span className={classNames(checked && 'text-brown')}>{option.label}</span>
                </label>
              )
            })}
          </div>
        </Section>

        <Section title="Size">
          <Select
            aria-label="Size"
            value={filters.size || ''}
            disabled={isLoading}
            onChange={(event) => onChange({ size: event.target.value })}
          >
            <option value="">All sizes</option>
            {sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </Section>

        <Section title="Colour">
          <Select
            aria-label="Colour"
            value={filters.color || ''}
            disabled={isLoading}
            onChange={(event) => onChange({ color: event.target.value })}
          >
            <option value="">All colours</option>
            {colors.map((color) => (
              <option key={color.value} value={color.value}>
                {color.value}
              </option>
            ))}
          </Select>
        </Section>

        <Section title="Maximum price">
          <input
            type="range"
            min={0}
            max={maxPrice || 0}
            step={100}
            value={Math.min(priceValue, maxPrice)}
            disabled={isLoading || !maxPrice}
            aria-label="Maximum price"
            onChange={(event) => onChange({ maxPrice: event.target.value })}
            className="w-full accent-[#B99A5B]"
          />
          <div className="mt-3 flex items-center justify-between text-xs text-muted">
            <span>{formatPrice(0)}</span>
            <span className="text-brown">{formatPrice(priceValue)}</span>
          </div>
        </Section>

        <Section title="Availability">
          <Checkbox
            label="Available only"
            checked={inStockChecked}
            onChange={(event) => onChange({ inStock: event.target.checked ? 'true' : '' })}
          />
        </Section>
      </div>
    </div>
  )
}
