import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: mode === 'development' ? '/' : '/lr/',
  plugins: [react()],
  server: {
    port: 5177,
    strictPort: true,
  },
}))
