import { useEffect } from 'react'
import { X } from 'lucide-react'

/** Accessible overlay panel used for forms and confirmation dialogs. */
export default function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const width = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' }[size] || 'max-w-2xl'

  return (
    <div className="fixed inset-0 z-[130] flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div className="fixed inset-0 bg-brown-deep/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className={`relative z-10 my-6 w-full ${width} animate-scale-in border border-line bg-cream shadow-card`}>
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="font-serif text-xl text-brown">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-brown">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="px-6 py-5">{children}</div>
        {footer && <footer className="flex justify-end gap-3 border-t border-line px-6 py-4">{footer}</footer>}
      </div>
    </div>
  )
}
