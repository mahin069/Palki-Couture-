import axios from 'axios'

// In development the Vite dev server proxies /api to the Express API, which
// keeps the HTTP-only session cookie first-party. In production set
// VITE_API_URL to the deployed API origin.
export const API_ORIGIN = import.meta.env.VITE_API_URL || ''

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

/**
 * Normalises every failure into a plain Error carrying a human-readable
 * message, the HTTP status and any field-level validation details.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data
    const normalised = new Error(
      data?.message || error.message || 'Something went wrong. Please try again.',
    )
    normalised.status = error.response?.status
    normalised.details = data?.details
    normalised.cancelled = axios.isCancel(error)
    return Promise.reject(normalised)
  },
)

/** Resolves a stored asset path (e.g. /uploads/x.jpg) to an absolute URL. */
export const assetUrl = (url) => {
  if (!url) return ''
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`
}

export default api
