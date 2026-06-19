/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import mediationRoomRoutes from './routes/mediationRooms.js'
import cycleRuleRoutes from './routes/cycleRules.js'
import availableSlotRoutes from './routes/availableSlots.js'
import approvalRouteRoutes from './routes/approvalRoutes.js'
import scheduleApplicationRoutes from './routes/scheduleApplications.js'
import caseRoutes from './routes/cases.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/mediation-rooms', mediationRoomRoutes)
app.use('/api/cycle-rules', cycleRuleRoutes)
app.use('/api/available-slots', availableSlotRoutes)
app.use('/api/approval-routes', approvalRouteRoutes)
app.use('/api/applications', scheduleApplicationRoutes)
app.use('/api/cases', caseRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error('Server Error:', error)
  console.error('Stack:', error.stack)
  res.status(500).json({
    success: false,
    error: error.message || 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
