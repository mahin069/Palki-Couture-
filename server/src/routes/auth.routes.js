import { Router } from 'express'
import * as auth from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
} from '../validators/schemas.js'

const router = Router()

router.post('/register', validate(registerSchema), auth.register)
router.post('/login', validate(loginSchema), auth.login)
router.post('/logout', auth.logout)
router.post('/forgot-password', validate(forgotPasswordSchema), auth.forgotPassword)
router.post('/reset-password', validate(resetPasswordSchema), auth.resetPassword)

router.get('/me', requireAuth, auth.me)
router.patch('/profile', requireAuth, validate(updateProfileSchema), auth.updateProfile)
router.patch('/password', requireAuth, validate(changePasswordSchema), auth.changePassword)

export default router
