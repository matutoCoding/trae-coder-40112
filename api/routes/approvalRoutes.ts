import { Router } from 'express'
import {
  getApprovalRoutes,
  createApprovalRoute,
} from '../controllers/approvalRouteController.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, getApprovalRoutes)
router.post('/', authMiddleware, requireRole('admin'), createApprovalRoute)

export default router
