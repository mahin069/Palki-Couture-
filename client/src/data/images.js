/**
 * Editorial imagery used by the marketing sections. Each URL is generated from
 * a descriptive prompt so the storefront reads as a real boutique. Product
 * photography itself comes from the API — these are used for hero, category and
 * promo blocks only.
 */
const img = (prompt, size = 'portrait_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt,
  )}&image_size=${size}`

export const HERO_IMAGE = img(
  'editorial fashion photograph of a South Asian woman modelling an elegant ivory embroidered shalwar kameez, standing beside fresh flowers, soft natural light, muted beige studio, luxury boutique catalogue',
  'portrait_16_9',
)

export const CATEGORY_TILES = [
  {
    label: 'Women',
    to: '/women',
    description: 'Ready-to-wear & occasion',
    image: img(
      'editorial photograph of a woman in a soft champagne embroidered kurta seated in a warmly lit elegant interior with a gold framed painting',
      'portrait_4_3',
    ),
  },
  {
    label: 'Men',
    to: '/men',
    description: 'Tailoring & everyday',
    image: img(
      'editorial photograph of a man in a crisp white cotton kurta with a beige waistcoat, calm neutral studio, menswear lookbook',
      'portrait_4_3',
    ),
  },
  {
    label: 'Traditional Wear',
    to: '/shop?type=Traditional',
    description: 'Heritage silhouettes',
    image: img(
      'editorial photograph of a woman in a richly embroidered maroon and gold traditional ensemble, festive heritage setting, soft light',
      'portrait_4_3',
    ),
  },
  {
    label: 'New Arrivals',
    to: '/shop?newArrival=true',
    description: 'Just landed',
    image: img(
      'editorial photograph of a woman in a relaxed linen co-ord set against a pale beige wall with natural shadows, minimal fashion lookbook',
      'portrait_4_3',
    ),
  },
]

export const PROMO_IMAGE = img(
  'editorial fashion photograph of two garments in soft neutral tones arranged on a beige linen backdrop, elegant occasion wear styling, warm daylight',
  'landscape_4_3',
)
