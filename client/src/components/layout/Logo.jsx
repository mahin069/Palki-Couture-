import { classNames } from '../../lib/format'

/** The PALKI COUTURE mark: a gold arched doorway with a lotus finial. */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 6c-4.6 3-8 6.9-8 12.4V20h-6.5C13 20 10 23.1 10 27.5V54h44V27.5C54 23.1 51 20 46.5 20H40v-1.6C40 12.9 36.6 9 32 6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M32 20v34M32 30c-3.6-2.4-6-5.4-6-9.2M32 30c3.6-2.4 6-5.4 6-9.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M32 24.5c-2.6-3-4.4-6.6-4.4-10.7 2.4.9 4.4 2.6 4.4 2.6s2-1.7 4.4-2.6c0 4.1-1.8 7.7-4.4 10.7Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Horizontal lockup used in the header and footer. */
export default function Logo({ className, size = 'md', invert = false, tagline }) {
  const scale = {
    sm: { mark: 'h-7 w-7', name: 'text-xl', sub: 'text-[8px]' },
    md: { mark: 'h-9 w-9', name: 'text-2xl sm:text-[28px]', sub: 'text-[9px]' },
    lg: { mark: 'h-12 w-12', name: 'text-3xl sm:text-4xl', sub: 'text-[10px]' },
  }[size]

  return (
    <div className={classNames('flex flex-col items-center leading-none', className)}>
      <LogoMark className={classNames(scale.mark, invert ? 'text-gold' : 'text-gold-dark')} />
      <span
        className={classNames(
          'mt-1.5 font-serif uppercase tracking-[0.22em]',
          scale.name,
          invert ? 'text-cream' : 'text-brown',
        )}
      >
        Palki
      </span>
      {tagline && (
        <span
          className={classNames(
            'mt-1 uppercase tracking-[0.34em]',
            scale.sub,
            invert ? 'text-cream/60' : 'text-muted',
          )}
        >
          Couture
        </span>
      )}
    </div>
  )
}
