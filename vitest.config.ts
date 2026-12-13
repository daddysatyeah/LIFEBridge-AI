import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      include: ['server/**/*.ts', 'shared/**/*.ts', 'src/resources.ts'],
      reporter: ['text-summary', 'json-summary'],
    },
  },
})
