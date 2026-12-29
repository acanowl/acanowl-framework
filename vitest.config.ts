import { resolve } from 'path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'packages/cli/src'),
      '@acanowl/types': resolve(__dirname, 'packages/types/src/index.ts'),
      '@acanowl/utils': resolve(__dirname, 'packages/utils/src/index.ts')
    }
  },
  test: {
    environment: 'node',
    include: ['packages/**/src/**/*.spec.ts']
  }
})
