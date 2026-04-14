import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  uuid,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  username: text('username').notNull().unique(),
  password: text('password').notNull(),
  firstName: text('firstname'),
  lastName: text('lastname'),
  isVerified: boolean('is]verified').notNull().default(false),
  resetPasswordTokenHash: text('reset_password_tokenhash'),
  resetPasswordTokenExpiresAt: timestamp('reset_passwordtoken_expires_at', {
    withTimezone: true,
  }),
  tokenVersion: integer('token_version').notNull().default(0),
  createdAt: timestamp('createdat', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updatedat', { withTimezone: true }).notNull().defaultNow(),
})

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert