// The website: Home, Overview, Why A.F.A. and Features (Website.jsx). "Log in" opens the web app at app/ straight
// on its log-in screen; "Use the web app" opens it on its own opening screen (the glass logo).
import React from 'react';
import Website from './components/Website';

export default function Site() {
  const app = import.meta.env.BASE_URL + 'app/';
  return <Website onEnter={() => window.location.assign(app + '?login')} onOpenApp={() => window.location.assign(app)} />;
}
