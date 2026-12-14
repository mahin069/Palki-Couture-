import { Route, Routes } from 'react-router-dom'

import Layout from './components/layout/Layout'
import { RequireAdmin, RequireAuth } from './components/ui/RouteGuards'

// Storefront
import Home from './pages/Home'
import ShopAll from './pages/ShopAll'
import ProductDetail from './pages/ProductDetail'
import SearchResults from './pages/SearchResults'
import Wishlist from './pages/Wishlist'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import Login from './pages/Login'
import Register from './pages/Register'
import ResetPassword from './pages/ResetPassword'
import AccountDashboard from './pages/account/Dashboard'
import OrderTracking from './pages/OrderTracking'
import About from './pages/About'
import Contact from './pages/Contact'
import Faq from './pages/Faq'
import NotFound from './pages/NotFound'

// Admin
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/Dashboard'
import AdminProducts from './pages/admin/Products'
import AdminProductForm from './pages/admin/ProductForm'
import AdminCategories from './pages/admin/Categories'
import AdminCollections from './pages/admin/Collections'
import AdminOrders from './pages/admin/Orders'
import AdminOrderDetail from './pages/admin/OrderDetail'
import AdminCustomers from './pages/admin/Customers'
import AdminInventory from './pages/admin/Inventory'
import AdminCoupons from './pages/admin/Coupons'
import AdminBanners from './pages/admin/Banners'
import AdminContent from './pages/admin/ContentEditor'
import AdminMessages from './pages/admin/Messages'
import AdminReviews from './pages/admin/Reviews'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<ShopAll />} />
        <Route path="women" element={<ShopAll lockedGender="WOMEN" />} />
        <Route path="men" element={<ShopAll lockedGender="MEN" />} />
        <Route path="product/:slug" element={<ProductDetail />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order-confirmation/:orderNumber" element={<OrderConfirmation />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="track-order" element={<OrderTracking />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<Faq />} />
        <Route
          path="account"
          element={
            <RequireAuth>
              <AccountDashboard />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AdminProductForm />} />
        <Route path="products/:id/edit" element={<AdminProductForm />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="collections" element={<AdminCollections />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="reviews" element={<AdminReviews />} />
      </Route>
    </Routes>
  )
}
