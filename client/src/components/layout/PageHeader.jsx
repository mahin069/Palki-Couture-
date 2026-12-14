import { Breadcrumbs } from './AnnouncementBar'
import { classNames } from '../../lib/format'

/**
 * Consistent editorial page header: optional breadcrumbs, an eyebrow, a serif
 * title and a supporting description, on a soft tinted band.
 */
export default function PageHeader({ eyebrow, title, description, breadcrumbs, align = 'left', children }) {
  const centered = align === 'center'
  return (
    <section className="border-b border-line/70 bg-sand/50">
      <div className="container-shell py-12 sm:py-16">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <div className={classNames('mt-6', centered && 'mx-auto max-w-2xl text-center')}>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-4 font-serif text-4xl leading-tight text-brown sm:text-5xl">{title}</h1>
          {description && (
            <p className={classNames('mt-4 max-w-2xl text-sm leading-relaxed text-muted', centered && 'mx-auto')}>
              {description}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </section>
  )
}
