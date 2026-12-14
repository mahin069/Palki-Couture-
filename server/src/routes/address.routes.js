import { Router } from 'express'
import * as addresses from '../controllers/address.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { addressSchema } from '../validators/schemas.js'

const router = Router()

router.use(requireAuth)
router.get('/', addresses.listAddresses)
router.post('/', validate(addressSchema), addresses.createAddress)
router.patch('/:id', validate(addressSchema.partial()), addresses.updateAddress)
router.delete('/:id', addresses.deleteAddress)

export default router
