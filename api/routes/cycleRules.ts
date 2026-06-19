import { Router } from 'express'
import {
  getCycleRules,
  createCycleRule,
  generateSlots,
} from '../controllers/cycleRuleController.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, getCycleRules)
router.post('/', authMiddleware, requireRole('admin', 'room_admin'), createCycleRule)
router.post('/:id/generate', authMiddleware, requireRole('admin', 'room_admin'), generateSlots)

export default router
