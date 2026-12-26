import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  build: { target: 'safari16.4' },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png}'] },
      manifest: {
        name: 'GymHabbit',
        short_name: 'GymHabbit',
        description: 'Ghi tạ và rep theo lịch Push Pull Legs Upper Lower',
        lang: 'vi',
        display: 'standalone',
        background_color: '#131316',
        theme_color: '#131316',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
    coverage: { include: ['src/domain/**'], exclude: ['**/*.test.ts', '**/types.ts'], thresholds: { branches: 90 } },
  },
});
