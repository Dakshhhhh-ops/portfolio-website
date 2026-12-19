import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Absolute base: pages live at nested paths like /work/ulysses/
  base: '/',
  plugins: [react()],
})
