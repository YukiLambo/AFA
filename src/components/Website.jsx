// The A.F.A. website, in a calm, minimalist style: white and light-grey sections, large plain type,
// real screenshots of the app in thin rounded frames, black pill buttons and quiet text links.
// No glow, gradients or animated backgrounds. Pages: Home, Overview, Why A.F.A., Features (picked by the URL hash).
// The app itself lives at app/ (see Site.jsx): "Log in" goes straight to its sign-in, "Use the web app" to its opening screen.
import React, { useEffect, useState } from 'react';
import { STEPS, PRINCIPLES, COMPARE, GROUPS, LIVE, useLiveQuotes } from './TemplatePages';
import shotOverview from '../assets/app/overview.jpg';
import shotCashflow from '../assets/app/cashflow.jpg';
import shotExpenses from '../assets/app/expenses.jpg';
import shotStocks from '../assets/app/stocks.jpg';
import shotDiversity from '../assets/app/diversity.jpg';
import shotPayoff from '../assets/app/payoff.jpg';
import shotPlanner from '../assets/app/planner.jpg';
import shotPlan from '../assets/app/plan.jpg';
import shotTxns from '../assets/app/txns.jpg';

// The App Store link. Until the iPhone app is live this stays empty and the button reads "Coming soon".
export const APP_STORE_URL = '';

