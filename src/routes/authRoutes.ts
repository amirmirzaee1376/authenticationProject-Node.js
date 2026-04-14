import { Router } from 'express'
import {
  registerUser,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  getCurrentUser,
} from '../controllers/authController.ts'
import { authenticateToken } from '../middleware/auth.ts'
import { validateBody } from '../middleware/validation.ts'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './authSchemas.ts'

const router = Router()

router.post('/register', validateBody(registerSchema), registerUser)
router.post('/login', validateBody(loginSchema), loginUser)
router.post('/logout', logoutUser)

router.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  forgotPassword
)

router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  resetPassword
)

router.get('/me', authenticateToken, getCurrentUser)

export default router