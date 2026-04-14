import { db } from '../../db/connection.ts'
import { users } from '../../db/schema.ts'
import { sql } from 'drizzle-orm'

export default async function globalSetup() {
  console.log(' Setting up test database...')

  try {
    await db.execute(sql`TRUNCATE TABLE ${users} RESTART IDENTITY CASCADE`)
    console.log(' Test database is ready')
  } catch (e) {
    console.error('Failed to setup test database', e)
    throw e
  }

  return async () => {
    try {
      await db.execute(sql`TRUNCATE TABLE ${users} RESTART IDENTITY CASCADE`)
      console.log('🧹 Test database cleaned up')
    } catch (e) {
      console.error('❌ Failed to clean test database', e)
      throw e
    }
  }
}