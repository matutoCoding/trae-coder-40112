import { Router } from 'express'
import {
  getAvailableSlots,
  updateAvailableSlot,
} from '../controllers/availableSlotController.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, getAvailableSlots)
router.put('/:id', authMiddleware, requireRole('admin', 'room_admin'), updateAvailableSlot)

export default router
