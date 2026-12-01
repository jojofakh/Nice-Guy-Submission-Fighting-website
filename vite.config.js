import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // GitHub Pages serves the app from /<repository-name>/
  base: '/Nice-Guy-Submission-Fighting-website/',
  server: {
    // Forward /api requests to the Express server (server/server.js) during development.
    proxy: { '/api': `http://localhost:${process.env.API_PORT || 3001}` },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
