import { Heart } from 'lucide-react'
import { classNames } from '../../lib/format'
import { useWishlist } from '../../context/WishlistContext'

/** Heart toggle that saves a product to the signed-in customer's wishlist. */
export default function WishlistButton({ productId, className, size = 'md' }) {
  const { has, toggle } = useWishlist()
  const active = has(productId)
  const dimension = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggle(productId)
      }}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={active}
      className={classNames(
        'flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition-all duration-300',
        active
          ? 'border-gold bg-cream/95 text-gold-dark'
          : 'border-line/70 bg-cream/85 text-brown/70 hover:border-gold hover:text-gold-dark',
        className,
      )}
    >
      <Heart className={classNames(dimension, active && 'fill-current')} strokeWidth={1.5} />
    </button>
  )
}
