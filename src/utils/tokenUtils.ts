import { randomBytes, createHash } from 'crypto'

export const generateResetToken = (): string => {
  return randomBytes(32).toString('hex')
}

export const hashResetToken = (token: string): string => {
  return createHash('sha256').update(token).digest('hex')
}