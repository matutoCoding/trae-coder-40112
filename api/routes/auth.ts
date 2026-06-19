import { Router } from 'express'
import {
  register,
  login,
  logout,
  getCurrentUser,
} from '../controllers/authController.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.post('/logout', authMiddleware, logout)
router.get('/me', authMiddleware, getCurrentUser)

export default router
