import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from './AuthContext'
import { useUI } from './UIContext'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const { pushToast } = useUI()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([])
      return
    }
    setLoading(true)
    try {
      const { data } = await api.get('/wishlist')
      setItems(data.data?.items || [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    refresh()
  }, [refresh])

  const productIds = useMemo(() => new Set(items.map((item) => item.product?.id)), [items])

  const toggle = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        pushToast('Please sign in to save pieces to your wishlist', 'info')
        navigate('/login', { state: { from: '/wishlist' } })
        return
      }
      const exists = productIds.has(productId)
      try {
        if (exists) {
          await api.delete(`/wishlist/${productId}`)
          setItems((current) => current.filter((item) => item.product?.id !== productId))
          pushToast('Removed from your wishlist', 'info')
        } else {
          await api.post('/wishlist', { productId })
          pushToast('Saved to your wishlist', 'success')
          refresh()
        }
      } catch (error) {
        pushToast(error.message, 'error')
      }
    },
    [isAuthenticated, productIds, pushToast, navigate, refresh],
  )

  const value = useMemo(
    () => ({
      items,
      loading,
      count: items.length,
      has: (productId) => productIds.has(productId),
      toggle,
      refresh,
    }),
    [items, loading, productIds, toggle, refresh],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider')
  return context
}
