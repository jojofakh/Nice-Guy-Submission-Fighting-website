import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site from /<repository-name>/
  base: '/Nice-Guy-Submission-Fighting-website/',
  server: {
    // Send /api requests to the Express server in server/ during development.
    proxy: { '/api': `http://localhost:${process.env.API_PORT || 3001}` }
  }
});
