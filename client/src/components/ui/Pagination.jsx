import { ChevronLeft, ChevronRight } from 'lucide-react'
import { classNames } from '../../lib/format'

/** Numbered pagination control used by catalog and admin tables. */
export default function Pagination({ page, totalPages, onChange, className }) {
  if (!totalPages || totalPages <= 1) return null

  const pages = []
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  for (let index = start; index <= end; index += 1) pages.push(index)

  const cell = 'flex h-9 min-w-9 items-center justify-center border text-[11px] uppercase tracking-luxe transition-colors'

  return (
    <nav className={classNames('flex items-center justify-center gap-2', className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={classNames(cell, 'border-line bg-ivory text-brown hover:border-gold disabled:opacity-40')}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={classNames(
            cell,
            value === page
              ? 'border-brown bg-brown text-cream'
              : 'border-line bg-ivory text-brown hover:border-gold',
          )}
        >
          {value}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={classNames(cell, 'border-line bg-ivory text-brown hover:border-gold disabled:opacity-40')}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}
