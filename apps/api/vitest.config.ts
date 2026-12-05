import { defineConfig } from 'vitest/config'
import { TEST_DATABASE_URL } from './test/test-db'

export default defineConfig({
    test: {
        env: { DATABASE_URL: TEST_DATABASE_URL }, // point at test DB
        globalSetup: ['./test/global-setup.ts'],
    },
});