const css = `
.ws { --bg: #ffffff; --alt: #f5f5f7; --ink: #1d1d1f; --mute: #6e6e73; --line: #d2d2d7; --accent: #0a7f78; --up: #1a7f37; --down: #c4314b;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Helvetica Neue", Arial, sans-serif;
  position: fixed; inset: 0; overflow-y: auto; overflow-x: hidden; background: var(--bg); color: var(--ink); font-family: var(--sans); -webkit-font-smoothing: antialiased; z-index: 50; scroll-behavior: smooth; }
.ws *, .ws *::before, .ws *::after { box-sizing: border-box; }
.ws a { color: inherit; }
.ws em { font-style: normal; color: var(--mute); }
.ws h1, .ws h2, .ws h3, .ws p { margin: 0; }

/* top bar */
.ws .nav { position: sticky; top: 0; z-index: 10; height: 52px; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 max(22px, calc((100vw - 1024px) / 2)); background: rgba(255,255,255,0.82); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px); border-bottom: 1px solid rgba(0,0,0,0.08); }
.ws .brand { display: flex; align-items: center; gap: 9px; text-decoration: none; font-weight: 600; font-size: 15px; letter-spacing: 0.06em; }
.ws .brand svg { width: 24px; height: 24px; }
.ws .links { display: flex; gap: 30px; }
.ws .links a { font-size: 12.5px; text-decoration: none; color: #424245; }
.ws .links a:hover, .ws .links a[aria-current] { color: var(--ink); }
.ws .login { font-size: 12.5px; font-weight: 500; text-decoration: none; padding: 7px 14px; border-radius: 999px; background: var(--ink); color: #fff; border: 0; cursor: pointer; }
.ws .menu { display: none; width: 36px; height: 36px; border: 0; background: transparent; cursor: pointer; padding: 0; }
.ws .menu i { display: block; width: 17px; height: 1.5px; margin: 4px auto; background: var(--ink); transition: transform .25s; }
.ws .menu.open i:first-child { transform: translateY(2.75px) rotate(45deg); }
.ws .menu.open i:last-child { transform: translateY(-2.75px) rotate(-45deg); }
.ws .sheet { position: sticky; top: 52px; z-index: 9; display: none; background: rgba(255,255,255,0.97); border-bottom: 1px solid var(--line); padding: 8px 22px 18px; }
.ws .sheet a { display: block; padding: 12px 0; font-size: 22px; font-weight: 600; text-decoration: none; letter-spacing: -0.01em; }

/* sections */
.ws section { padding: 104px 22px; }
.ws .alt { background: var(--alt); }
.ws .wrap { max-width: 980px; margin: 0 auto; }
.ws .center { text-align: center; }
.ws .eyebrow { font-size: 17px; font-weight: 600; color: var(--accent); margin-bottom: 10px; }
.ws .h1 { font-size: clamp(40px, 7vw, 80px); font-weight: 600; line-height: 1.05; letter-spacing: -0.035em; }
.ws .h2 { font-size: clamp(32px, 5vw, 56px); font-weight: 600; line-height: 1.08; letter-spacing: -0.03em; }
.ws .lead { font-size: clamp(19px, 2.2vw, 24px); line-height: 1.4; color: var(--mute); max-width: 680px; margin: 18px auto 0; letter-spacing: -0.01em; }
.ws .lead.left { margin-left: 0; }
.ws .acts { display: flex; justify-content: center; align-items: center; gap: 26px; flex-wrap: wrap; margin-top: 32px; }
.ws .btn { display: inline-flex; align-items: center; gap: 10px; min-height: 46px; padding: 0 24px; border-radius: 999px; background: var(--ink); color: #fff; font: 500 15px/1 var(--sans); text-decoration: none; border: 0; cursor: pointer; }
.ws .btn.soon { cursor: default; }
.ws .btn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; }
.ws .btn .lb { display: flex; flex-direction: column; gap: 3px; text-align: left; }
.ws .btn small { font-size: 10px; letter-spacing: 0.02em; opacity: 0.75; }
.ws .more { font-size: 17px; color: var(--accent); text-decoration: none; background: none; border: 0; padding: 0; cursor: pointer; font-family: var(--sans); }
.ws .more:hover { text-decoration: underline; }
.ws .more::after { content: " \\203A"; }

/* screenshots in a thin frame */
.ws .frame { margin: 0; border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: #fff; }
.ws .frame img { display: block; width: 100%; height: auto; }
.ws .hero-shot { margin-top: 64px; }
.ws .hero { padding-top: 88px; padding-bottom: 0; }
.ws .hero .wrap { max-width: 1080px; }

/* live market row */
.ws .tick { padding: 0 22px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.ws .tick .wrap { display: grid; grid-template-columns: repeat(5, 1fr); }
.ws .tick .it { padding: 18px 0; display: flex; flex-direction: column; gap: 5px; }
.ws .tick .it + .it { padding-left: 20px; border-left: 1px solid var(--line); }
.ws .tick span { font-size: 11px; font-weight: 500; color: var(--mute); letter-spacing: 0.04em; }
.ws .tick strong { font-size: 17px; font-weight: 600; font-variant-numeric: tabular-nums; }
.ws .tick small { font-size: 12px; font-variant-numeric: tabular-nums; }
.ws .tick .up { color: var(--up); } .ws .tick .down { color: var(--down); }

/* numbered steps */
.ws .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 56px; margin-top: 64px; text-align: left; }
.ws .steps .n { font-size: 14px; color: var(--mute); font-variant-numeric: tabular-nums; }
.ws .steps .big { display: block; margin: 14px 0 6px; font-size: 44px; font-weight: 600; letter-spacing: -0.03em; }
.ws .steps .cap { font-size: 13px; color: var(--mute); white-space: nowrap; }
.ws .steps h3 { margin-top: 22px; font-size: 21px; font-weight: 600; letter-spacing: -0.015em; }
.ws .steps p { margin-top: 8px; font-size: 16px; line-height: 1.5; color: #424245; }

/* tiles */
.ws .tiles { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-top: 56px; }
.ws .tile { background: #fff; border-radius: 26px; padding: 40px 40px 0; display: flex; flex-direction: column; overflow: hidden; text-align: left; border: 0; font-family: var(--sans); color: var(--ink); cursor: pointer; }
.ws .alt .tile { background: #fff; }
.ws section:not(.alt) .tile { background: var(--alt); }
.ws .tile .k { font-size: 14px; font-weight: 600; color: var(--accent); }
.ws .tile h3 { margin-top: 8px; font-size: 28px; font-weight: 600; line-height: 1.12; letter-spacing: -0.02em; }
.ws .tile p { margin-top: 10px; font-size: 16px; line-height: 1.45; color: var(--mute); }
.ws .tile .more { margin-top: 14px; font-size: 16px; }
.ws .tile .pic { margin-top: 28px; border: 1px solid var(--line); border-bottom: 0; border-radius: 12px 12px 0 0; overflow: hidden; height: 220px; }
.ws .tile .pic img { width: 100%; height: 100%; object-fit: cover; object-position: left top; display: block; }

/* statement */
.ws .quote { font-size: clamp(28px, 4.2vw, 48px); font-weight: 600; line-height: 1.12; letter-spacing: -0.025em; max-width: 860px; margin: 0 auto; }
.ws .two { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center; }

/* features list */
.ws .feats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 40px; margin-top: 56px; }
.ws .feat { border-top: 1px solid var(--line); padding: 26px 0 30px; }
.ws .feat .st { display: flex; align-items: baseline; gap: 10px; }
.ws .feat .st b { font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
.ws .feat .st span { font-size: 12px; color: var(--mute); white-space: nowrap; line-height: 1.3; }
.ws .feat h3 { margin-top: 14px; font-size: 19px; font-weight: 600; letter-spacing: -0.01em; }
.ws .feat p { margin-top: 8px; font-size: 15px; line-height: 1.5; color: #424245; }
.ws .feat button.more { margin-top: 12px; font-size: 15px; }
.ws .feat button.more::after { content: none; }
.ws .feat .how { margin: 16px 0 0; padding: 18px 20px; border-radius: 14px; background: var(--alt); list-style: none; counter-reset: s; }
.ws .alt .feat .how { background: #fff; }
.ws .feat .how .w { font-size: 12px; color: var(--mute); margin-bottom: 10px; }
.ws .feat .how li { counter-increment: s; display: grid; grid-template-columns: 22px 1fr; gap: 8px; font-size: 14px; line-height: 1.45; padding: 6px 0; color: #424245; }
.ws .feat .how li::before { content: counter(s); font-weight: 600; color: var(--ink); }
.ws .shots { display: grid; grid-template-columns: 1.4fr 1fr; gap: 20px; margin-top: 48px; align-items: start; }
.ws .shots.one { grid-template-columns: 1fr; }

/* principles and comparison */
.ws .prin { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-top: 56px; }
.ws .prin div { background: var(--alt); border-radius: 22px; padding: 34px; }
.ws .prin .k { font-size: 14px; font-weight: 600; color: var(--accent); }
.ws .prin h3 { margin-top: 8px; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
.ws .prin p { margin-top: 10px; font-size: 16px; line-height: 1.5; color: #424245; }
.ws .cmp { width: 100%; border-collapse: collapse; margin-top: 48px; font-size: 15px; text-align: left; }
.ws .cmp th { font-size: 13px; font-weight: 600; color: var(--mute); padding: 0 16px 14px 0; border-bottom: 1px solid var(--line); }
.ws .cmp td { padding: 18px 16px 18px 0; border-bottom: 1px solid var(--line); vertical-align: top; line-height: 1.4; }
.ws .cmp td:first-child { font-weight: 600; }
.ws .cmp td:nth-child(2) { color: var(--mute); }
.ws .cmp th:last-child, .ws .cmp td:last-child { color: var(--accent); }
.ws .cmp th:last-child { color: var(--ink); }

/* footer */
.ws .note { margin-top: 28px; font-size: 12px; color: var(--mute); }
.ws footer { background: var(--alt); padding: 34px 22px 44px; font-size: 12px; color: var(--mute); }
.ws footer .wrap { display: flex; flex-direction: column; gap: 14px; }
.ws footer .fl { display: flex; flex-wrap: wrap; gap: 8px 26px; padding-bottom: 14px; border-bottom: 1px solid var(--line); }
.ws footer a { text-decoration: none; color: #424245; }
.ws footer a:hover { text-decoration: underline; }

@media (max-width: 834px) {
  .ws .links { display: none; }
  .ws .menu { display: block; }
  .ws .sheet.open { display: block; }
  .ws section { padding: 72px 20px; }
  .ws .hero { padding-top: 56px; padding-bottom: 0; }
  .ws .hero .lead { display: none; }
  .ws .hero-shot { margin-top: 44px; }
  .ws .h1 { font-size: clamp(30px, 8.6vw, 44px); }
  .ws .h2 { font-size: clamp(27px, 7.4vw, 40px); }
  .ws .lead { font-size: 17px; }
  .ws .acts { gap: 20px; margin-top: 26px; }
  .ws .tick .wrap { grid-template-columns: repeat(3, 1fr); }
  .ws .tick .it:nth-child(n+4) { display: none; }
  .ws .tick .it + .it { padding-left: 12px; }
  .ws .tick strong { font-size: 14px; }
  .ws .steps, .ws .tiles, .ws .feats, .ws .prin, .ws .two, .ws .shots { grid-template-columns: 1fr; gap: 20px; }
  .ws .steps { gap: 40px; margin-top: 44px; }
  .ws .feats { gap: 0; }
  .ws .tile { padding: 28px 24px 0; border-radius: 22px; }
  .ws .tile h3 { font-size: 23px; }
  .ws .tile .pic { height: 170px; }
  .ws .prin div { padding: 26px; }
  .ws .cmp { font-size: 13.5px; }
  .ws .cmp th:nth-child(2), .ws .cmp td:nth-child(2) { display: none; }
}
@media (prefers-reduced-motion: reduce) { .ws { scroll-behavior: auto; } }
`;

