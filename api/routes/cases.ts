import { Router } from 'express'
import { searchCases } from '../controllers/caseController.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/search', authMiddleware, searchCases)

export default router
