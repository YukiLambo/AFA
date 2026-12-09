// The website: Home, Overview, Why A.F.A. and Features (Website.jsx). "Log in" and "Use the web app" open the
// web app at app/, straight to the log-in screen.
import React from 'react';
import Website from './components/Website';

export default function Site() {
  return <Website onEnter={() => window.location.assign(import.meta.env.BASE_URL + 'app/?login')} />;
}
