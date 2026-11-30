import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // `npm run dev`: forward /api to the local backend, like nginx does in Docker
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
