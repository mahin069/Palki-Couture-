import { Heart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../context/WishlistContext'
import PageHeader from '../components/layout/PageHeader'
import ProductGrid, { ProductGridSkeleton } from '../components/product/ProductGrid'
import EmptyState from '../components/ui/EmptyState'
import Spinner from '../components/ui/Spinner'

/** Saved pieces for signed-in customers. */
export default function Wishlist() {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { items, loading, count } = useWishlist()

  if (authLoading) {
    return (
      <div className="container-shell flex min-h-[50vh] items-center justify-center py-20">
        <Spinner className="h-6 w-6" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container-shell py-16 sm:py-20">
        <EmptyState
          icon={Heart}
          title="Sign in to view your wishlist"
          description="Save the pieces you love and find them here whenever you return."
          action={{ label: 'Sign in', to: '/login' }}
        />
      </div>
    )
  }

  const products = items.map((item) => item.product).filter(Boolean)

  return (
    <>
      <PageHeader
        eyebrow="Saved"
        title="Your Wishlist"
        description="Pieces you have set aside — ready when you are."
      />
      <div className="container-shell py-12 sm:py-16">
        {loading ? (
          <ProductGridSkeleton columns={4} count={8} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart on any piece to keep it here for later."
            action={{ label: 'Explore the collection', to: '/shop' }}
          />
        ) : (
          <>
            <p className="mb-8 text-[11px] uppercase tracking-luxe text-muted">
              {count} {count === 1 ? 'piece' : 'pieces'} saved
            </p>
            <ProductGrid products={products} columns={4} />
          </>
        )}
      </div>
    </>
  )
}
