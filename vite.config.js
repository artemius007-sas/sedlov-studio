import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Tailwind CSS v4 подключается как плагин Vite — tailwind.config.js не нужен.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
