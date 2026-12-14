import { Link } from 'react-router-dom'
import { assetUrl } from '../../lib/api'
import { formatPrice, titleCase } from '../../lib/format'
import ColorSwatch from './ColorSwatch'
import WishlistButton from './WishlistButton'

/**
 * Catalog tile. Shows the second image on hover, a status flag, the wishlist
 * toggle and a compact palette of available colours.
 */
export default function ProductCard({ product }) {
  const primary = product.images?.[0]
  const secondary = product.images?.[1]

  return (
    <article className="group">
      <div className="relative overflow-hidden border border-line/60 bg-sand">
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            <img
              src={assetUrl(primary?.url)}
              alt={primary?.alt || product.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-luxe group-hover:scale-[1.04] group-hover:opacity-0"
            />
            {secondary && (
              <img
                src={assetUrl(secondary.url)}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-luxe group-hover:opacity-100"
              />
            )}
          </div>
        </Link>

        {product.isNewArrival ? (
          <span className="absolute left-4 top-4 bg-cream/90 px-2.5 py-1 text-[10px] uppercase tracking-luxe text-brown">
            New
          </span>
        ) : product.isOnSale ? (
          <span className="absolute left-4 top-4 bg-brown px-2.5 py-1 text-[10px] uppercase tracking-luxe text-cream">
            Sale
          </span>
        ) : null}

        <WishlistButton productId={product.id} className="absolute right-4 top-4" />

        {!product.inStock && (
          <span className="absolute bottom-4 left-4 bg-cream/90 px-2.5 py-1 text-[10px] uppercase tracking-luxe text-brown">
            Sold out
          </span>
        )}
      </div>

      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-serif text-lg leading-snug text-brown">
              <Link to={`/product/${product.slug}`} className="transition-colors hover:text-gold-dark">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 text-[11px] uppercase tracking-luxe text-muted">
              {titleCase(product.gender)}
              {product.category ? ` · ${product.category.name}` : ''}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm text-brown">{formatPrice(product.price)}</p>
            {product.isOnSale && product.compareAtPrice != null && (
              <p className="text-xs text-muted line-through">{formatPrice(product.compareAtPrice)}</p>
            )}
          </div>
        </div>

        {product.colors?.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {product.colors.slice(0, 5).map((color) => (
              <ColorSwatch key={color.value} color={color.value} hex={color.hex} size="sm" />
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
