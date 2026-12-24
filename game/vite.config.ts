import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor'
          }
          if (id.includes('/src/content/')) {
            return 'curriculum-data'
          }
          if (id.includes('/src/TakkaShop') || id.includes('/src/ShopArt')) {
            return 'shop-ui'
          }
        },
      },
    },
  },
})
