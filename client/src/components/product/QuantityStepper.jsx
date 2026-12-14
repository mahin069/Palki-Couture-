import { Minus, Plus } from 'lucide-react'
import { classNames } from '../../lib/format'

/** Compact quantity control for cart lines and the product page. */
export default function QuantityStepper({ value, onChange, min = 1, max = 20, size = 'md', className }) {
  const height = size === 'sm' ? 'h-8' : 'h-11'
  const clamp = (next) => Math.max(min, Math.min(max, next))

  return (
    <div className={classNames('inline-flex items-center border border-line bg-ivory', height, className)}>
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="flex h-full w-9 items-center justify-center text-brown transition-colors hover:text-gold-dark disabled:opacity-40"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="flex min-w-9 items-center justify-center text-sm tabular-nums text-brown">{value}</span>
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="flex h-full w-9 items-center justify-center text-brown transition-colors hover:text-gold-dark disabled:opacity-40"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
