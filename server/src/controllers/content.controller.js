import { prisma } from '../config/prisma.js'
import { asyncHandler } from '../utils/http.js'
import { getSettings, updateSettings } from '../utils/settings.js'

/** Public store content: brand, contact, social, about, policies, FAQ, promos. */
export const getPublicContent = asyncHandler(async (_req, res) => {
  const settings = await getSettings()
  res.json({
    success: true,
    data: {
      brand: {
        name: settings['brand.name'],
        tagline: settings['brand.tagline'],
        aboutShort: settings['brand.aboutShort'],
      },
      announcement: settings['announcement.text'],
      contact: {
        email: settings['contact.email'],
        phone: settings['contact.phone'],
        whatsapp: settings['contact.whatsapp'],
        address: settings['contact.address'],
        hours: settings['contact.hours'],
      },
      social: {
        instagram: settings['social.instagram'],
        facebook: settings['social.facebook'],
        tiktok: settings['social.tiktok'],
        youtube: settings['social.youtube'],
      },
      commerce: {
        deliveryCharge: Number(settings['commerce.deliveryCharge']),
        freeDeliveryThreshold: Number(settings['commerce.freeDeliveryThreshold']),
        methods: {
          COD: settings['commerce.codEnabled'] === 'true' || settings['commerce.codEnabled'] === true,
          BKASH: settings['commerce.bkashEnabled'] === 'true' || settings['commerce.bkashEnabled'] === true,
          NAGAD: settings['commerce.nagadEnabled'] === 'true' || settings['commerce.nagadEnabled'] === true,
          CARD: settings['commerce.cardEnabled'] === 'true' || settings['commerce.cardEnabled'] === true,
        },
      },
      homepage: {
        promoEyebrow: settings['homepage.promoEyebrow'],
        promoTitle: settings['homepage.promoTitle'],
        promoText: settings['homepage.promoText'],
      },
      about: {
        story: settings['about.story'],
        philosophy: settings['about.philosophy'],
        mission: settings['about.mission'],
        values: settings['about.values'],
        craft: settings['about.craft'],
      },
      policies: {
        shipping: settings['policy.shipping'],
        exchange: settings['policy.exchange'],
        returns: settings['policy.returns'],
        payment: settings['policy.payment'],
        sizeGuide: settings['policy.sizeGuide'],
      },
      faq: settings['faq.items'],
      newsletter: {
        title: settings['newsletter.title'],
        subtitle: settings['newsletter.subtitle'],
      },
    },
  })
})

/** Admin: raw key/value access for the content editor. */
export const getAdminContent = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await getSettings() })
})

export const updateContent = asyncHandler(async (req, res) => {
  const settings = await updateSettings(req.body)
  res.json({ success: true, data: settings })
})

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  await prisma.newsletterSubscriber.upsert({
    where: { email: req.body.email },
    update: {},
    create: { email: req.body.email },
  })
  res.status(201).json({ success: true, message: 'You are on the list. Welcome to PALKI COUTURE.' })
})

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body
  await prisma.contactMessage.create({
    data: { name, email, phone: phone || null, subject: subject || null, message },
  })
  res.status(201).json({ success: true, message: 'Thank you — our team will be in touch shortly.' })
})

export const listContactMessages = asyncHandler(async (_req, res) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })
  res.json({ success: true, data: messages })
})

export const markContactMessageRead = asyncHandler(async (req, res) => {
  const message = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: { isRead: req.body.isRead ?? true },
  })
  res.json({ success: true, data: message })
})

export const deleteContactMessage = asyncHandler(async (req, res) => {
  await prisma.contactMessage.delete({ where: { id: req.params.id } })
  res.json({ success: true })
})
