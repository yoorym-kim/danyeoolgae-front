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
      manifest: {
        name: '다녀올개!',
        short_name: '다녀올개',
        description: '외출 영상으로 확인하는 우리 아이 불안지수 리포트',
        lang: 'ko',
        display: 'standalone',
        theme_color: '#fffcf9',
        background_color: '#fffcf9',
        icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
    }),
  ],
  // 작은 글꼴 조각이 CSS에 끼워 넣어져 첫 화면이 무거워지지 않게 한다. 필요한 조각만 따로 받는다.
  build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  server: {
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
  },
})
