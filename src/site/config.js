// Website settings.
// The App Store link. Until the iPhone app is live this stays empty and the button reads "Coming soon".
export const APP_STORE_URL = '';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** A link inside the site, with the GitHub Pages base path (/AFA) in front. */
export const url = (path = '/') => BASE + (path.startsWith('/') ? path : '/' + path);

export const NAV = [
  { href: '/overview/', label: 'Overview' },
  { href: '/why-afa/', label: 'Why A.F.A.' },
  { href: '/features/', label: 'Features' },
];

// "Log in" opens the app straight on its sign-in; "Use the web app" opens its opening screen.
export const LOGIN = url('/app/?login');
export const WEB_APP = url('/app/');
