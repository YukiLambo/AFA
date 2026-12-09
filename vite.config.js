import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Libraries go in their own files: they change rarely, so browsers keep them cached between app updates,
// and they download in parallel with the app code.
const VENDOR_CHUNKS = {
  firebase: ['firebase', '@firebase', 're2js', 'idb', 'tslib'],
  charts: ['recharts', 'd3-', 'victory-vendor', 'lodash', 'react-smooth', 'decimal.js-light', 'fast-equals', 'eventemitter3', 'recharts-scale'],
  react: ['react', 'react-dom', 'scheduler'],
  icons: ['lucide-react'],
};

export default defineConfig({
  plugins: [react()],
  base: '/AFA/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const m = id.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
          if (!m) return undefined;
          const pkg = m[1];
          for (const [chunk, prefixes] of Object.entries(VENDOR_CHUNKS)) {
            if (prefixes.some(p => pkg === p || (p.endsWith('-') ? pkg.startsWith(p) : pkg.startsWith(`${p}/`)))) return chunk;
          }
          return 'vendor';
        },
      },
    },
  },
});
