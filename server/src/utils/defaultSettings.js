import { env } from '../config/env.js'

/**
 * Default, editable store content. Administrators can override any of these
 * values from the dashboard — nothing here is hardcoded into the frontend.
 * Contact details are deliberate placeholders and must be replaced by the brand.
 */
export const DEFAULT_SETTINGS = {
  'brand.name': 'PALKI COUTURE',
  'brand.tagline': 'Ready-To-Wear',
  'brand.aboutShort':
    'Refined pieces for a life beautifully lived. Modern ready-to-wear with a timeless point of view.',

  'announcement.text': 'Complimentary delivery on orders over BDT 5,000',

  'contact.email': '[editable email placeholder]',
  'contact.phone': '[editable phone placeholder]',
  'contact.whatsapp': '[editable WhatsApp placeholder]',
  'contact.address': '[editable business address placeholder]',
  'contact.hours': '[editable opening hours placeholder]',

  'social.instagram': '',
  'social.facebook': '',
  'social.tiktok': '',
  'social.youtube': '',

  'commerce.deliveryCharge': String(env.defaultDeliveryCharge),
  'commerce.freeDeliveryThreshold': String(env.freeDeliveryThreshold),
  'commerce.codEnabled': 'true',
  'commerce.bkashEnabled': 'true',
  'commerce.nagadEnabled': 'true',
  'commerce.cardEnabled': 'true',

  'homepage.promoEyebrow': 'The Occasion Edit',
  'homepage.promoTitle': 'Dressed for Every Celebration',
  'homepage.promoText':
    'For Eid weddings and all the moments worth remembering. Discover refined pieces made to feel effortless.',

  'about.story':
    'PALKI COUTURE began with a simple belief: that everyday dressing can feel considered. We design ready-to-wear for women and men who value quiet elegance over loud statements.',
  'about.philosophy':
    'We work in softened palettes and honest fabrics, refining each silhouette until it feels effortless. The result is a wardrobe that moves with you, season after season.',
  'about.mission':
    'To make thoughtfully made, beautifully finished clothing accessible — pieces you will reach for again and again.',
  'about.values':
    'Craftsmanship, restraint and respect — for our makers, our wearers and the materials we choose.',
  'about.craft':
    'Every piece is cut, finished and checked by hand. Small details — a French seam, a hand-set collar, a considered cuff — are what turn fabric into clothing worth keeping.',

  'policy.shipping':
    'Orders are dispatched within 24–48 hours. Delivery within Dhaka typically takes 1–2 working days and 2–4 working days elsewhere in Bangladesh. Delivery charges are calculated at checkout and shown before you confirm your order.',
  'policy.exchange':
    'Exchanges are accepted within 7 days of delivery for unworn items in original packaging with tags attached. Please contact support with your order number to begin an exchange.',
  'policy.returns':
    'Returns are accepted within 7 days of delivery for eligible items. Refunds are issued to the original payment method within 5–7 working days of the returned item being received and inspected.',
  'policy.payment':
    'We accept Cash on Delivery, bKash, Nagad and Debit/Credit Card. Online payments are processed by the respective providers; card details are never stored on our servers.',
  'policy.sizeGuide':
    'Our garments are cut to standard Bangladeshi ready-to-wear sizing. If you are between sizes we recommend sizing up for relaxed styles and sizing down for structured tailoring. A detailed size chart is available on every product page.',

  'newsletter.title': 'Stay in the know',
  'newsletter.subtitle': 'Be first to discover new arrivals, private edits and what’s coming next.',

  'faq.items': JSON.stringify([
    {
      question: 'How do I place an order?',
      answer:
        'Browse a collection, choose your colour and size, add the piece to your bag and proceed to checkout. You will receive an order number as soon as your order is placed.',
    },
    {
      question: 'How can I track my order?',
      answer:
        'Use the Track Order page with your order number and the phone number used at checkout to see a live status timeline.',
    },
    {
      question: 'Which payment methods do you accept?',
      answer: 'Cash on Delivery, bKash, Nagad and Debit/Credit Card.',
    },
    {
      question: 'What are your delivery charges?',
      answer:
        'Delivery charges depend on your district and order value, and are always shown in your order summary before you confirm.',
    },
    {
      question: 'Can I exchange or return an item?',
      answer:
        'Yes. Exchanges and returns are accepted within 7 days of delivery for eligible, unworn items. See our Exchange and Return policies for full details.',
    },
  ]),
}
