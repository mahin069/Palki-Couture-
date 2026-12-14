import { ArrowRight, Leaf, PenLine, Scissors } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import Button from '../components/ui/Button'
import { useContent } from '../context/ContentContext'
import { classNames } from '../lib/format'

// Editorial imagery generated from descriptive prompts so the page reads as a
// real boutique without a placeholder image service.
const img = (prompt, size = 'portrait_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt,
  )}&image_size=${size}`

const ATELIER_IMAGE = img(
  'editorial photograph of a serene luxury fashion atelier, draped champagne silk across a dress form, warm daylight, beige and cream palette',
)
const FABRIC_IMAGE = img(
  'close-up editorial photograph of fine champagne and gold thread embroidery on ivory fabric, luxury textile detail, soft directional light',
)
const MODEL_IMAGE = img(
  'editorial fashion photograph of a model wearing an elegant beige champagne couture outfit, minimal warm studio, soft natural light',
)
const CRAFT_IMAGE = img(
  'editorial photograph of artisan hands hand-embroidering delicate gold thread onto ivory cloth, warm light, luxury craftsmanship',
)

// Brand pillars — a design band, not business information.
const PILLARS = [
  {
    icon: Scissors,
    title: 'Craftsmanship',
    text: 'Every piece is finished by hand, with the kind of detail only time and patience can produce.',
  },
  {
    icon: PenLine,
    title: 'Considered design',
    text: 'Silhouettes are drawn to outlast a season — quiet, wearable and endlessly re-styled.',
  },
  {
    icon: Leaf,
    title: 'Honest fabrics',
    text: 'We choose natural, breathable cloth and let its texture speak for itself.',
  },
]

/** A single alternating text / image editorial row. */
function EditorialRow({ eyebrow, title, body, image, imageAlt, reverse }) {
  if (!body) return null
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <figure className={classNames('overflow-hidden border border-line/70', reverse && 'lg:order-2')}>
        <img src={image} alt={imageAlt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
      </figure>
      <div className={classNames(reverse && 'lg:order-1')}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        {title && (
          <h2 className="mt-4 font-serif text-3xl leading-tight text-brown sm:text-4xl">{title}</h2>
        )}
        <span className="mt-6 block h-px w-16 bg-gold/50" />
        <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-brown/70">{body}</p>
      </div>
    </div>
  )
}

export default function About() {
  const { content } = useContent()
  const about = content.about || {}

  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="Palki Couture"
        description={content.brand.aboutShort}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Our Story' }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell space-y-20 sm:space-y-28">
          <EditorialRow
            eyebrow="Our story"
            title="A house built on cloth and care"
            body={about.story}
            image={ATELIER_IMAGE}
            imageAlt="The Palki Couture atelier"
          />
          <EditorialRow
            eyebrow="Philosophy"
            title="The Palki perspective"
            body={about.philosophy}
            image={FABRIC_IMAGE}
            imageAlt="Embroidered fabric detail"
            reverse
          />
          <EditorialRow
            eyebrow="Mission"
            title="What we set out to do"
            body={about.mission}
            image={MODEL_IMAGE}
            imageAlt="Model in a champagne couture outfit"
          />
        </div>
      </section>

      {about.values && (
        <section className="border-y border-line/70 bg-sand/60 py-16 sm:py-24">
          <div className="container-shell">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 flex items-center justify-center gap-3 text-gold">
                <span className="h-px w-10 bg-gold/50" />
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                <span className="h-px w-10 bg-gold/50" />
              </div>
              <p className="eyebrow">Our values</p>
              <h2 className="mt-4 font-serif text-3xl text-brown sm:text-4xl">What we hold close</h2>
              <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-brown/70">
                {about.values}
              </p>
            </div>
          </div>
        </section>
      )}

      {about.craft && (
        <section className="py-16 sm:py-24">
          <div className="container-shell">
            <EditorialRow
              eyebrow="The craft"
              title="Made with patience"
              body={about.craft}
              image={CRAFT_IMAGE}
              imageAlt="Hand embroidery in the atelier"
              reverse
            />
          </div>
        </section>
      )}

      <section className="border-y border-line/70 bg-ivory/70 py-16 sm:py-20">
        <div className="container-shell">
          <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            {PILLARS.map(({ icon: Icon, title, text }, index) => (
              <div
                key={title}
                className={classNames(
                  'text-center sm:text-left',
                  index > 0 && 'sm:border-l sm:border-line/70 sm:pl-8',
                )}
              >
                <Icon className="mx-auto h-6 w-6 text-gold-dark sm:mx-0" strokeWidth={1.5} />
                <h3 className="mt-5 font-serif text-xl text-brown">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container-shell">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Discover the collection</p>
            <h2 className="mt-4 font-serif text-3xl text-brown sm:text-4xl">Pieces made to be lived in</h2>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button to="/shop" variant="gold">
                Shop the collection
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/contact" variant="outline">
                Talk to client services
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
