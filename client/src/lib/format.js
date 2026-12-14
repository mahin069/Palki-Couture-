/** Formats a numeric amount as Bangladeshi Taka, e.g. ৳8,450. */
export const formatPrice = (value) => {
  const amount = Number(value || 0)
  return `৳${amount.toLocaleString('en-BD', { maximumFractionDigits: 0 })}`
}

/** Long, editorial date such as "12 December 2026". */
export const formatDate = (value) => {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Compact date + time for order activity. */
export const formatDateTime = (value) => {
  if (!value) return ''
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const LABELS = {
  PLACED: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  COD: 'Cash on Delivery',
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  CARD: 'Card',
  WOMEN: 'Women',
  MEN: 'Men',
  UNISEX: 'Unisex',
}

/** Turns an enum value into its display label. */
export const titleCase = (value) =>
  LABELS[value] ||
  String(value || '')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())

export const classNames = (...values) => values.filter(Boolean).join(' ')
