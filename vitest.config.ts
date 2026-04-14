import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',

    globalSetup: ['./src/tests/setup/globalSetup.ts'],

    clearMocks: true,
    restoreMocks: true,

    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true
      }
    },

    include: ['src/tests/**/*.test.ts'],
  }
})