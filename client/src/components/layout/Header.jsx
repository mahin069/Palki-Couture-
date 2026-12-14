import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import Logo from './Logo'
import AnnouncementBar from './AnnouncementBar'
import { useUI } from '../../context/UIContext'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useCategories } from '../../hooks/useCatalog'
import { classNames } from '../../lib/format'

const PRIMARY_NAV = [
  { label: 'Shop All', to: '/shop' },
  { label: 'Women', to: '/women', gender: 'WOMEN' },
  { label: 'Men', to: '/men', gender: 'MEN' },
  { label: 'New Arrivals', to: '/shop?newArrival=true' },
  { label: 'Our Story', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export default function Header() {
  const { openSearch, openCart } = useUI()
  const { user } = useAuth()
  const { itemCount } = useCart()
  const { count: wishlistCount } = useWishlist()
  const { data: categories = [] } = useCategories()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState(null)

  const categoriesFor = (gender) => categories.filter((category) => category.gender === gender)

  const iconButton =
    'relative flex h-10 w-10 items-center justify-center text-brown transition-colors duration-300 hover:text-gold-dark'

  return (
    <header className="sticky top-0 z-[100] border-b border-line/80 bg-cream/95 backdrop-blur">
      <AnnouncementBar />

      <div className="container-shell">
        {/* Top row: search · logo · utilities */}
        <div className="grid h-[74px] grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center">
            <button type="button" onClick={openSearch} aria-label="Search" className={iconButton}>
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
          </div>

          <Link to="/" className="justify-self-center" aria-label="PALKI COUTURE home">
            <Logo size="md" tagline />
          </Link>

          <div className="flex items-center justify-end gap-0.5">
            <Link to="/wishlist" aria-label="Wishlist" className={classNames(iconButton, 'hidden sm:flex')}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && <Badge value={wishlistCount} />}
            </Link>
            <Link to={user ? '/account' : '/login'} aria-label="Account" className={iconButton}>
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </Link>
            <button type="button" onClick={openCart} aria-label="Shopping bag" className={iconButton}>
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {itemCount > 0 && <Badge value={itemCount} />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label="Menu"
              className={classNames(iconButton, 'lg:hidden')}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Primary navigation */}
        <nav className="hidden items-center justify-center gap-8 border-t border-line/60 py-4 lg:flex">
          {PRIMARY_NAV.map((item) => (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => setOpenMenu(item.gender || null)}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <NavLink
                to={item.to}
                className={({ isActive }) => classNames('nav-link', isActive && 'text-gold-dark')}
              >
                {item.label}
              </NavLink>

              {item.gender && openMenu === item.gender && categoriesFor(item.gender).length > 0 && (
                <div className="absolute left-1/2 top-full z-20 w-60 -translate-x-1/2 border border-line bg-cream py-3 shadow-card">
                  {categoriesFor(item.gender).map((category) => (
                    <Link
                      key={category.id}
                      to={`/shop?gender=${item.gender}&category=${category.slug}`}
                      className="flex items-center justify-between px-5 py-2 text-sm text-brown/80 transition-colors hover:bg-sand hover:text-gold-dark"
                    >
                      <span>{category.name}</span>
                      <span className="text-[11px] text-muted">{category.productCount}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-line bg-cream lg:hidden">
          <div className="container-shell flex flex-col py-2">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="border-b border-line/60 py-3.5 text-sm uppercase tracking-luxe text-brown"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/wishlist"
              onClick={() => setMobileOpen(false)}
              className="border-b border-line/60 py-3.5 text-sm uppercase tracking-luxe text-brown"
            >
              Wishlist
            </Link>
            <Link
              to="/track-order"
              onClick={() => setMobileOpen(false)}
              className="py-3.5 text-sm uppercase tracking-luxe text-brown"
            >
              Track Order
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

function Badge({ value }) {
  return (
    <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-medium leading-none text-brown-deep">
      {value}
    </span>
  )
}
