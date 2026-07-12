import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // 🔥 THIS FORCES VITE TO UNDERSTAND 'global' 🔥
  define: {
    global: 'window',
  },
})