import { Link } from 'react-router-dom'
import Logo from './Logo'
import { useContent } from '../../context/ContentContext'

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'Shop All', to: '/shop' },
      { label: 'Woman', to: '/women' },
      { label: 'Men', to: '/men' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Shopping Bag', to: '/cart' },
    ],
  },
  {
    title: 'Discover',
    links: [
      { label: 'Our Story', to: '/about' },
      { label: 'Account', to: '/account' },
      { label: 'Our Journal', to: '/about' },
      { label: 'Track an Order', to: '/track-order' },
    ],
  },
  {
    title: 'Client Services',
    links: [
      { label: 'Contact Us', to: '/contact' },
      { label: 'FAQ & Shipping Policy', to: '/faq' },
      { label: 'Shipping & Returns', to: '/faq' },
      { label: 'Size Guide', to: '/faq' },
    ],
  },
]

export default function Footer() {
  const { content } = useContent()
  const { contact, social, brand } = content
  const socialLinks = [
    { label: 'Instagram', href: social.instagram },
    { label: 'Facebook', href: social.facebook },
    { label: 'TikTok', href: social.tiktok },
    { label: 'YouTube', href: social.youtube },
  ].filter((item) => item.href)

  return (
    <footer className="border-t border-line bg-beige/70">
      <div className="container-shell grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo size="md" invert={false} />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-brown/70">{brand.aboutShort}</p>
          <div className="mt-6 space-y-1.5 text-sm text-brown/70">
            <p>{contact.email}</p>
            <p>{contact.phone}</p>
            <p>{contact.address}</p>
            <p>{contact.hours}</p>
          </div>
          {socialLinks.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-4">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] uppercase tracking-luxe text-brown/70 transition-colors hover:text-gold-dark"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h4 className="eyebrow">{column.title}</h4>
            <ul className="mt-5 space-y-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-brown/70 transition-colors hover:text-gold-dark"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="container-shell flex flex-col gap-3 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-[11px] uppercase tracking-luxe text-muted">
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
          <p className="text-[11px] text-muted">
            Product, delivery and policy details are editable placeholders. Payment options are visual only.
          </p>
        </div>
      </div>
    </footer>
  )
}
