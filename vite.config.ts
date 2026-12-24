import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { importScripts: ['push-sw.js'] }, // 푸시를 받고 누르는 처리. public/push-sw.js
      manifest: {
        name: '다녀올개!',
        short_name: '다녀올개',
        description: '외출 영상으로 확인하는 반려동물 불안지수 리포트',
        lang: 'ko',
        display: 'standalone',
        theme_color: '#f6f0fc',
        background_color: '#f6f0fc',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  // 작은 글꼴 조각이 CSS에 끼워 넣어져 첫 화면이 무거워지지 않게 한다. 필요한 조각만 따로 받는다.
  build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  server: {
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
  },
})