// the A.F.A. icon, the same as the app icon and favicon (flat, no glow)
const Mark = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="ws-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0%" stopColor="#00f2fe" /><stop offset="100%" stopColor="#4facfe" /></linearGradient></defs>
    <rect x="2" y="2" width="96" height="96" rx="26" fill="#0a0f1a" stroke="url(#ws-g)" strokeWidth="4" />
    <path d="M27 74 L50 23 L73 74" stroke="url(#ws-g)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx="50" cy="23" r="7.5" fill="#fff" /><circle cx="27" cy="74" r="6" fill="#00f2fe" /><circle cx="73" cy="74" r="6" fill="#00f2fe" />
  </svg>
);

// labels are written with line breaks for the old cards; here each one sits on one line
const oneLine = (t) => String(t || '').replace(/\s*\n\s*/g, ' ');

const Frame = ({ src, alt, w, h }) => <figure className="frame"><img src={src} alt={alt} width={w} height={h} loading="lazy" /></figure>;

function StoreButton() {
  const icon = <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6" /><path d="M10.5 18.5h3" /></svg>;
  const label = <span className="lb"><small>{APP_STORE_URL ? 'Download on the' : 'Coming soon on the'}</small>App Store</span>;
  return APP_STORE_URL
    ? <a className="btn" href={APP_STORE_URL} target="_blank" rel="noopener">{icon}{label}</a>
    : <span className="btn soon" role="note" aria-label="iPhone app coming soon on the App Store">{icon}{label}</span>;
}

