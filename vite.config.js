import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  base: '/AFA/',
  // the website (index.html) and the app (app/index.html)
  build: { rollupOptions: { input: { site: resolve(__dirname, 'index.html'), app: resolve(__dirname, 'app/index.html') } } },
});
