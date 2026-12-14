import { Compass, Home } from 'lucide-react'

import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <section className="flex min-h-[calc(100vh-74px)] items-center justify-center bg-sand/60 px-5 py-20 lg:min-h-[calc(100vh-124px)]">
      <div className="mx-auto max-w-xl text-center">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-6 font-serif text-[100px] leading-none text-brown sm:text-[150px]">404</h1>
        <p className="mt-6 text-sm leading-relaxed text-muted">
          The page you are looking for has moved or no longer exists. Let us guide you back to
          something beautiful.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button to="/" variant="gold">
            <Home className="h-4 w-4" />
            Back to Home
          </Button>
          <Button to="/shop" variant="outline">
            <Compass className="h-4 w-4" />
            Shop the Collection
          </Button>
        </div>
      </div>
    </section>
  )
}
