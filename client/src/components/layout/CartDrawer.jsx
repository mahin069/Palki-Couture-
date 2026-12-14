import { Link } from 'react-router-dom'
import { ShoppingBag, X } from 'lucide-react'
import { assetUrl } from '../../lib/api'
import { formatPrice } from '../../lib/format'
import { useCart } from '../../context/CartContext'
import { useUI } from '../../context/UIContext'
import QuantityStepper from '../product/QuantityStepper'
import Button from '../ui/Button'

/** Slide-in bag preview available from every page. */
export default function CartDrawer() {
  const { cartOpen, closeCart } = useUI()
  const { items, subtotal, itemCount, updateItem, removeItem, pending } = useCart()

  if (!cartOpen) return null

  return (
    <div className="fixed inset-0 z-[110] flex justify-end">
      <div className="absolute inset-0 bg-brown-deep/40 backdrop-blur-sm" onClick={closeCart} aria-hidden="true" />
      <aside className="relative flex h-full w-[min(92vw,420px)] flex-col border-l border-line bg-cream shadow-card animate-slide-in-right">
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="flex items-center gap-2 font-serif text-xl text-brown">
            Your Bag
            <span className="text-sm text-muted">({itemCount})</span>
          </h2>
          <button type="button" onClick={closeCart} aria-label="Close bag" className="text-muted hover:text-brown">
            <X className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <ShoppingBag className="h-8 w-8 text-gold-dark" strokeWidth={1.3} />
            <p className="text-sm text-muted">Your bag is currently empty.</p>
            <Button to="/shop" onClick={closeCart}>
              Explore the collection
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <ul className="flex flex-col gap-5">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-4">
                    <Link to={`/product/${item.slug}`} onClick={closeCart} className="h-28 w-20 shrink-0 overflow-hidden border border-line/60 bg-sand">
                      <img src={assetUrl(item.image)} alt={item.name} className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="font-serif text-base leading-snug text-brown hover:text-gold-dark"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-muted hover:text-[#B4553F]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] uppercase tracking-luxe text-muted">
                        {item.size} · {item.color}
                      </p>
                      {!item.available && (
                        <p className="mt-1 text-[11px] text-[#B4553F]">
                          Only {item.stock} in stock — please adjust
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <QuantityStepper
                          size="sm"
                          value={item.quantity}
                          max={Math.max(item.maxQuantity, 1)}
                          onChange={(quantity) => updateItem(item.id, quantity)}
                          className={pending ? 'pointer-events-none opacity-60' : ''}
                        />
                        <span className="text-sm text-brown">{formatPrice(item.lineTotal)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <footer className="border-t border-line px-6 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="uppercase tracking-luxe text-muted">Subtotal</span>
                <span className="font-serif text-xl text-brown">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-2 text-xs text-muted">Delivery and discounts are calculated at checkout.</p>
              <div className="mt-5 flex flex-col gap-3">
                <Button to="/checkout" onClick={closeCart} className="w-full">
                  Proceed to Checkout
                </Button>
                <Button to="/cart" variant="outline" onClick={closeCart} className="w-full">
                  View Bag
                </Button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
