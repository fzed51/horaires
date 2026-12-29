import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Tests d'interface seulement. Les calculs purs restent testés par node --test.
export default defineConfig({
  plugins: [react()],
  test: {
    include: ['test/ui/**/*.test.tsx'],
    environment: 'jsdom',
    setupFiles: ['test/ui/setup.ts'],
    restoreMocks: true,
  },
})
