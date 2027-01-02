// The app's opening screen: a minimal dark stage with the A.F.A. mark in 3D glass (src/lib/glassLogo.js),
// the letters A. F. A. rising in one by one, and one button that goes to log in. The marketing pages live on
// the website (IntroLanding), not here. Without WebGL the flat logo is shown instead.
import React, { useEffect, useRef, useState } from 'react';

const css = `
.aps { position: fixed; inset: 0; z-index: 50; background: radial-gradient(120% 80% at 50% 38%, #0c1622 0%, #07090d 62%); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; font-family: "Manrope", "Inter", system-ui, sans-serif; transition: opacity .5s ease; }
.aps.out { opacity: 0; }
.aps canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
.aps .flat { position: absolute; top: 32%; left: 50%; width: 132px; height: 132px; transform: translate(-50%, -50%); }
.aps .aps-copy { position: absolute; left: 0; right: 0; top: 60%; display: flex; flex-direction: column; align-items: center; padding: 0 24px; }
.aps .word { display: flex; gap: .32em; font-weight: 600; font-size: clamp(30px, 7vw, 44px); letter-spacing: .22em; padding-left: .22em; background: linear-gradient(90deg, #ffffff 0%, #d9f8ff 55%, #5fe6f6 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.aps .word span { display: inline-block; opacity: 0; animation: aps-up 1s cubic-bezier(.16,1,.3,1) forwards; }
.aps .sub { margin-top: 14px; font: 500 10.5px/1.6 "JetBrains Mono", ui-monospace, monospace; letter-spacing: .28em; text-transform: uppercase; color: rgba(140, 225, 240, .72); text-align: center; opacity: 0; animation: aps-up 1s ease-out 1.3s forwards; }
.aps .go { margin-top: 44px; display: inline-flex; align-items: center; gap: 14px; height: 50px; padding: 0 28px; border-radius: 999px; border: 1px solid rgba(190, 240, 255, .35); background: rgba(255,255,255,.07); color: #fff; font: 600 13px/1 "Manrope", system-ui, sans-serif; letter-spacing: .04em; cursor: pointer; -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); box-shadow: inset 0 1px 0 rgba(255,255,255,.18); opacity: 0; animation: aps-up 1s ease-out 1.8s forwards; transition: background .2s, border-color .2s; }
.aps .go:hover { background: rgba(255,255,255,.12); border-color: rgba(190, 240, 255, .6); }
.aps .go:focus-visible { outline: 2px solid #5fe6f6; outline-offset: 3px; }
.aps .go svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
@keyframes aps-up { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .aps .word span, .aps .sub, .aps .go { animation: none; opacity: 1; } }
`;

const FlatMark = () => (
  <svg className="flat" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="aps-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0%" stopColor="#00f2fe" /><stop offset="100%" stopColor="#4facfe" /></linearGradient></defs>
    <rect x="2" y="2" width="96" height="96" rx="26" fill="#0a0f1a" stroke="url(#aps-g)" strokeWidth="4" />
    <path d="M27 74 L50 23 L73 74" stroke="url(#aps-g)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx="50" cy="23" r="7.5" fill="#fff" /><circle cx="27" cy="74" r="6" fill="#00f2fe" /><circle cx="73" cy="74" r="6" fill="#00f2fe" />
  </svg>
);

export default function AppSplash({ onEnter }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [flat, setFlat] = useState(false);
  const [out, setOut] = useState(false);

  useEffect(() => {
    let gone = false;
    import('../lib/glassLogo.js').then(({ startGlassLogo }) => {
      if (gone || !canvasRef.current) return;
      const s = startGlassLogo(canvasRef.current);
      if (!s) setFlat(true); else sceneRef.current = s;
    }).catch(() => setFlat(true));
    return () => { gone = true; sceneRef.current?.dispose(); sceneRef.current = null; };
  }, []);

  const enter = () => {
    if (out) return;
    setOut(true);
    const done = () => onEnter && onEnter();
    if (sceneRef.current) sceneRef.current.exit(done); else setTimeout(done, 450);
  };

  return (
    <div className={'aps' + (out ? ' out' : '')} role="dialog" aria-label="Welcome to A.F.A.">
      <style>{css}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      {flat && <FlatMark />}
      <div className="aps-copy">
        <h1 className="word" translate="no" aria-label="A.F.A.">
          {['A.', 'F.', 'A.'].map((s, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${0.9 + i * 0.3}s` }}>{s}</span>)}
        </h1>
        <p className="sub">Automated Financial Assistant</p>
        <button className="go" type="button" onClick={enter}>Get started <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5" /></svg></button>
      </div>
    </div>
  );
}
