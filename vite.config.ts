import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  define: {
    // Vercel 환경 변수를 Vite 환경 변수로 전달
    'import.meta.env.VITE_VERCEL_DEPLOYMENT_ID': JSON.stringify(process.env.VERCEL_DEPLOYMENT_ID || process.env.VITE_APP_VERSION || 'local')
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['resources/images/favicon.ico', 'resources/images/apple-touch-icon.png'],
      manifest: {
        name: '연세버스',
        short_name: '연세버스',
        description: '연세버스 v2',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          {
            src: 'resources/images/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'resources/images/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      "@src": path.resolve(__dirname, "./src"),
      "@resources": path.resolve(__dirname, "./public/resources"),
    }
  }
})
