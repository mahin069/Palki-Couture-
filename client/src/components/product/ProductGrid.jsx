import ProductCard from './ProductCard'

/** Responsive product grid with a staggered fade-in. */
export default function ProductGrid({ products = [], columns = 4, className }) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  }[columns] || 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'

  return (
    <div className={`grid gap-x-5 gap-y-10 sm:gap-x-6 ${gridCols} ${className || ''}`}>
      {products.map((product, index) => (
        <div key={product.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  )
}

/** Placeholder tiles used while catalog data is loading. */
export function ProductGridSkeleton({ count = 8, columns = 4 }) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  }[columns] || 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'

  return (
    <div className={`grid gap-x-5 gap-y-10 sm:gap-x-6 ${gridCols}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[4/5] w-full bg-sand" />
          <div className="mt-4 h-4 w-3/4 bg-sand" />
          <div className="mt-2 h-3 w-1/2 bg-sand" />
        </div>
      ))}
    </div>
  )
}
