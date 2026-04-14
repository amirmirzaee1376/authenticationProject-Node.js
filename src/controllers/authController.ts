import type { Request, Response } from 'express'
import { eq, or } from 'drizzle-orm'
import { db } from '../db/connection.ts'
import { users } from '../db/schema.ts'
import { hashPassword, comparePassword } from '../utils/passwords.ts'
import { generateToken } from '../utils/jwt.ts'
import {generateResetToken,hashResetToken} from '../utils/tokenUtils.ts'
import type { AuthenticatedRequest } from '../middleware/auth.ts'
import { isDev } from '../../env.ts'

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { email, username, password, firstName, lastName } = req.body

    const existingUser = await db.query.users.findFirst({
      where: or(eq(users.email, email), eq(users.username, username)),
    })

    if (existingUser) {
      return res.status(409).json({
        error: 'Email/username already exis',
      })
    }

    const hashedPassword = await hashPassword(password)

    const [newUser] = await db
      .insert(users)
      .values({
        email,
        username,
        password: hashedPassword,
        firstName,
        lastName,
      })
      .returning()

    const token = await generateToken({
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      tokenVersion: newUser.tokenVersion,
    })

    return res.status(201).json({
      message: 'Signed up Done',
      user: {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        isVerified: newUser.isVerified,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      },
      token,
    })
  } catch (e) {
    console.error('Register error', e)
    return res.status(500).json({
      error: 'Failed to register user',
    })
  }
}

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body

    const user = await db.query.users.findFirst({
      where: or(eq(users.email, identifier), eq(users.username, identifier)),
    })

    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
      })
    }

    const isValidPassword = await comparePassword(password, user.password)

    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invlid credential',
      })
    }

    const token = await generateToken({id: user.id,
      email: user.email,
      username: user.username,
      tokenVersion: user.tokenVersion,
    })

    return res.status(200).json({
      message: 'Logged in successfully',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    })
  } catch (e) {
    console.error('Login error', e)
    return res.status(500).json({
      error: 'Failed to log in user',
    })
  }
}

export const logoutUser = async (req: Request, res: Response) => {
  try {
    return res.status(200).json({
      message: 'Logged out successfully',
    })
  } catch (e) {
    console.error('Logout error', e)
    return res.status(500).json({
      error: 'Failed to log out user',
    })
  }
}

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body

  try {
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    })

    if (!user) {
      return res.status(200).json({
        message: 'reset token sent',
      })
    }

    const resetToken = generateResetToken()
    const hashedToken = hashResetToken(resetToken)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15)

    await db
      .update(users)
      .set({
        resetPasswordTokenHash: hashedToken,
        resetPasswordTokenExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))

    if (isDev()) {
      console.log('Reset token:', resetToken)

      return res.status(200).json({
        message: 'Password reset token generated successfully',
        resetToken,
      })
    }

    return res.status(200).json({
      message: 'If that email exists, a reset link has been sent',
    })
  } catch (e) {
    console.error('Forgot password error', e)
    return res.status(500).json({
      error: 'Failed to process forgot password request',
    })
  }
}

export const resetPassword = async (req: Request, res: Response) => {
  const { token, password } = req.body

  if (!token || !password) {
    return res.status(400).json({
      error: 'Token and password are required',
    })
  }

  try {
    const hashedToken = hashResetToken(token)

    const user = await db.query.users.findFirst({
      where: eq(users.resetPasswordTokenHash, hashedToken),
    })

    if (!user) {
      return res.status(400).json({
        error: 'Invalid reset token',
      })
    }

    if (
      !user.resetPasswordTokenExpiresAt ||
      user.resetPasswordTokenExpiresAt < new Date()
    ) {
      return res.status(400).json({
        error: 'Reset token has expired',
      })
    }

    const hashedPassword = await hashPassword(password)

    await db.update(users).set({
        password: hashedPassword,
        resetPasswordTokenHash: null,
        resetPasswordTokenExpiresAt: null,
        tokenVersion: user.tokenVersion + 1,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))

    return res.status(200).json({
      message: 'Password successfully reset',
    })
  } catch (e) {
    console.error('Reset password error', e)
    return res.status(500).json({
      error: 'Failed to reset password',
    })
  }
}

export const getCurrentUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Unauthorized',
      })
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, req.user.id),
    })

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
      })
    }

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (e) {
    console.error('Get current user error', e)
    return res.status(500).json({
      error: 'Failed to get current user',
    })
  }
}