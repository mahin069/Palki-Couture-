import { Star } from 'lucide-react'
import { classNames } from '../../lib/format'

/** Five-star rating display with optional review count. */
export default function Stars({ value = 0, count, size = 'sm', className }) {
  const rounded = Math.round(Number(value) || 0)
  const dimensions = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  return (
    <div className={classNames('flex items-center gap-1.5', className)}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={classNames(
              dimensions,
              star <= rounded ? 'fill-gold text-gold' : 'text-line',
            )}
            strokeWidth={1.5}
          />
        ))}
      </div>
      {count != null && <span className="text-xs text-muted">({count})</span>}
    </div>
  )
}
