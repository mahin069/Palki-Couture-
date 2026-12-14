import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import { CATEGORY_TILES } from '../../data/images'

/** "Shop by Category" tiles with an editorial hover treatment. */
export default function CategoryGrid() {
  return (
    <section className="container-shell py-16 sm:py-20">
      <SectionHeading eyebrow="Discover your edit" title="Shop by Category" align="center" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORY_TILES.map((tile) => (
          <Link key={tile.label} to={tile.to} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden border border-line/60 bg-sand">
              <img
                src={tile.image}
                alt={tile.label}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brown-deep/45 via-transparent to-transparent opacity-80" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <h3 className="font-serif text-xl text-cream">{tile.label}</h3>
                  <p className="text-[11px] uppercase tracking-luxe text-cream/75">{tile.description}</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-cream transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
