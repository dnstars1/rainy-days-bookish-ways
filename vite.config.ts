
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  base: '/rainy-days-bookish-ways/',

  plugins: [
    react(),
                            tailwindcss(),
  ],

  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },

  server: {
    port: 8443,
  },

  preview: {
    port: 8443,
  },

  build: {
    sourcemap: false,
  },
})
