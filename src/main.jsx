import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { FxProvider } from './effects/FxContext.jsx'

// Two entry points share this bundle: the website at / and the app at /app/ (app/index.html).
// Each loads only its own code.
const isApp = /\/app\/?$/.test(window.location.pathname.replace(/index\.html$/, ''));
const Page = isApp ? lazy(() => import('./App.jsx')) : lazy(() => import('./Site.jsx'));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FxProvider>
      <Suspense fallback={null}><Page /></Suspense>
    </FxProvider>
  </React.StrictMode>,
)
