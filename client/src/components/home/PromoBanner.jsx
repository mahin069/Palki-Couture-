import Button from '../ui/Button'
import { useContent } from '../../context/ContentContext'
import { PROMO_IMAGE } from '../../data/images'

/** Occasion-edit promo block driven by editable homepage content. */
export default function PromoBanner() {
  const { content } = useContent()
  const { promoEyebrow, promoTitle, promoText } = content.homepage

  return (
    <section className="relative isolate overflow-hidden border-y border-line">
      <img src={PROMO_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-beige/85" />
      <div className="container-shell relative py-20 text-center sm:py-28">
        <div className="mx-auto max-w-2xl">
          {promoEyebrow && <p className="eyebrow">{promoEyebrow}</p>}
          <h2 className="mt-4 font-serif text-3xl leading-tight text-brown sm:text-5xl">
            {promoTitle || 'Dressed for Every Celebration'}
          </h2>
          {promoText && <p className="mt-5 text-sm leading-relaxed text-brown/70">{promoText}</p>}
          <div className="mt-8 flex justify-center">
            <Button to="/shop?type=Occasion wear">Explore the Collection</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
