// The website: Home, Overview, Why A.F.A. and Features (IntroLanding). "Log in" and "Get started" open the
// web app at app/, straight to the log-in screen.
import React from 'react';
import IntroLanding from './components/IntroLanding';

export default function Site() {
  return <IntroLanding onEnter={() => window.location.assign(import.meta.env.BASE_URL + 'app/?login')} />;
}
