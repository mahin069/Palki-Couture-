import Hero from '../components/home/Hero'
import CategoryGrid from '../components/home/CategoryGrid'
import ProductRail from '../components/home/ProductRail'
import PromoBanner from '../components/home/PromoBanner'
import Philosophy from '../components/home/Philosophy'
import Newsletter from '../components/home/Newsletter'

/** Storefront landing page. Sections mirror the brand's editorial layout. */
export default function Home() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <ProductRail
        eyebrow="Just landed"
        title="New Arrivals"
        params={{ newArrival: true, sort: 'newest' }}
        actionLabel="View All New"
        actionTo="/shop?newArrival=true"
      />
      <ProductRail
        eyebrow="Most loved"
        title="Best Sellers"
        params={{ bestSeller: true, sort: 'popular' }}
        actionLabel="Shop Best Sellers"
        actionTo="/shop?bestSeller=true"
        background
      />
      <PromoBanner />
      <Philosophy />
      <Newsletter />
    </>
  )
}
