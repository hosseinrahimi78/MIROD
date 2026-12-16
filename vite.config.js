import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  // while developing, calls to /api and photos from /uploads and /thumbs go to the backend (npm run dev inside backend/)
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001',
      '/thumbs': 'http://localhost:3001',
    },
  },
})
