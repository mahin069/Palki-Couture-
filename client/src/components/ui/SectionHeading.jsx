import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { classNames } from '../../lib/format'

/** Editorial section heading with a centred variant for hero-style blocks. */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className,
  as: Tag = 'h2',
}) {
  const centered = align === 'center'
  return (
    <div
      className={classNames(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        centered && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={classNames('max-w-2xl', centered && 'mx-auto text-center')}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Tag className="mt-3 font-serif text-3xl leading-tight text-brown sm:text-4xl">{title}</Tag>
        {description && <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      {action?.to && (
        <Link
          to={action.to}
          className="group inline-flex shrink-0 items-center gap-2 text-[11px] uppercase tracking-luxe text-brown transition-colors hover:text-gold-dark"
        >
          {action.label}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}
