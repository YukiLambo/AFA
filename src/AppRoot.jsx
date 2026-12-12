// Entry of the web app island (src/pages/app/index.astro).
// /app/?ios opens the preview of the Apple-style phone app (sample data, nothing saved).
import React, { Suspense, lazy } from 'react';
import { FxProvider } from './effects/FxContext.jsx';

const isIosPreview = typeof window !== 'undefined' && /[?&]ios\b/.test(window.location.search);
const Page = isIosPreview ? lazy(() => import('./ios/IosApp.jsx')) : lazy(() => import('./App.jsx'));

export default function AppRoot() {
  return (
    <React.StrictMode>
      <FxProvider>
        <Suspense fallback={null}><Page /></Suspense>
      </FxProvider>
    </React.StrictMode>
  );
}
