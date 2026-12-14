/**
 * Seeds the PALKI COUTURE database with realistic demo content.
 * Run with: npm run seed
 *
 * Prices, imagery and copy here are sample data for development only. Every
 * value can be edited afterwards from the admin dashboard.
 */
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'
import { DEFAULT_SETTINGS } from '../src/utils/defaultSettings.js'

const prisma = new PrismaClient()

// Product imagery is generated on demand from a descriptive prompt so the
// storefront always renders real, on-brand photography.
const img = (prompt, size = 'portrait_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    `editorial fashion photography, ${prompt}, soft warm neutral palette, natural light, minimal luxury boutique, high detail`,
  )}&image_size=${size}`

const WOMEN_SIZES = ['XS', 'S', 'M', 'L', 'XL']
const MEN_SIZES = ['S', 'M', 'L', 'XL', 'XXL']

const IVORY = { name: 'Ivory', hex: '#F2EAD9' }
const BLACK = { name: 'Black', hex: '#1C1A17' }
const GOLD = { name: 'Champagne', hex: '#C9A96A' }
const OLIVE = { name: 'Olive', hex: '#6E6B4F' }
const RUST = { name: 'Rust', hex: '#9E5B3B' }
const BLUSH = { name: 'Blush', hex: '#D9B7A7' }
const SAGE = { name: 'Sage', hex: '#A9B39A' }
const NAVY = { name: 'Deep Navy', hex: '#2C3546' }
const SAND = { name: 'Sand', hex: '#DCCFB6' }
const GREY = { name: 'Stone', hex: '#9C978E' }

const categories = [
  // Women
  { name: 'Sarees', slug: 'sarees', gender: 'WOMEN', sortOrder: 1, blurb: 'Handwoven drapes for every occasion.' },
  { name: 'Three-Piece', slug: 'three-piece', gender: 'WOMEN', sortOrder: 2, blurb: 'Coordinated sets, effortlessly composed.' },
  { name: 'Kurtis', slug: 'kurtis', gender: 'WOMEN', sortOrder: 3, blurb: 'Everyday ease with considered detail.' },
  { name: 'Dresses', slug: 'dresses', gender: 'WOMEN', sortOrder: 4, blurb: 'Silhouettes that carry the room.' },
  { name: 'Tops', slug: 'tops', gender: 'WOMEN', sortOrder: 5, blurb: 'Quiet essentials, beautifully cut.' },
  { name: 'Traditional Wear', slug: 'traditional-wear', gender: 'WOMEN', sortOrder: 6, blurb: 'Heritage craft, worn today.' },
  { name: 'Casual Wear', slug: 'casual-wear', gender: 'WOMEN', sortOrder: 7, blurb: 'Relaxed pieces for slower days.' },
  { name: 'Formal Wear', slug: 'formal-wear', gender: 'WOMEN', sortOrder: 8, blurb: 'Occasion dressing, refined.' },
  // Men
  { name: 'Panjabi', slug: 'panjabi', gender: 'MEN', sortOrder: 1, blurb: 'Tailored panjabis in honest fabrics.' },
  { name: 'Shirts', slug: 'shirts', gender: 'MEN', sortOrder: 2, blurb: 'Crisp shirting, quietly classic.' },
  { name: 'T-Shirts', slug: 't-shirts', gender: 'MEN', sortOrder: 3, blurb: 'Soft jersey, everyday weight.' },
  { name: 'Trousers', slug: 'trousers', gender: 'MEN', sortOrder: 4, blurb: 'Clean lines, comfortable drape.' },
  { name: 'Formal Wear', slug: 'men-formal-wear', gender: 'MEN', sortOrder: 5, blurb: 'Suited for the occasions that matter.' },
  { name: 'Casual Wear', slug: 'men-casual-wear', gender: 'MEN', sortOrder: 6, blurb: 'Off-duty staples, considered.' },
  { name: 'Traditional Wear', slug: 'men-traditional-wear', gender: 'MEN', sortOrder: 7, blurb: 'Kurtas and layers rooted in tradition.' },
]

const collections = [
  { name: 'The Eid Edit', slug: 'eid-edit', isFeatured: true, sortOrder: 1, description: 'Celebration pieces for Eid and beyond.' },
  { name: 'Wedding Collection', slug: 'wedding-collection', isFeatured: true, sortOrder: 2, description: 'Dressing for the moments worth remembering.' },
  { name: 'Heritage', slug: 'heritage', isFeatured: true, sortOrder: 3, description: 'Craft techniques carried forward.' },
  { name: 'Everyday', slug: 'everyday', isFeatured: false, sortOrder: 4, description: 'The pieces you reach for daily.' },
]

const products = [
  {
    name: 'Amara Embroidered Set',
    code: 'PC-W1001',
    categorySlug: 'three-piece',
    collectionSlug: 'eid-edit',
    gender: 'WOMEN',
    price: 8450,
    compareAtPrice: 9900,
    tags: ['Traditional', 'Occasion wear', 'Ready to wear'],
    fabric: 'Pure chiffon with hand embroidery',
    description:
      'A three-piece set in softened chiffon with tonal threadwork across the bodice. Cut to skim the body with a flowing dupatta that finishes the look.',
    colors: [IVORY, BLUSH],
    sizes: WOMEN_SIZES,
    promo: 'woman in an ivory embroidered three-piece set, standing in a sunlit minimal atelier',
  },
  {
    name: 'Noor Embroidered Dress',
    code: 'PC-W1002',
    categorySlug: 'dresses',
    collectionSlug: 'eid-edit',
    gender: 'WOMEN',
    price: 11250,
    compareAtPrice: 12900,
    tags: ['Occasion wear', 'Contemporary'],
    fabric: 'Silk-blend with sequin detailing',
    description:
      'A floor-skimming dress with delicate sequin work and a softly structured shoulder. Designed for celebrations that run into the early hours.',
    colors: [GOLD, SAGE],
    sizes: WOMEN_SIZES,
    promo: 'woman seated in a golden embroidered dress with subtle sequin detail, elegant portrait',
  },
  {
    name: 'Elara Heritage Ensemble',
    code: 'PC-W1003',
    categorySlug: 'traditional-wear',
    collectionSlug: 'heritage',
    gender: 'WOMEN',
    price: 10750,
    compareAtPrice: null,
    tags: ['Traditional', 'Everyday classics'],
    fabric: 'Handloom cotton-silk',
    description:
      'An heirloom-inspired ensemble worked in handloom cotton-silk, finished with a contrast border and a relaxed, easy drape.',
    colors: [RUST, IVORY],
    sizes: WOMEN_SIZES,
    promo: 'woman in a rust heritage ensemble with a shawl, soft draped fabric, warm tones',
  },
  {
    name: 'Solina Relaxed Co-ord',
    code: 'PC-W1004',
    categorySlug: 'casual-wear',
    collectionSlug: 'everyday',
    gender: 'WOMEN',
    price: 6150,
    compareAtPrice: 7200,
    tags: ['Everyday classics', 'Ready to wear'],
    fabric: 'Washed linen',
    description:
      'A breathable linen co-ord cut for easy movement. Wear together or separately — it layers effortlessly across seasons.',
    colors: [IVORY, OLIVE],
    sizes: WOMEN_SIZES,
    promo: 'woman in a relaxed ivory linen co-ord, casual editorial day look',
  },
  {
    name: 'Meher Silk Saree',
    code: 'PC-W1005',
    categorySlug: 'sarees',
    collectionSlug: 'wedding-collection',
    gender: 'WOMEN',
    price: 14500,
    compareAtPrice: null,
    tags: ['Traditional', 'Occasion wear'],
    fabric: 'Handwoven silk with zari border',
    description:
      'A handwoven silk saree with a fine zari border and a matching unstitched blouse piece. Weight lends it a beautiful, fluid fall.',
    colors: [RUST, NAVY],
    sizes: ['Free Size'],
    promo: 'woman draped in a handwoven silk saree with zari border, elegant studio portrait',
  },
  {
    name: 'Ayla Embroidered Kurti',
    code: 'PC-W1006',
    categorySlug: 'kurtis',
    collectionSlug: 'everyday',
    gender: 'WOMEN',
    price: 3450,
    compareAtPrice: 4200,
    tags: ['Everyday classics', 'Ready to wear'],
    fabric: 'Cotton cambric',
    description:
      'A straight-cut kurti in breathable cotton cambric with delicate neckline embroidery. An easy everyday staple.',
    colors: [IVORY, SAGE, NAVY],
    sizes: WOMEN_SIZES,
    promo: 'woman in a minimal embroidered kurti, soft daylight, understated styling',
  },
  {
    name: 'Zara Organza Blouse',
    code: 'PC-W1007',
    categorySlug: 'tops',
    collectionSlug: 'everyday',
    gender: 'WOMEN',
    price: 3850,
    compareAtPrice: null,
    tags: ['Contemporary', 'Ready to wear'],
    fabric: 'Organza with satin trim',
    description:
      'A softly structured organza blouse with a satin-trimmed cuff. Pairs as easily with tailoring as it does with denim.',
    colors: [IVORY, BLUSH],
    sizes: WOMEN_SIZES,
    promo: 'woman in an organza blouse with satin trim, contemporary minimal styling',
  },
  {
    name: 'Ira Pleated Maxi Dress',
    code: 'PC-W1008',
    categorySlug: 'dresses',
    collectionSlug: 'everyday',
    gender: 'WOMEN',
    price: 7250,
    compareAtPrice: null,
    tags: ['Contemporary', 'Everyday classics'],
    fabric: 'Crepe',
    description:
      'A column dress with fine pleating that moves with you. An understated evening piece that never feels overdone.',
    colors: [NAVY, BLACK],
    sizes: WOMEN_SIZES,
    promo: 'woman in a pleated maxi dress in deep navy, elegant movement, minimal set',
  },
  {
    name: 'Nabila Tailored Set',
    code: 'PC-W1009',
    categorySlug: 'formal-wear',
    collectionSlug: 'heritage',
    gender: 'WOMEN',
    price: 9750,
    compareAtPrice: 11500,
    tags: ['Contemporary', 'Occasion wear'],
    fabric: 'Suiting crepe',
    description:
      'A sharp shoulder, a clean line — a two-piece tailored set for the working week and everything after it.',
    colors: [BLACK, GREY],
    sizes: WOMEN_SIZES,
    promo: 'woman in a tailored two-piece suit in stone grey, structured silhouette, studio light',
  },
  {
    name: 'Raya Handloom Wrap',
    code: 'PC-W1010',
    categorySlug: 'traditional-wear',
    collectionSlug: 'heritage',
    gender: 'WOMEN',
    price: 5850,
    compareAtPrice: null,
    tags: ['Traditional', 'Everyday classics'],
    fabric: 'Handloom cotton',
    description:
      'A soft handloom wrap with a woven border — a light layer that finishes any look and travels beautifully.',
    colors: [SAND, OLIVE],
    sizes: ['Free Size'],
    promo: 'woman wearing a handloom cotton wrap with woven border, soft neutral tones',
  },
  {
    name: 'Tania Everyday Kurti',
    code: 'PC-W1011',
    categorySlug: 'kurtis',
    collectionSlug: 'everyday',
    gender: 'WOMEN',
    price: 2950,
    compareAtPrice: 3500,
    tags: ['Everyday classics'],
    fabric: 'Soft cotton jersey',
    description: 'A relaxed, softly structured kurti in cotton jersey — the one you will wear twice a week.',
    colors: [IVORY, BLUSH, SAGE],
    sizes: WOMEN_SIZES,
    promo: 'woman in a soft cotton kurti, everyday natural styling, warm neutral set',
  },
  {
    name: 'Lina Formal Co-ord',
    code: 'PC-W1012',
    categorySlug: 'formal-wear',
    collectionSlug: 'eid-edit',
    gender: 'WOMEN',
    price: 8950,
    compareAtPrice: null,
    tags: ['Occasion wear', 'Contemporary'],
    fabric: 'Textured jacquard',
    description: 'A refined jacquard co-ord with a subtly sculpted line — dress it up or keep it quiet.',
    colors: [GOLD, IVORY],
    sizes: WOMEN_SIZES,
    promo: 'woman in a textured jacquard co-ord, refined occasion styling, soft gold light',
  },
  {
    name: 'Rayan Cotton Kurta',
    code: 'PC-M2001',
    categorySlug: 'men-traditional-wear',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 6250,
    compareAtPrice: 7500,
    tags: ['Traditional', 'Everyday classics'],
    fabric: 'Handloom cotton',
    description:
      'A clean, modern kurta in handloom cotton with a mandarin collar and a soft, relaxed shoulder. Easy to dress up or down.',
    colors: [IVORY, SAND],
    sizes: MEN_SIZES,
    promo: 'man in a white handloom cotton kurta, minimal studio portrait, warm light',
  },
  {
    name: 'Idris Classic Kurta',
    code: 'PC-M2002',
    categorySlug: 'men-traditional-wear',
    collectionSlug: 'heritage',
    gender: 'MEN',
    price: 5900,
    compareAtPrice: null,
    tags: ['Traditional', 'Ready to wear'],
    fabric: 'Cotton-silk blend',
    description: 'A classic kurta in a cotton-silk blend, cut with a slightly longer line for a considered silhouette.',
    colors: [IVORY, NAVY],
    sizes: MEN_SIZES,
    promo: 'man in a classic ivory kurta, soft natural light, minimal luxury setting',
  },
  {
    name: 'Sahir Woven Layer',
    code: 'PC-M2003',
    categorySlug: 'men-traditional-wear',
    collectionSlug: 'eid-edit',
    gender: 'MEN',
    price: 9800,
    compareAtPrice: 11200,
    tags: ['Traditional', 'Occasion wear'],
    fabric: 'Woven cotton-blend',
    description: 'A woven layering piece with subtle texture — the finishing note on festive dressing.',
    colors: [SAND, OLIVE],
    sizes: MEN_SIZES,
    promo: 'man in a woven layering jacket over a kurta, festive minimal styling',
  },
  {
    name: 'The Modern Tailored Set',
    code: 'PC-M2004',
    categorySlug: 'men-formal-wear',
    collectionSlug: 'heritage',
    gender: 'MEN',
    price: 12900,
    compareAtPrice: null,
    tags: ['Contemporary', 'Occasion wear'],
    fabric: 'Wool-blend suiting',
    description:
      'A softly structured suit in wool-blend suiting, cut with a clean lapel and a modern proportion.',
    colors: [OLIVE, NAVY],
    sizes: MEN_SIZES,
    promo: 'man in a modern tailored suit in olive, structured silhouette, editorial portrait',
  },
  {
    name: 'Zayn Poplin Shirt',
    code: 'PC-M2005',
    categorySlug: 'shirts',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 3350,
    compareAtPrice: 3900,
    tags: ['Everyday classics', 'Ready to wear'],
    fabric: 'Cotton poplin',
    description: 'A crisp poplin shirt with a clean placket and a considered collar roll. The quiet workhorse of a wardrobe.',
    colors: [IVORY, SAGE, NAVY],
    sizes: MEN_SIZES,
    promo: 'man in a crisp white poplin shirt, minimal studio portrait, soft daylight',
  },
  {
    name: 'Aariz Linen Shirt',
    code: 'PC-M2006',
    categorySlug: 'shirts',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 3950,
    compareAtPrice: null,
    tags: ['Everyday classics'],
    fabric: 'Washed linen',
    description: 'A relaxed linen shirt cut for warm days, with a soft collar and a slightly loose body.',
    colors: [SAND, IVORY],
    sizes: MEN_SIZES,
    promo: 'man in a relaxed sand linen shirt, warm natural light, minimal setting',
  },
  {
    name: 'Faiyaz Essential Tee',
    code: 'PC-M2007',
    categorySlug: 't-shirts',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 1850,
    compareAtPrice: 2200,
    tags: ['Everyday classics', 'Ready to wear'],
    fabric: 'Combed cotton jersey',
    description: 'A heavyweight combed cotton tee with a clean neckline that holds its shape wash after wash.',
    colors: [IVORY, BLACK, SAGE],
    sizes: MEN_SIZES,
    promo: 'man in an essential plain t-shirt, minimal studio portrait, natural light',
  },
  {
    name: 'Rifat Structured Trouser',
    code: 'PC-M2008',
    categorySlug: 'trousers',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 4450,
    compareAtPrice: null,
    tags: ['Contemporary', 'Ready to wear'],
    fabric: 'Cotton-twill',
    description: 'A clean, straight-leg trouser in cotton twill with a comfortable high-rise and a sharp crease.',
    colors: [SAND, OLIVE, BLACK],
    sizes: MEN_SIZES,
    promo: 'man in structured tailored trousers, cropped editorial composition, neutral tones',
  },
  {
    name: 'Imran Casual Co-ord',
    code: 'PC-M2009',
    categorySlug: 'men-casual-wear',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 5350,
    compareAtPrice: 6100,
    tags: ['Everyday classics'],
    fabric: 'Cotton-linen blend',
    description: 'A relaxed co-ord in cotton-linen — a shirt and trouser set that works together or apart.',
    colors: [SAND, SAGE],
    sizes: MEN_SIZES,
    promo: 'man in a relaxed cotton linen co-ord, casual editorial styling, warm light',
  },
  {
    name: 'Hamza Formal Blazer',
    code: 'PC-M2010',
    categorySlug: 'men-formal-wear',
    collectionSlug: 'wedding-collection',
    gender: 'MEN',
    price: 11500,
    compareAtPrice: 13500,
    tags: ['Occasion wear', 'Contemporary'],
    fabric: 'Wool-blend',
    description: 'An unstructured blazer in wool-blend, cut light enough to wear through a long evening.',
    colors: [NAVY, BLACK],
    sizes: MEN_SIZES,
    promo: 'man in an unstructured navy blazer, elegant occasion dressing, soft light',
  },
  {
    name: 'Rehan Kurta Shirt',
    code: 'PC-M2011',
    categorySlug: 'men-traditional-wear',
    collectionSlug: 'eid-edit',
    gender: 'MEN',
    price: 4950,
    compareAtPrice: null,
    tags: ['Traditional', 'Everyday classics'],
    fabric: 'Cotton-blend',
    description: 'A short kurta shirt with a mandarin collar — traditional ease with a modern, everyday cut.',
    colors: [IVORY, SAND, OLIVE],
    sizes: MEN_SIZES,
    promo: 'man in a short kurta shirt with mandarin collar, minimal warm styling',
  },
  {
    name: 'Tanvir Heritage Panjabi',
    code: 'PC-M2012',
    categorySlug: 'panjabi',
    collectionSlug: 'wedding-collection',
    gender: 'MEN',
    price: 7800,
    compareAtPrice: 8900,
    tags: ['Traditional', 'Occasion wear'],
    fabric: 'Embroidered cotton-silk',
    description: 'A panjabi with subtle hand-embroidery at the placket — the refined centrepiece of festive dressing.',
    colors: [IVORY, GOLD],
    sizes: MEN_SIZES,
    promo: 'man in an embroidered panjabi, festive minimal styling, warm neutral light',
  },
  {
    name: 'Sahil Everyday Panjabi',
    code: 'PC-M2013',
    categorySlug: 'panjabi',
    collectionSlug: 'everyday',
    gender: 'MEN',
    price: 5250,
    compareAtPrice: 6000,
    tags: ['Traditional', 'Everyday classics'],
    fabric: 'Cotton',
    description: 'A clean, unembellished panjabi in soft cotton for days that call for quiet tradition.',
    colors: [IVORY, BLACK, SAGE],
    sizes: MEN_SIZES,
    promo: 'man in a simple cotton panjabi, everyday editorial portrait, soft light',
  },
  {
    name: 'Farid Summer Shirt',
    code: 'PC-M2014',
    categorySlug: 'shirts',
    collectionSlug: 'eid-edit',
    gender: 'MEN',
    price: 3650,
    compareAtPrice: null,
    tags: ['Ready to wear', 'Everyday classics'],
    fabric: 'Cotton voile',
    description: 'A light voile shirt with a soft collar — designed for humid days and late-afternoon light.',
    colors: [IVORY, BLUSH],
    sizes: MEN_SIZES,
    promo: 'man in a light voile shirt, breezy summer editorial, warm neutral tones',
  },
]

const reviewSeeds = [
  { name: 'Ayesha R.', rating: 5, title: 'Beautifully made', body: 'The finishing is lovely and the fabric feels far more considered than the price suggests. Would order again.' },
  { name: 'Tanvir H.', rating: 4, title: 'Great fit', body: 'True to size and very comfortable. Delivery was quicker than expected.' },
  { name: 'Sadia K.', rating: 5, title: 'Elegant', body: 'Received so many compliments. The colour is even prettier in person.' },
  { name: 'Imran A.', rating: 4, title: 'Good quality', body: 'Well stitched and the colour is exactly as shown. Sizing runs slightly relaxed.' },
  { name: 'Nusrat J.', rating: 5, title: 'Softer than expected', body: 'Gorgeous drape and lovely detail. The packaging was a nice touch too.' },
]

const clear = async () => {
  await prisma.payment.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.cart.deleteMany()
  await prisma.wishlistItem.deleteMany()
  await prisma.wishlist.deleteMany()
  await prisma.review.deleteMany()
  await prisma.inventory.deleteMany()
  await prisma.productVariant.deleteMany()
  await prisma.productImage.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.collection.deleteMany()
  await prisma.coupon.deleteMany()
  await prisma.banner.deleteMany()
  await prisma.newsletterSubscriber.deleteMany()
  await prisma.userAddress.deleteMany()
  await prisma.user.deleteMany()
  await prisma.siteSetting.deleteMany()
}

const slugify = (value) =>
  value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-')

const skuFor = (code, color, size) => `${code}-${slugify(color)}-${slugify(size)}`.toUpperCase()

async function main() {
  console.log('Clearing existing data…')
  await clear()

  console.log('Seeding settings…')
  await prisma.siteSetting.createMany({
    data: Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({
      key,
      value: typeof value === 'string' ? value : JSON.stringify(value),
    })),
  })

  console.log('Seeding users…')
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345'
  await prisma.user.create({
    data: {
      name: process.env.ADMIN_NAME || 'Palki Administrator',
      email: (process.env.ADMIN_EMAIL || 'admin@palkicouture.test').toLowerCase(),
      phone: '01700000000',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'ADMIN',
    },
  })

  const customerPassword = await bcrypt.hash('Customer@123', 12)
  const demoCustomer = await prisma.user.create({
    data: {
      name: 'Nusrat Jahan',
      email: 'customer@palkicouture.test',
      phone: '01812345678',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
      addresses: {
        create: [
          {
            label: 'Home',
            fullName: 'Nusrat Jahan',
            phone: '01812345678',
            district: 'Dhaka',
            city: 'Gulshan',
            address: 'House 24, Road 11, Gulshan 1, Dhaka 1212',
            isDefault: true,
          },
          {
            label: 'Work',
            fullName: 'Nusrat Jahan',
            phone: '01812345678',
            district: 'Dhaka',
            city: 'Banani',
            address: 'Level 6, Corporate Tower, Banani, Dhaka 1213',
            isDefault: false,
          },
        ],
      },
      wishlist: { create: {} },
      cart: { create: {} },
    },
  })

  console.log('Seeding customers…')
  for (const [name, email] of [
    ['Rifat Chowdhury', 'rifat@example.com'],
    ['Sadia Karim', 'sadia@example.com'],
    ['Imran Alam', 'imran@example.com'],
    ['Ayesha Rahman', 'ayesha@example.com'],
  ]) {
    await prisma.user.create({
      data: { name, email, passwordHash: customerPassword, role: 'CUSTOMER' },
    })
  }

  console.log('Seeding categories…')
  const categoryMap = {}
  for (const category of categories) {
    const created = await prisma.category.create({
      data: {
        name: category.name,
        slug: category.slug,
        gender: category.gender,
        description: category.blurb,
        sortOrder: category.sortOrder,
        image: img(
          `${category.blurb} ${category.gender === 'WOMEN' ? 'womenswear' : 'menswear'} collection banner`,
          'landscape_4_3',
        ),
      },
    })
    categoryMap[category.slug] = created.id
  }

  console.log('Seeding collections…')
  const collectionMap = {}
  for (const collection of collections) {
    const created = await prisma.collection.create({
      data: {
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        isFeatured: collection.isFeatured,
        sortOrder: collection.sortOrder,
        coverImage: img(`${collection.name} fashion collection cover`, 'landscape_4_3'),
      },
    })
    collectionMap[collection.slug] = created.id
  }

  console.log('Seeding products…')
  const createdProducts = []
  for (const [index, item] of products.entries()) {
    const slug = slugify(item.name)
    const product = await prisma.product.create({
      data: {
        name: item.name,
        slug,
        code: item.code,
        shortDescription: item.fabric,
        description: item.description,
        fabric: item.fabric,
        careInstructions: 'Dry clean recommended. Cool iron on reverse. Do not bleach.',
        deliveryInfo:
          'Dispatched within 24–48 hours. Dhaka 1–2 working days, elsewhere in Bangladesh 2–4 working days.',
        tags: item.tags,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        gender: item.gender,
        categoryId: categoryMap[item.categorySlug],
        collectionId: item.collectionSlug ? collectionMap[item.collectionSlug] : null,
        isActive: true,
        isFeatured: index % 3 === 0,
        isNewArrival: index % 4 === 0,
        isBestSeller: index % 5 === 0,
        images: {
          create: [
            { url: img(item.promo), alt: item.name, position: 0 },
            { url: img(`${item.promo}, alternate angle, closer detail`), alt: `${item.name} detail`, position: 1 },
            { url: img(`${item.name} ${item.fabric} fabric close up, folded textile detail`), alt: `${item.name} fabric`, position: 2 },
          ],
        },
      },
    })

    for (const color of item.colors) {
      for (const size of item.sizes) {
        const stock = 3 + ((index * 7 + color.name.length * 3 + size.length * 5) % 18)
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            sku: skuFor(item.code, color.name, size),
            color: color.name,
            colorHex: color.hex,
            size,
            inventory: {
              create: { quantity: size === 'XS' || size === 'XXL' ? Math.max(1, stock - 4) : stock },
            },
          },
        })
      }
    }

    createdProducts.push(product)
  }

  console.log('Seeding reviews…')
  for (const [index, product] of createdProducts.entries()) {
    const count = 2 + (index % 3)
    for (let i = 0; i < count; i += 1) {
      const seed = reviewSeeds[(index + i) % reviewSeeds.length]
      await prisma.review.create({
        data: {
          productId: product.id,
          name: seed.name,
          rating: seed.rating,
          title: seed.title,
          body: seed.body,
          isApproved: true,
        },
      })
    }
  }

  console.log('Seeding coupons…')
  await prisma.coupon.createMany({
    data: [
      {
        code: 'WELCOME10',
        description: '10% off your first order',
        type: 'PERCENTAGE',
        value: 10,
        minOrderAmount: 2000,
        isActive: true,
      },
      {
        code: 'EID500',
        description: 'BDT 500 off orders over BDT 5000',
        type: 'FIXED',
        value: 500,
        minOrderAmount: 5000,
        isActive: true,
      },
      {
        code: 'FLAT15',
        description: '15% off the Heritage collection',
        type: 'PERCENTAGE',
        value: 15,
        minOrderAmount: 4000,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
        isActive: true,
      },
    ],
  })

  console.log('Seeding banners…')
  await prisma.banner.createMany({
    data: [
      {
        title: 'Elegance in Every Thread',
        subtitle: 'Discover timeless pieces for every occasion.',
        image: img('woman in an elegant ivory ensemble, full-length editorial hero image', 'landscape_16_9'),
        link: '/shop',
        ctaLabel: 'Shop Women',
        placement: 'HOME_HERO',
        sortOrder: 1,
      },
      {
        title: 'Dressed for Every Celebration',
        subtitle: 'The Occasion Edit',
        image: img('festive fashion editorial, warm gold light, elegant occasion wear', 'landscape_16_9'),
        link: '/collections/wedding-collection',
        ctaLabel: 'Explore Collection',
        placement: 'HOME_EDITORIAL',
        sortOrder: 1,
      },
      {
        title: 'New Season Womenswear',
        subtitle: 'Softened silhouettes, honest fabrics.',
        image: img('womenswear collection banner, model in modern traditional wear', 'landscape_4_3'),
        link: '/women',
        placement: 'CATEGORY_WOMEN',
        sortOrder: 1,
      },
      {
        title: 'Modern Menswear',
        subtitle: 'Tailoring with a lighter touch.',
        image: img('menswear collection banner, model in tailored kurta', 'landscape_4_3'),
        link: '/men',
        placement: 'CATEGORY_MEN',
        sortOrder: 1,
      },
    ],
  })

  console.log('Seeding newsletter subscribers…')
  await prisma.newsletterSubscriber.createMany({
    data: [{ email: 'subscriber.one@example.com' }, { email: 'subscriber.two@example.com' }],
    skipDuplicates: true,
  })

  // A couple of demo orders so the dashboard has data on first run.
  console.log('Seeding demo orders…')
  const sampleVariants = await prisma.productVariant.findMany({
    include: { product: true, inventory: true },
    take: 4,
  })

  const statuses = ['DELIVERED', 'SHIPPED', 'PROCESSING', 'PLACED']
  for (let i = 0; i < 4; i += 1) {
    const variant = sampleVariants[i]
    if (!variant) continue
    const unitPrice = Number(variant.product.price)
    const quantity = 1 + (i % 2)
    const subtotal = unitPrice * quantity
    const delivery = subtotal >= 5000 ? 0 : 80
    const total = subtotal + delivery
    const createdAt = new Date(Date.now() - (i + 1) * 1000 * 60 * 60 * 24 * 6)

    await prisma.order.create({
      data: {
        orderNumber: `PC-DEMO${1000 + i}`,
        userId: i === 0 ? demoCustomer.id : null,
        fullName: i === 0 ? 'Nusrat Jahan' : reviewSeeds[i % reviewSeeds.length].name,
        phone: '01812345678',
        email: i === 0 ? 'customer@palkicouture.test' : 'guest@example.com',
        district: 'Dhaka',
        city: 'Gulshan',
        address: 'House 24, Road 11, Gulshan 1, Dhaka 1212',
        subtotal,
        discount: 0,
        deliveryCharge: delivery,
        total,
        status: statuses[i],
        paymentMethod: i % 2 === 0 ? 'COD' : 'BKASH',
        paymentStatus: statuses[i] === 'DELIVERED' ? 'PAID' : 'PENDING',
        createdAt,
        items: {
          create: [
            {
              productId: variant.productId,
              variantId: variant.id,
              name: variant.product.name,
              code: variant.product.code,
              color: variant.color,
              size: variant.size,
              unitPrice,
              quantity,
              lineTotal: subtotal,
            },
          ],
        },
        payment: {
          create: {
            method: i % 2 === 0 ? 'COD' : 'BKASH',
            status: statuses[i] === 'DELIVERED' ? 'PAID' : 'PENDING',
            amount: total,
          },
        },
      },
    })
  }

  const productCount = await prisma.product.count()
  const variantCount = await prisma.productVariant.count()
  console.log(`\nSeed complete: ${productCount} products, ${variantCount} variations.`)
  console.log(`Admin login:  ${(process.env.ADMIN_EMAIL || 'admin@palkicouture.test').toLowerCase()} / ${adminPassword}`)
  console.log(`Customer login: customer@palkicouture.test / Customer@123`)
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
