import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // funciona en cualquier dirección, también en una subcarpeta
  plugins: [react()],
})
