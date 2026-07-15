import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // สำคัญมาก: เปิดให้ Docker Map Port ออกไปข้างนอกได้
    port: 5173
  }
})