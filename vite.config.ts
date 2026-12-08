import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
       host: true,
  },
  build: {
    target: 'es2022',
    // three.js 主包体积较大，构建时会给出 chunk 体积提示
    chunkSizeWarningLimit: 1400,
  },
})
