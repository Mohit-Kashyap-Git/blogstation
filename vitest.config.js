import { defineConfig } from 'vitest/config'

// Tests cover plain logic and Redux slices only, so no browser simulation is needed.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})