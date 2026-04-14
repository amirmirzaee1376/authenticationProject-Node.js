import { SignJWT, jwtVerify, type JWTPayload } from 'jose'
import env from '../../env.ts'

export interface JwtPayload extends JWTPayload {
  id: string
  email: string
  username: string
  tokenVersion: number
}

const secretKey = new TextEncoder().encode(env.JWT_SECRET)

export const generateToken = async (
  payload: JwtPayload
): Promise<string> => {
  return await new SignJWT({
    id: payload.id,
    email: payload.email,
    username: payload.username,
    tokenVersion: payload.tokenVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN)
    .sign(secretKey)
}

export const verifyToken = async (token: string): Promise<JwtPayload> => {
  const { payload } = await jwtVerify(token, secretKey)

  return payload as JwtPayload
}