function Ticker() {
  const [q] = useLiveQuotes();
  const fmt = (v, crypto) => (v == null || !Number.isFinite(v) ? '—' : (crypto ? '$' : '') + v.toLocaleString(undefined, { maximumFractionDigits: crypto ? 0 : 2, minimumFractionDigits: crypto ? 0 : 2 }));
  return (
    <div className="tick" aria-label="Markets today">
      <div className="wrap">
        {LIVE.map(({ id, label, crypto }) => {
          const d = q[id] || {};
          return (
            <div className="it" key={id}>
              <span>{label === 'DOW JONES' ? 'Dow Jones' : label === 'NASDAQ' ? 'Nasdaq' : label === 'BITCOIN' ? 'Bitcoin' : label === 'ETHER' ? 'Ether' : label}</span>
              <strong>{fmt(d.price, crypto)}</strong>
              <small className={d.pct < 0 ? 'down' : 'up'}>{Number.isFinite(d.pct) ? `${d.pct > 0 ? '+' : d.pct < 0 ? '−' : ''}${Math.abs(d.pct).toFixed(2)}%` : ' '}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// the four areas of the app, each with one real screen
const AREAS = [
  { k: 'Everyday', title: 'Manage your money.', text: 'Record, review and act on your monthly finances.', pic: shotCashflow, alt: 'Cash flow chart in A.F.A.' },
  { k: 'Investing', title: 'Research, track and practise.', text: 'Stocks, crypto and every other asset you own.', pic: shotStocks, alt: 'Holdings table in A.F.A.' },
  { k: 'Planning', title: 'Plan ahead.', text: 'Long-term wealth, debt, retirement savings and tax.', pic: shotPlanner, alt: 'Wealth planner in A.F.A.' },
  { k: 'Assistant', title: 'Guidance from A.F.A. AI.', text: 'Ask questions and get a plan, with the reasons shown.', pic: shotPlan, alt: 'Personal action plan in A.F.A.' },
];

const SHOTS = {
  Everyday: [[shotCashflow, 'Cash flow chart', 1400, 583], [shotExpenses, 'Expenses per category', 1112, 660]],
  Investing: [[shotStocks, 'Net worth and holdings', 1400, 956], [shotDiversity, 'Portfolio diversity', 1112, 600]],
  Planning: [[shotPayoff, 'Debt payoff plan', 1400, 621], [shotPlanner, 'Wealth planner', 1400, 714]],
  Assistant: [[shotPlan, 'Personal action plan', 1400, 640]],
};

function Feature({ f }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="feat">
      <div className="st"><b>{f.stat}</b><span>{oneLine(f.label)}</span></div>
      <h3>{f.title}</h3>
      <p>{f.text}</p>
      {f.how && <button className="more" type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? 'Hide steps' : 'How it works +'}</button>}
      {open && <ol className="how"><div className="w">In the app: {f.where}</div>{f.how.map((h, i) => <li key={i}>{h}</li>)}</ol>}
    </article>
  );
}

const PAGES = ['home', 'overview', 'why-afa', 'features'];
const pageFromHash = () => { const h = window.location.hash.replace('#', '').split('/')[0]; return PAGES.includes(h) ? h : 'home'; };

export default function Website({ onEnter, onOpenApp }) {
  const [page, setPage] = useState(pageFromHash);
  const [menu, setMenu] = useState(false);
  const scroller = React.useRef(null);
  useEffect(() => {
    const on = () => { setPage(pageFromHash()); setMenu(false); scroller.current?.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', on); window.addEventListener('popstate', on);
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('popstate', on); };
  }, []);
  const toFeature = (k) => { setPage('features'); if (window.location.hash !== '#features') history.pushState(null, '', '#features'); setTimeout(() => document.getElementById('f-' + k.toLowerCase())?.scrollIntoView({ block: 'start' }), 60); };
  const cur = (p) => (page === p ? 'page' : undefined);
  const enter = () => onEnter && onEnter();
  const nav = [['home', 'Home', '#'], ['overview', 'Overview', '#overview'], ['why-afa', 'Why A.F.A.', '#why-afa'], ['features', 'Features', '#features']];
  // every page link (top bar, menu, footer) opens that page at its top, even when it is the page already showing
  const toTop = () => scroller.current?.scrollTo({ top: 0, behavior: 'instant' });
  const go = (id) => (e) => {
    e.preventDefault(); setPage(id); setMenu(false); toTop();
    const hash = id === 'home' ? '' : '#' + id;
    if (window.location.hash !== hash) history.pushState(null, '', hash || window.location.pathname + window.location.search);
  };

  const closing = (title) => (
    <section className="center">
      <div className="wrap">
        <h2 className="h2">{title}</h2>
        <p className="lead">Free to start. Your records stay in your own account.</p>
        <div className="acts"><StoreButton /><button className="more" type="button" onClick={() => (onOpenApp || enter)()}>Use the web app</button></div>
      </div>
    </section>
  );

  return (
    <div className="ws" ref={scroller}>
      <style>{css}</style>
      <header className="nav">
        <a className="brand" href="#" onClick={go('home')} translate="no" aria-label="A.F.A. home"><Mark />A.F.A.</a>
        <nav className="links" aria-label="Main">{nav.slice(1).map(([id, label, href]) => <a key={id} href={href} onClick={go(id)} aria-current={cur(id)}>{label}</a>)}</nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="login" type="button" onClick={enter}>Log in</button>
          <button className={'menu' + (menu ? ' open' : '')} type="button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}><i /><i /></button>
        </div>
      </header>
      <nav className={'sheet' + (menu ? ' open' : '')} aria-label="Pages" aria-hidden={!menu}>
        {nav.map(([id, label, href]) => <a key={id} href={href} onClick={go(id)} aria-current={cur(id)} tabIndex={menu ? 0 : -1}>{label}</a>)}
      </nav>

      {page === 'home' && <main>
        <section className="hero center">
          <div className="wrap">
            <p className="eyebrow">A.F.A.</p>
            <h1 className="h1">Your Personal Financial Assistant.</h1>
            <p className="lead">Track what you earn and spend, see how healthy your finances are, and get a clear next step every month.</p>
            <div className="acts"><StoreButton /><a className="more" href="#overview" onClick={go('overview')}>See how it works</a></div>
            <div className="hero-shot"><Frame src={shotOverview} alt="The A.F.A. dashboard: next step, balances, cash flow and budget score" w={1400} h={759} /></div>
          </div>
        </section>
        <section style={{ padding: '56px 0 0' }}><Ticker /></section>

        <section className="center">
          <div className="wrap">
            <h2 className="h2">Three steps. <em>Every month.</em></h2>
            <p className="lead">From your first record to a plan you can act on.</p>
            <div className="steps">
              {STEPS.map((s, i) => <div key={s.title}><span className="n">0{i + 1}</span><b className="big">{s.stat}</b><span className="cap">{oneLine(s.label)}</span><h3>{s.title}</h3><p>{s.text}</p></div>)}
            </div>
          </div>
        </section>

        <section className="alt center">
          <div className="wrap">
            <h2 className="h2">Four areas. <em>One assistant.</em></h2>
            <div className="tiles">
              {AREAS.map((a) => (
                <button className="tile" type="button" key={a.k} onClick={() => toFeature(a.k)}>
                  <span className="k">{a.k}</span><h3>{a.title}</h3><p>{a.text}</p><span className="more">Learn more</span>
                  <div className="pic"><img src={a.pic} alt={a.alt} loading="lazy" /></div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section>
          <div className="wrap two">
            <div><h2 className="h2">Money is personal. <em>Your plan should be too.</em></h2><p className="lead left">A.F.A. learns from what you record and updates your priorities as your finances change. Every number links to the detail behind it.</p><div className="acts" style={{ justifyContent: 'flex-start' }}><a className="more" href="#why-afa" onClick={go('why-afa')}>Why people choose A.F.A.</a></div></div>
            <Frame src={shotTxns} alt="Transaction history in A.F.A." w={1400} h={483} />
          </div>
        </section>

        <div className="alt">{closing(<>Your future self <em>will thank you.</em></>)}</div>
      </main>}

      {page === 'overview' && <main>
        <section className="hero center">
          <div className="wrap">
            <p className="eyebrow">Overview</p>
            <h1 className="h1">Your whole money life, <em>on one screen.</em></h1>
            <p className="lead">See where every dollar goes, how healthy your finances are and exactly what to do next.</p>
            <div className="hero-shot"><Frame src={shotOverview} alt="The A.F.A. dashboard" w={1400} h={759} /></div>
          </div>
        </section>
        <section>
          <div className="wrap">
            <h2 className="h2">How it works.</h2>
            <div className="feats">{STEPS.map((s) => <Feature key={s.title} f={s} />)}</div>
          </div>
        </section>
        <section className="alt center">
          <div className="wrap">
            <h2 className="h2">Four areas. <em>One assistant.</em></h2>
            <p className="lead">Everything A.F.A. does, grouped the way you think about money.</p>
            <div className="tiles">
              {AREAS.map((a, i) => (
                <button className="tile" type="button" key={a.k} onClick={() => toFeature(a.k)}>
                  <span className="k">{GROUPS[i].items.length} tools</span><h3>{a.title}</h3><p>{GROUPS[i].items.map((x) => x.title).join(' · ')}</p><span className="more">See these features</span>
                  <div className="pic"><img src={a.pic} alt={a.alt} loading="lazy" /></div>
                </button>
              ))}
            </div>
            <p className="note">Screens show a sample account. A.F.A. provides educational information, not licensed financial advice.</p>
          </div>
        </section>
        {closing(<>Your future self <em>will thank you.</em></>)}
      </main>}

      {page === 'why-afa' && <main>
        <section className="hero center" style={{ paddingBottom: 40 }}>
          <div className="wrap">
            <p className="eyebrow">Why A.F.A.</p>
            <h1 className="h1">Designed around how you <em>actually manage money.</em></h1>
            <p className="lead">Budgeting apps stop at charts. A.F.A. connects your spending, savings, tax and investments, and tells you what to do next.</p>
          </div>
        </section>
        <section style={{ paddingTop: 40 }}>
          <div className="wrap">
            <div className="prin">{PRINCIPLES.map((p) => <div key={p.title}><span className="k">{p.tag}</span><h3>{p.title}</h3><p>{p.text}</p></div>)}</div>
          </div>
        </section>
        <section className="alt">
          <div className="wrap">
            <h2 className="h2">How A.F.A. <em>compares.</em></h2>
            <table className="cmp">
              <thead><tr><th>Capability</th><th>Typical budgeting app</th><th>A.F.A.</th></tr></thead>
              <tbody>{COMPARE.map(([k, no, yes]) => <tr key={k}><td>{k}</td><td>{no}</td><td>{yes}</td></tr>)}</tbody>
            </table>
            <p className="note">A.F.A. provides educational information and examples. It is not licensed investment advice.</p>
          </div>
        </section>
        {closing(<>Built for the way <em>you manage money.</em></>)}
      </main>}

      {page === 'features' && <main>
        <section className="hero center" style={{ paddingBottom: 24 }}>
          <div className="wrap">
            <p className="eyebrow">Features</p>
            <h1 className="h1">Everything in <em>one app.</em></h1>
            <p className="lead">Everyday budgeting, long-term planning and investment research, in a single assistant.</p>
          </div>
        </section>
        {GROUPS.map((g, gi) => (
          <section key={g.kicker} id={'f-' + g.kicker.toLowerCase()} className={gi % 2 ? 'alt' : ''} style={{ scrollMarginTop: 52 }}>
            <div className="wrap">
              <p className="eyebrow">{g.kicker}</p>
              <h2 className="h2">{g.title}</h2>
              <p className="lead left">{g.text}</p>
              <div className={'shots' + (SHOTS[g.kicker].length === 1 ? ' one' : '')}>{SHOTS[g.kicker].map(([src, alt, w, h]) => <Frame key={alt} src={src} alt={alt + ' in A.F.A.'} w={w} h={h} />)}</div>
              <div className="feats">{g.items.map((f) => <Feature key={f.title} f={f} />)}</div>
            </div>
          </section>
        ))}
        {closing(<>See every feature <em>with your own numbers.</em></>)}
      </main>}

      <footer>
        <div className="wrap">
          <div className="fl">{nav.map(([id, label, href]) => <a key={id} href={href} onClick={go(id)}>{label}</a>)}<a href="#" onClick={(e) => { e.preventDefault(); enter(); }}>Log in</a></div>
          <p>A.F.A. provides educational information, not licensed financial advice. Screens show a sample account.</p>
          <p>© {new Date().getFullYear()} A.F.A. Automated Financial Assistant.</p>
        </div>
      </footer>
    </div>
  );
}
