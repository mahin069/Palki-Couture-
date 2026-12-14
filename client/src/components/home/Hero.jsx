import Button from '../ui/Button'
import { assetUrl } from '../../lib/api'
import { HERO_IMAGE } from '../../data/images'
import { useBanners } from '../../hooks/useCatalog'

/** Full-bleed split hero driven by a HOME_HERO banner when configured. */
export default function Hero() {
  const { data: banners = [] } = useBanners({ placement: 'HOME_HERO' })
  const banner = banners[0]
  const image = banner?.image ? assetUrl(banner.image) : HERO_IMAGE

  return (
    <section className="border-b border-line/70 bg-sand/60">
      <div className="grid items-stretch lg:grid-cols-2">
        <div className="flex items-center px-5 py-16 sm:px-8 lg:py-24 lg:pl-12 lg:pr-10">
          <div className="mx-auto max-w-lg animate-fade-up lg:mr-0">
            <p className="eyebrow">{banner?.subtitle || 'The New Season'}</p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.05] text-brown sm:text-5xl lg:text-6xl">
              {banner?.title || 'Elegance in Every Thread'}
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
              Discover timeless pieces for every occasion — considered silhouettes, honest fabrics and a
              palette made to be lived in.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/women">Shop Women</Button>
              <Button to="/men" variant="outline">
                Shop Men
              </Button>
            </div>
          </div>
        </div>
        <div className="relative min-h-[400px] lg:min-h-[580px]">
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
    </section>
  )
}
