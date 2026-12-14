import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import api from '../../lib/api'
import { useContent } from '../../context/ContentContext'
import { useUI } from '../../context/UIContext'

/** Newsletter sign-up. Address is stored server-side as a subscriber. */
export default function Newsletter() {
  const { content } = useContent()
  const { pushToast } = useUI()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    try {
      const { data } = await api.post('/content/newsletter', { email: email.trim() })
      pushToast(data.message || 'You are on the list.', 'success')
      setEmail('')
    } catch (error) {
      pushToast(error.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="bg-beige/60 py-16 sm:py-20">
      <div className="container-shell">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">A note from Palki</p>
          <h2 className="mt-4 font-serif text-3xl text-brown sm:text-4xl">
            {content.newsletter.title || 'Stay in the know'}
          </h2>
          {content.newsletter.subtitle && (
            <p className="mt-4 text-sm leading-relaxed text-brown/70">{content.newsletter.subtitle}</p>
          )}

          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-md items-center border-b border-brown/30">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              className="w-full bg-transparent py-3 text-sm text-brown outline-none placeholder:text-muted/70"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 whitespace-nowrap px-3 py-3 text-[11px] uppercase tracking-luxe text-brown transition-colors hover:text-gold-dark disabled:opacity-50"
            >
              {submitting ? 'Sending' : 'Subscribe'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
