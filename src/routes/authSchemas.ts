import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  username: z
    .string()
    .trim()
    .min(3, 'at least 3 character')
    .max(30, 'at most 100 character'),
  password: z
    .string()
    .min(8, 'at least 8 character')
    .max(100, 'at most 100 character'),
  firstName: z.string().trim().min(1).max(50).optional(),
  lastName: z.string().trim().min(1).max(50).optional(),
})

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Email or username is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(100, 'Password must be at most 100 characters long'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
})

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'at least 8 characters ')
    .max(100, 'at most 100 character long'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>