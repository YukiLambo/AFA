// A.F.A. is an Astro project.
// - The website (src/pages/*.astro) is static HTML styled with Master CSS + Master UI, with small Svelte islands.
// - The web app (src/pages/app/index.astro) is the React app in src/App.jsx, loaded as one client-only island
//   and styled with Tailwind (src/index.css) plus Master UI's precompiled components.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import svelte from '@astrojs/svelte';
import masterCSS from '@master/css-astro';

// Libraries go in their own files: they change rarely, so browsers keep them cached between app updates.
const VENDOR_CHUNKS = {
  firebase: ['firebase', '@firebase', 're2js', 'idb', 'tslib'],
  charts: ['recharts', 'd3-', 'victory-vendor', 'lodash', 'react-smooth', 'decimal.js-light', 'fast-equals', 'eventemitter3', 'recharts-scale'],
  react: ['react', 'react-dom', 'scheduler'],
  icons: ['lucide-react'],
};

export default defineConfig({
  site: 'https://yukilambo.github.io',
  base: '/AFA/',
  trailingSlash: 'ignore',
  build: { assets: 'assets', inlineStylesheets: 'auto' },
  integrations: [
    react({ include: ['src/**/*.jsx'] }),
    svelte(),
    // Master CSS only scans the website. The app's Tailwind classes (src/App.jsx, src/components, ...) are left alone.
    masterCSS({
      scanner: {
        exclude: ['src/App.jsx', 'src/main.jsx', 'src/Site.jsx', 'src/components/**', 'src/effects/**', 'src/ios/**', 'src/lib/**', 'src/styles/app.tailwind.css', 'research/**', 'scripts/**', 'functions/**', 'docs/**', 'public/**'],
      },
    }),
  ],
  vite: {
    build: {
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const m = id.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
            if (!m) return undefined;
            const pkg = m[1];
            if (pkg === '@firebase/functions' || id.includes('node_modules/firebase/functions')) return undefined;
            for (const [chunk, prefixes] of Object.entries(VENDOR_CHUNKS)) {
              if (prefixes.some(p => pkg === p || (p.endsWith('-') ? pkg.startsWith(p) : pkg.startsWith(`${p}/`)))) return chunk;
            }
            return undefined;
          },
        },
      },
    },
  },
});
