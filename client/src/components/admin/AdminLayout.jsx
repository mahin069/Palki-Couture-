import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Boxes,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  ShoppingBag,
  Star,
  Store,
  Tags,
  TicketPercent,
  Users,
  X,
} from 'lucide-react'

import Logo from '../layout/Logo'
import { useAuth } from '../../context/AuthContext'
import { classNames } from '../../lib/format'

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/collections', label: 'Collections', icon: Layers },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { to: '/admin/content', label: 'Content', icon: FileText },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
]

/** Utilitarian admin shell: fixed sidebar drawer on mobile, sticky top bar, routed content. */
export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const current =
    [...NAV].reverse().find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ||
    { label: 'Admin' }

  const handleSignOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-cream">
      {open && (
        <div
          className="fixed inset-0 z-40 bg-brown-deep/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-ivory transition-transform duration-300 ease-luxe lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-5">
          <Link to="/admin" className="inline-flex" aria-label="PALKI COUTURE admin">
            <Logo size="sm" tagline />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="text-muted transition-colors hover:text-brown lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[10px] uppercase tracking-wider2 text-muted">Manage</p>
          <ul className="space-y-0.5">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    classNames(
                      'flex items-center gap-3 border-l-2 px-3 py-2.5 text-[12px] uppercase tracking-luxe transition-colors',
                      isActive
                        ? 'border-gold bg-gold-tint text-brown'
                        : 'border-transparent text-brown/70 hover:bg-sand hover:text-gold-dark',
                    )
                  }
                >
                  <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-line px-5 py-4">
          <p className="text-[10px] uppercase tracking-wider2 text-muted">Signed in</p>
          <p className="mt-1 truncate text-sm text-brown">{user?.name || 'Admin'}</p>
          <p className="truncate text-xs text-muted">{user?.email}</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-cream/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="text-brown transition-colors hover:text-gold-dark lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="eyebrow">Admin</p>
            <h1 className="truncate font-serif text-xl text-brown">{current.label}</h1>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-4">
            <span className="hidden text-right sm:block">
              <span className="block text-[10px] uppercase tracking-luxe text-muted">Signed in as</span>
              <span className="block max-w-[160px] truncate text-sm text-brown">{user?.name || 'Admin'}</span>
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-2 border border-line bg-ivory px-3 py-2 text-[11px] uppercase tracking-luxe text-brown transition-colors hover:border-gold hover:text-gold-dark"
            >
              <Store className="h-4 w-4" />
              <span className="hidden sm:inline">View store</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-3 py-2 text-[11px] uppercase tracking-luxe text-brown/70 transition-colors hover:text-gold-dark"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 bg-cream px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
