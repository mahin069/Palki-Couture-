import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import api from '../lib/api'
import { useAuth } from './AuthContext'
import { useUI } from './UIContext'

const CartContext = createContext(null)

const EMPTY_CART = { id: null, items: [], itemCount: 0, subtotal: 0 }

export function CartProvider({ children }) {
  const { user } = useAuth()
  const { openCart, pushToast } = useUI()
  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const initialised = useRef(false)

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/cart')
      setCart(data.data || EMPTY_CART)
    } catch {
      setCart(EMPTY_CART)
    } finally {
      setLoading(false)
    }
  }, [])

  // Refetch whenever the signed-in identity changes so an anonymous bag is
  // replaced by the customer's own bag after sign-in.
  useEffect(() => {
    initialised.current = false
    refresh()
  }, [user?.id, refresh])

  const mutate = useCallback(
    async (request, { open = false, successMessage } = {}) => {
      setPending(true)
      try {
        const { data } = await request()
        setCart(data.data || EMPTY_CART)
        if (successMessage) pushToast(successMessage, 'success')
        if (open) openCart()
        return data.data
      } catch (error) {
        pushToast(error.message, 'error')
        throw error
      } finally {
        setPending(false)
      }
    },
    [openCart, pushToast],
  )

  const addItem = useCallback(
    (variantId, quantity = 1) =>
      mutate(() => api.post('/cart/items', { variantId, quantity }), {
        open: true,
        successMessage: 'Added to your bag',
      }),
    [mutate],
  )

  const updateItem = useCallback(
    (itemId, quantity) => mutate(() => api.patch(`/cart/items/${itemId}`, { quantity })),
    [mutate],
  )

  const removeItem = useCallback(
    (itemId) =>
      mutate(() => api.delete(`/cart/items/${itemId}`), { successMessage: 'Removed from your bag' }),
    [mutate],
  )

  const clearCart = useCallback(
    () => mutate(() => api.delete('/cart')),
    [mutate],
  )

  const previewCoupon = useCallback(async (code) => {
    const { data } = await api.post('/cart/coupon', { code })
    return data.data
  }, [])

  const value = useMemo(
    () => ({
      cart,
      items: cart.items || [],
      itemCount: cart.itemCount || 0,
      subtotal: cart.subtotal || 0,
      loading,
      pending,
      refresh,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      previewCoupon,
    }),
    [cart, loading, pending, refresh, addItem, updateItem, removeItem, clearCart, previewCoupon],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider')
  return context
}
