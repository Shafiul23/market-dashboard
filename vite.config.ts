import { getThemeScript } from '@shafiul23/atoms'
import { themeOptions } from './src/theme.ts'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'atoms-theme',
      transformIndexHtml() {
        return [{ tag: 'script', children: getThemeScript(themeOptions), injectTo: 'head' as const }]
      },
    },
  ],
  test: {
    setupFiles: ['./src/test/setup.ts'],
  },
})
