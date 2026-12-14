import { titleCase } from '../../lib/format'

const TONES = {
  PLACED: 'border-gold/40 bg-gold/10 text-gold-dark',
  CONFIRMED: 'border-gold/40 bg-gold/10 text-gold-dark',
  PROCESSING: 'border-gold/40 bg-gold/10 text-gold-dark',
  SHIPPED: 'border-brown/20 bg-brown/5 text-brown',
  OUT_FOR_DELIVERY: 'border-brown/20 bg-brown/5 text-brown',
  DELIVERED: 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]',
  CANCELLED: 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
  REFUNDED: 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
  PAID: 'border-[#8FA98B]/40 bg-[#8FA98B]/10 text-[#4F6B4A]',
  PENDING: 'border-line bg-sand text-brown/70',
  FAILED: 'border-[#B4553F]/30 bg-[#B4553F]/10 text-[#9A4331]',
  default: 'border-line bg-ivory text-brown/70',
}

/** Small status pill for orders, payments and reviews. */
export default function StatusBadge({ value, className }) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[10px] uppercase tracking-luxe ${
        TONES[value] || TONES.default
      } ${className || ''}`}
    >
      {titleCase(value)}
    </span>
  )
}
