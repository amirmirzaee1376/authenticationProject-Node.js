import request from 'supertest'
import { describe, it, expect, afterEach } from 'vitest'
import { app } from '../server.ts'
import { createTestUser, cleanupDatabase } from './setup/dbHelpers.ts'

describe('Auth Routes', () => {
  afterEach(async () => {
    await cleanupDatabase()
  })

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await request(app).post('/api/auth/register').send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
          firstName: 'Amir',
          lastName: 'Test',
        })
        .expect(201)

      expect(response.body.user).toBeDefined()
      expect(response.body.token).toBeDefined()
      expect(response.body.user.email).toBe('test@example.com')
      expect(response.body.user.username).toBe('testuser')
    })
  })

  describe('POST /api/auth/login', () => {
    it('should login existing user with email', async () => {
      const testUser = await createTestUser()

      const response = await request(app).post('/api/auth/login')
        .send({
          identifier: testUser.user.email,
          password: testUser.rawPassword,
        })
        .expect(200)

      expect(response.body.token).toBeDefined()
      expect(response.body.user.email).toBe(testUser.user.email)
    })

    it('should login existing user with username', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.username,
          password: testUser.rawPassword,
        })
        .expect(200)

      expect(response.body.token).toBeDefined()
      expect(response.body.user.username).toBe(testUser.user.username)
    })
  })

  describe('GET /api/auth/me', () => {it('should return current user when token is valid', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${testUser.token}`)
        .expect(200)

      expect(response.body.user).toBeDefined()
      expect(response.body.user.email).toBe(testUser.user.email)
    })

    it('should return 401 without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401)

      expect(response.body.error).toBeDefined()
    })
  })

  describe('POST /api/auth/forgot-password', () => {
    it('should generate reset token for existing user', async () => {
      const testUser = await createTestUser()

      const response = await request(app)
        .post('/api/auth/forgot-password').send({
          email: testUser.user.email,
        })
        .expect(200)

      expect(response.body.message).toBeDefined()
      expect(response.body.resetToken).toBeDefined()
    })
  })

  describe('POST /api/auth/reset-password', () => {
    it('should reset the password successfully', async () => {
      const testUser = await createTestUser()

      const forgotResponse = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: testUser.user.email,
        })
        .expect(200)

      const resetToken = forgotResponse.body.resetToken

      expect(resetToken).toBeDefined()

      const resetResponse = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken,
          password: 'newpassword123',
        })
        .expect(200)

      expect(resetResponse.body.message).toBe('Password successfully reset')

      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          identifier: testUser.user.email,
          password: 'newpassword123',
        })
        .expect(200)

      expect(loginResponse.body.token).toBeDefined()
      expect(loginResponse.body.user.email).toBe(testUser.user.email)
    })
  })
})