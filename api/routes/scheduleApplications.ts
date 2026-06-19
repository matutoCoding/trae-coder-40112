import { Router } from 'express'
import {
  createApplication,
  getApplications,
  processApproval,
  getApprovalChain,
} from '../controllers/scheduleApplicationController.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, getApplications)
router.post('/', authMiddleware, createApplication)
router.put('/:id/approval', authMiddleware, processApproval)
router.get('/:id/approval-chain', authMiddleware, getApprovalChain)

export default router
