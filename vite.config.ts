import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages project site: https://<user>.github.io/japanase-pathway/
// Override with BASE_PATH (must start and end with "/") for other hosts.
const base = process.env.BASE_PATH ?? '/japanase-pathway/';

export default defineConfig({
  base,
  plugins: [
    preact(),
    VitePWA({
      registerType: 'prompt',
      strategies: 'generateSW',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'favicon.svg'],
      manifest: {
        name: 'Nihon Journey',
        short_name: 'Nihon Journey',
        description: 'Learn Japanese through a journey across Japan, offline.',
        lang: 'en',
        start_url: base,
        scope: base,
        id: base,
        display: 'standalone',
        theme_color: '#B23A5A',
        background_color: '#FFFFFF',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webp,ico}'],
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? 'dev') },
  build: { target: 'es2022', sourcemap: false },
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.ts'] },
});
