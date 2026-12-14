import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'

const UIContext = createContext(null)

let toastId = 0

export function UIProvider({ children }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (message, variant = 'info') => {
      const id = ++toastId
      setToasts((current) => [...current, { id, message, variant }])
      setTimeout(() => dismissToast(id), 4200)
    },
    [dismissToast],
  )

  const value = useMemo(
    () => ({
      searchOpen,
      openSearch: () => setSearchOpen(true),
      closeSearch: () => setSearchOpen(false),
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      pushToast,
      dismissToast,
    }),
    [searchOpen, cartOpen, pushToast, dismissToast],
  )

  return (
    <UIContext.Provider value={value}>
      {children}
      <Toaster toasts={toasts} onDismiss={dismissToast} />
    </UIContext.Provider>
  )
}

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

function Toaster({ toasts, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[120] flex w-[min(92vw,360px)] flex-col gap-3">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.variant] || Info
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex animate-fade-up items-start gap-3 border border-line bg-ivory px-4 py-3.5 shadow-card"
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                toast.variant === 'error' ? 'text-[#B4553F]' : 'text-gold-dark'
              }`}
            />
            <p className="flex-1 text-sm leading-relaxed text-brown">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-muted transition-colors hover:text-brown"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export function useUI() {
  const context = useContext(UIContext)
  if (!context) throw new Error('useUI must be used within a UIProvider')
  return context
}
