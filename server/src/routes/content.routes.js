import { Router } from 'express'
import * as content from '../controllers/content.controller.js'
import { validate } from '../middleware/validate.js'
import { newsletterSchema, contactMessageSchema } from '../validators/schemas.js'

const router = Router()

router.get('/', content.getPublicContent)
router.post('/newsletter', validate(newsletterSchema), content.subscribeNewsletter)
router.post('/contact', validate(contactMessageSchema), content.submitContactMessage)

export default router
