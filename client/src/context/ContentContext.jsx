import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../lib/api'

const ContentContext = createContext(null)

// Sensible fallbacks keep the shell rendering before the API responds. The
// authoritative values always come from the backend and are editable in the
// admin dashboard — nothing here is treated as real business information.
const FALLBACK = {
  brand: {
    name: 'PALKI COUTURE',
    tagline: 'Ready-To-Wear',
    aboutShort:
      'Refined pieces for a life beautifully lived. Modern ready-to-wear with a timeless point of view.',
  },
  announcement: '',
  contact: { email: '', phone: '', whatsapp: '', address: '', hours: '' },
  social: { instagram: '', facebook: '', tiktok: '', youtube: '' },
  commerce: {
    deliveryCharge: 0,
    freeDeliveryThreshold: 0,
    methods: { COD: true, BKASH: true, NAGAD: true, CARD: true },
  },
  homepage: { promoEyebrow: '', promoTitle: '', promoText: '' },
  about: { story: '', philosophy: '', mission: '', values: '', craft: '' },
  policies: { shipping: '', exchange: '', returns: '', payment: '', sizeGuide: '' },
  faq: [],
  newsletter: { title: 'Stay in the know', subtitle: '' },
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(FALLBACK)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    try {
      const { data } = await api.get('/content')
      setContent({
        ...FALLBACK,
        ...data.data,
        contact: { ...FALLBACK.contact, ...data.data?.contact },
        social: { ...FALLBACK.social, ...data.data?.social },
        commerce: {
          ...FALLBACK.commerce,
          ...data.data?.commerce,
          methods: { ...FALLBACK.commerce.methods, ...data.data?.commerce?.methods },
        },
      })
    } catch {
      setContent(FALLBACK)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const value = useMemo(() => ({ content, loading, refresh }), [content, loading])

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useContent must be used within a ContentProvider')
  return context
}
