import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Ẹbí Learn',
        short_name: 'Ẹbí Learn',
        description: 'Learn together, in two languages.',
        display: 'standalone',
        start_url: '/',
        theme_color: '#1F3D2B',
        background_color: '#F7F5F0',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,mp3,m4a,ogg,opus}'],
      },
    }),
  ],
})
