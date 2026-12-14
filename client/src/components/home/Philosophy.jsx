import { useContent } from '../../context/ContentContext'

/** Brand philosophy statement — content is editable from the dashboard. */
export default function Philosophy() {
  const { content } = useContent()
  const { philosophy } = content.about
  if (!philosophy) return null

  return (
    <section className="bg-sand/60 py-20 sm:py-24">
      <div className="container-shell">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex items-center justify-center gap-3 text-gold">
            <span className="h-px w-10 bg-gold/50" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-10 bg-gold/50" />
          </div>
          <p className="eyebrow">Our Philosophy</p>
          <h2 className="mt-4 font-serif text-3xl text-brown sm:text-4xl">The Palki Perspective</h2>
          <p className="mt-6 text-base leading-relaxed text-brown/70">{philosophy}</p>
        </div>
      </div>
    </section>
  )
}
