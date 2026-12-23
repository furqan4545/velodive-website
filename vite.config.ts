import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'node:path'
import { blog } from './blog/plugin.ts'

export default defineConfig({
  plugins: [react(), tailwind(), blog()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  build: { assetsInlineLimit: 0 },
})
