// The A.F.A. mark in 3D glass for the app's opening screen: two glass legs meeting at the top (the "Λ") and three
// glass nodes with coloured cores, white at the top and cyan at the feet. It draws itself like the original logo
// animation (left leg, right leg, then the nodes snap in), turns gently toward the pointer, and on exit
// rises and fades. Soft coloured light sits behind it so the glass has something to refract.
// startGlassLogo(canvas) returns { exit(done), dispose() }, or null when WebGL is unavailable.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function startGlassLogo(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 9.5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // soft light behind the mark (radial gradient sprites), so the transmissive glass picks up colour
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const blob = (color, s, x, y, o) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, -3); m.userData.y = y; scene.add(m); return m;
  };
  const blobs = [blob(0x00c8e6, 7, -1.4, 0.6, 0.5), blob(0x2f6bff, 7, 1.6, -0.6, 0.45), blob(0x8fe9ff, 3.2, 0, 1.4, 0.25)];

  // geometry of the mark (matches the SVG logo: top node at (50,25), feet at (28,72) and (72,72) in a 100 box)
  const k = 0.032, P = (x, y) => new THREE.Vector3((x - 50) * k, (48 - y) * k, 0);
  const top = P(50, 25), left = P(28, 72), right = P(72, 72);
  const logo = new THREE.Group(); scene.add(logo);

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe6fbff, metalness: 0, roughness: 0.06, transmission: 1, thickness: 0.9, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.05, attenuationColor: new THREE.Color(0x6fe3f5), attenuationDistance: 2.2,
    envMapIntensity: 1.4, specularIntensity: 1, iridescence: 0.25, iridescenceIOR: 1.3,
  });
  // a leg is a rounded rod that grows from the top node toward its foot (scale.y animates 0 -> 1)
  const R = 0.16;
  const leg = (to) => {
    const len = top.distanceTo(to);
    const geo = new THREE.CapsuleGeometry(R, len, 12, 32); geo.translate(0, -len / 2, 0);
    const pivot = new THREE.Group(); pivot.position.copy(top);
    pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.clone().sub(top).normalize());
    const m = new THREE.Mesh(geo, glass); pivot.add(m); logo.add(pivot); return pivot;
  };
  const legL = leg(left), legR = leg(right);
  // nodes: a glass shell around a coloured core
  const node = (at, r, core) => {
    const g = new THREE.Group(); g.position.copy(at);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), glass));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.56, 32, 24), new THREE.MeshPhysicalMaterial({ color: core, emissive: core, emissiveIntensity: 0.55, roughness: 0.25, clearcoat: 1 })));
    logo.add(g); return g;
  };
  const nTop = node(top, 0.29, 0xffffff), nL = node(left, 0.25, 0x00e8f8), nR = node(right, 0.25, 0x00e8f8);

  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 4, 5); scene.add(key);
  scene.add(new THREE.AmbientLight(0x9fdcff, 0.25));

  let w = 0, h = 0, baseY = 0, raf = 0, disposed = false, exitAt = -1, exitDone = null;
  const t0 = performance.now();
  const ptr = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
  function resize() {
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
    renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h);
    // keep the mark a comfortable size on tall phones and wide screens alike
    camera.position.z = camera.aspect < 0.8 ? 9.5 / Math.max(0.5, camera.aspect / 0.62) : 9.5;
    camera.updateProjectionMatrix();
    // the canvas fills the screen; the mark sits in the upper part, above the A.F.A. wordmark
    baseY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * 0.3;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);
  const back = (x) => { x = clamp(x, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  function frame(now) {
    raf = 0; if (disposed) return;
    const t = reduce ? 9 : (now - t0) / 1000;
    // draw-in, timed like the original logo: left leg, right leg, then the three nodes
    legL.scale.set(1, Math.max(1e-3, easeOut(t / 1.2)), 1);
    legR.scale.set(1, Math.max(1e-3, easeOut((t - 0.3) / 1.2)), 1);
    [[nTop, 0.8], [nL, 1.0], [nR, 1.2]].forEach(([n, d]) => n.scale.setScalar(Math.max(1e-3, back((t - d) / 0.5))));
    // turn in from the side, then sway slowly and lean toward the pointer
    tilt.x += (ptr.y * 0.25 - tilt.x) * 0.05; tilt.y += (ptr.x * 0.4 - tilt.y) * 0.05;
    const settle = easeOut(t / 1.8);
    logo.rotation.y = (1 - settle) * -0.9 + Math.sin(t * 0.6) * 0.18 * settle + tilt.y;
    logo.rotation.x = Math.sin(t * 0.45) * 0.06 + tilt.x;
    logo.position.y = baseY + Math.sin(t * 0.9) * 0.05;
    blobs.forEach((b) => { b.position.y += (baseY + b.userData.y - b.position.y) * 0.1; });
    blobs[0].position.x = -1.4 + Math.sin(t * 0.3) * 0.5; blobs[1].userData.y = -0.6 + Math.cos(t * 0.25) * 0.5;
    let fade = 1;
    if (exitAt >= 0) {
      const e = clamp((now - exitAt) / 700, 0, 1);
      logo.position.y += easeOut(e) * 0.8; logo.scale.setScalar(1 - e * 0.25); fade = 1 - e;
      if (e >= 1 && exitDone) { const d = exitDone; exitDone = null; d(); }
    }
    canvas.style.opacity = String(fade * easeOut(t / 0.4));
    renderer.render(scene, camera);
    if (!document.hidden && (!reduce || exitAt >= 0)) raf = requestAnimationFrame(frame);
  }
  const onMove = (e) => { ptr.x = (e.clientX / window.innerWidth) * 2 - 1; ptr.y = (e.clientY / window.innerHeight) * 2 - 1; if (reduce && !raf) raf = requestAnimationFrame(frame); };
  const onTouch = (e) => { const p = e.touches[0]; if (p) onMove(p); };
  const onResize = () => { resize(); if (!raf) raf = requestAnimationFrame(frame); };
  const onVis = () => { if (!document.hidden && !raf) raf = requestAnimationFrame(frame); };
  resize();
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(frame);

  return {
    exit(done) { if (exitAt >= 0) return; if (reduce) { done(); return; } exitAt = performance.now(); exitDone = done; if (!raf) raf = requestAnimationFrame(frame); },
    dispose() {
      disposed = true; cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize); window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouch); document.removeEventListener('visibilitychange', onVis);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      glowTex.dispose(); envTex.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
