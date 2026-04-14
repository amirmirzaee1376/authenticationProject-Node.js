import { db } from '../../db/connection.ts'
import { users, type NewUser } from '../../db/schema.ts'
import { hashPassword } from '../../utils/passwords.ts'
import { generateToken } from '../../utils/jwt.ts'

export const createTestUser = async (userData: Partial<NewUser> = {}) => {
  const rawPassword = userData.password ?? 'adminpassword1234'

  const defaultData: NewUser = {
    email: `test-${Date.now()}-${Math.random()}@example.com`,
    username: `testuser-${Date.now()}-${Math.random()}`,
    password: rawPassword,
    firstName: 'Test',
    lastName: 'User',
    isVerified: false,
    resetPasswordTokenHash: null,
    resetPasswordTokenExpiresAt: null,
    tokenVersion: 0,
    ...userData,
  }

  const hashedPassword = await hashPassword(rawPassword)

  const [user] = await db
    .insert(users)
    .values({
      ...defaultData,
      password: hashedPassword,
    })
    .returning()

  const token = await generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
    tokenVersion: user.tokenVersion,
  })

  return {
    user,
    token,
    rawPassword,
  }
}

export const cleanupDatabase = async () => {
  await db.delete(users)
}