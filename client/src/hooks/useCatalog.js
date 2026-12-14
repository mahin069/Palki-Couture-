import { keepPreviousData, useQuery } from '@tanstack/react-query'
import api from '../lib/api'

const fetchProducts = async (params) => {
  const { data } = await api.get('/products', { params })
  return { products: data.data || [], pagination: data.pagination || { page: 1, totalPages: 1, total: 0 } }
}

export function useProducts(params = {}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => fetchProducts(params),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(identifier) {
  return useQuery({
    queryKey: ['product', identifier],
    queryFn: async () => {
      const { data } = await api.get(`/products/${identifier}`)
      return { product: data.data, related: data.related || [] }
    },
    enabled: Boolean(identifier),
  })
}

export function useFacets() {
  return useQuery({
    queryKey: ['product-facets'],
    queryFn: async () => {
      const { data } = await api.get('/products/facets')
      return data.data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCategories(params = {}) {
  return useQuery({
    queryKey: ['categories', params],
    queryFn: async () => {
      const { data } = await api.get('/categories', { params })
      return data.data || []
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCollections(params = {}) {
  return useQuery({
    queryKey: ['collections', params],
    queryFn: async () => {
      const { data } = await api.get('/collections', { params })
      return data.data || []
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useBanners(params = {}) {
  return useQuery({
    queryKey: ['banners', params],
    queryFn: async () => {
      const { data } = await api.get('/banners', { params })
      return data.data || []
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useMyOrders(enabled = true) {
  return useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => {
      const { data } = await api.get('/orders/mine')
      return data.data || []
    },
    enabled,
  })
}

export function useAddresses(enabled = true) {
  return useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const { data } = await api.get('/addresses')
      return data.data || []
    },
    enabled,
  })
}
