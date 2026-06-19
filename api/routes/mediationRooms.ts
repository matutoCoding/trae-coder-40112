import { Router } from 'express'
import {
  getMediationRooms,
  createMediationRoom,
  updateMediationRoom,
  deleteMediationRoom,
} from '../controllers/mediationRoomController.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, getMediationRooms)
router.post('/', authMiddleware, requireRole('admin', 'room_admin'), createMediationRoom)
router.put('/:id', authMiddleware, requireRole('admin', 'room_admin'), updateMediationRoom)
router.delete('/:id', authMiddleware, requireRole('admin', 'room_admin'), deleteMediationRoom)

export default router
