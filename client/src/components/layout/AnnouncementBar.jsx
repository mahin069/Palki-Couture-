import { Link } from 'react-router-dom'
import { useContent } from '../../context/ContentContext'

/** Gold announcement strip driven by editable store content. */
export default function AnnouncementBar() {
  const { content } = useContent()
  if (!content.announcement) return null

  return (
    <div className="bg-gold text-brown-deep">
      <div className="container-shell flex h-9 items-center justify-center">
        <p className="text-center text-[10px] uppercase tracking-wider2 sm:text-[11px]">
          {content.announcement}
        </p>
      </div>
    </div>
  )
}

export function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-luxe text-muted">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          {item.to && index !== items.length - 1 ? (
            <Link to={item.to} className="transition-colors hover:text-gold-dark">
              {item.label}
            </Link>
          ) : (
            <span className="text-brown/70">{item.label}</span>
          )}
          {index !== items.length - 1 && <span className="text-line">/</span>}
        </span>
      ))}
    </nav>
  )
}
