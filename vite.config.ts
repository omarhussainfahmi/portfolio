import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { setupLocalApi } from './server/local';

export default defineConfig({
  resolve: {
    alias: { '@portfolio-locale': fileURLToPath(new URL('./src/locale', import.meta.url)) },
  },
  plugins: [
    react({ jsxImportSource: '@portfolio-locale' }),
    {
      name: 'portfolio-api',
      configureServer: setupLocalApi,
      configurePreviewServer: setupLocalApi,
    },
  ],
  build: { sourcemap: false },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
