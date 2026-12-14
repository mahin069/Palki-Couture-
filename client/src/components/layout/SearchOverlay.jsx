import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useUI } from '../../context/UIContext'

const SUGGESTIONS = ['Embroidered', 'Kurta', 'Occasion wear', 'Co-ord', 'New arrivals']

/** Full-width search panel opened from the header. */
export default function SearchOverlay() {
  const { searchOpen, closeSearch } = useUI()
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (searchOpen) {
      setTerm('')
      setTimeout(() => inputRef.current?.focus(), 60)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [searchOpen])

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && closeSearch()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeSearch])

  if (!searchOpen) return null

  const submit = (event) => {
    event.preventDefault()
    const query = term.trim()
    closeSearch()
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/shop')
  }

  return (
    <div className="fixed inset-0 z-[115]">
      <div className="absolute inset-0 bg-brown-deep/40 backdrop-blur-sm" onClick={closeSearch} aria-hidden="true" />
      <div className="relative border-b border-line bg-cream shadow-card animate-fade-up">
        <div className="container-shell py-10">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Search the store</p>
            <button type="button" onClick={closeSearch} aria-label="Close search" className="text-muted hover:text-brown">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={submit} className="mt-6 flex items-center gap-4 border-b border-line pb-4">
            <Search className="h-5 w-5 text-gold-dark" strokeWidth={1.5} />
            <input
              ref={inputRef}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="What are you looking for?"
              className="w-full bg-transparent font-serif text-2xl text-brown outline-none placeholder:text-muted/60 sm:text-3xl"
            />
            <button type="submit" className="text-[11px] uppercase tracking-luxe text-brown hover:text-gold-dark">
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-[11px] uppercase tracking-luxe text-muted">Popular</span>
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  closeSearch()
                  navigate(`/search?q=${encodeURIComponent(suggestion)}`)
                }}
                className="border border-line px-3 py-1.5 text-xs text-brown/80 transition-colors hover:border-gold hover:text-gold-dark"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
