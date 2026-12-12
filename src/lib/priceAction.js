import { atr, rsi } from './indicators.js';
import { roundTripPct } from './tradingCosts.js';
// Price action on daily bars, following the methods in three trading books Yuki supplied (summarised, not copied,
// in src/lib/knowledge/priceActionBooks.js):
//   - Frank Miller, "Secrets on Reversal Trading": swing structure (higher highs / higher lows), key support and
//     resistance zones, and the three market-structure conditions for a reversal ("3MS"): (1) the trend fails to
//     make a new extreme, (2) price breaks the last swing point of the old trend (the neckline), (3) two swings
//     in the new direction, the second holding beyond the broken level. Enter on the retest, stop beyond the
//     structure, target the next key zone, reward-to-risk of at least 2 (ideally 3).
//   - ICT (Inner Circle Trader) notes: dealing range, premium / discount around equilibrium (50%), the optimal
//     trade entry zone (62–79% retracement), fair value gaps, order blocks, liquidity pools (old and equal highs
//     and lows), liquidity sweeps ("turtle soup"), market structure shifts with displacement, and higher-timeframe
//     (weekly) alignment.
//   - Brian Hale, "The Only Technical Analysis Book You Will Ever Need": trend by structure, trendline breaks,
//     volume RSI and volume-confirmed breakouts.
// The books were written mostly for forex and intraday charts. Here everything runs on daily bars (and weekly bars
// built from them), and nothing on day t uses data after day t: a swing point is only known k bars after it forms.
// research/price_action.mjs measures what each state and setup was actually followed by (PA_EVIDENCE below).

const K = 3;            // daily swing: a high above the 3 bars on each side (known 3 bars later)
const MIN_MOVE = 1.0;   // swings closer than 1 ATR to the previous opposite swing are noise
const LOOK = 60;        // how many bars a fair value gap, order block or old high/low stays relevant
const WK = 2;           // weekly swing: 2 weeks on each side

const sgn = (x) => (x > 0 ? 1 : x < 0 ? -1 : 0);

// Weekly bars from daily rows (week = Monday-based calendar week), with the index of the last daily row in each week
function weeklyBars(rows) {
  const out = [];
  let cur = null, key = '';
  rows.forEach((r, i) => {
    const d = new Date(`${r.date}T00:00:00Z`);
    const monday = new Date(d); monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const k = monday.toISOString().slice(0, 10);
    if (k !== key) { if (cur) out.push(cur); key = k; cur = { open: r.open, high: r.high, low: r.low, close: r.close, end: i }; }
    else { cur.high = Math.max(cur.high, r.high); cur.low = Math.min(cur.low, r.low); cur.close = r.close; cur.end = i; }
  });
  if (cur) out.push(cur);
  return out;
}

// Volume RSI: RSI computed on volume of up days versus volume of down days (above 50 = buying volume dominates)
function volumeRsi(rows, n = 14) {
  const out = new Array(rows.length).fill(null);
  let up = 0, dn = 0;
  for (let i = 1; i < rows.length; i++) {
    const v = rows[i].volume || 0, d = rows[i].close - rows[i - 1].close;
    const u = d > 0 ? v : 0, w = d < 0 ? v : 0;
    if (i <= n) { up += u / n; dn += w / n; } else { up = (up * (n - 1) + u) / n; dn = (dn * (n - 1) + w) / n; }
    if (i >= n) out[i] = up + dn > 0 ? (100 * up) / (up + dn) : 50;
  }
  return out;
}

// Key support / resistance zones: swing prices that cluster within 0.6 ATR (a zone at most 1.5 ATR wide). Miller's
// "key" levels are ones the market has reacted to repeatedly on higher timeframes: here 3+ touches, or 2+ touches
// including a weekly swing.
function buildZones(points, atrNow, price) {
  const pts = points.slice().sort((a, b) => a.price - b.price);
  const zones = [];
  for (const p of pts) {
    const z = zones[zones.length - 1];
    if (z && p.price - z.hi <= 0.6 * atrNow && p.price - z.lo <= 1.5 * atrNow) { z.hi = Math.max(z.hi, p.price); z.lo = Math.min(z.lo, p.price); z.touches += 1; z.weekly ||= !!p.weekly; z.last = Math.max(z.last, p.j); }
    else zones.push({ lo: p.price, hi: p.price, touches: 1, weekly: !!p.weekly, last: p.j });
  }
  return zones.map(z => ({ ...z, mid: (z.lo + z.hi) / 2, key: z.touches >= 3 || (z.weekly && z.touches >= 2), side: (z.lo + z.hi) / 2 < price ? 'support' : 'resistance' }));
}

/**
 * Runs the price-action analysis bar by bar.
 * @param rows daily OHLCV, oldest first
 * @param opts.everyDay true → also return the active states and setup for every day (research)
 * @param opts.market 'HK' | 'US' for trading costs in the setup
 * @returns { states: string[][] | null, setups: (object|null)[] | null, last: detailed snapshot of the final day }
 */
export function analyzePriceAction(rows, { everyDay = false, market = null, from = 0 } = {}) {
  const n = rows.length;
  if (n < 120) return null;
  const H = rows.map(r => r.high), L = rows.map(r => r.low), C = rows.map(r => r.close), O = rows.map(r => r.open), V = rows.map(r => r.volume || 0);
  const A = atr(rows);
  const vr = volumeRsi(rows);
  const v20 = []; { let s = 0; for (let i = 0; i < n; i++) { s += V[i]; if (i >= 20) s -= V[i - 20]; v20.push(i >= 19 ? s / 20 : null); } }

  // weekly structure (only completed weeks count)
  const W = weeklyBars(rows);
  const wSw = []; // { type, price, w, known (daily index when confirmed) }
  for (let w = WK; w + WK < W.length; w++) {
    const hi = W[w].high, lo = W[w].low;
    let isH = true, isL = true;
    for (let d = 1; d <= WK; d++) { if (!(hi > W[w - d].high && hi >= W[w + d].high)) isH = false; if (!(lo < W[w - d].low && lo <= W[w + d].low)) isL = false; }
    const known = W[w + WK].end + 1; // week w+WK must be complete: known from the next trading day
    if (isH) wSw.push({ type: 'H', price: hi, w, known, j: W[w].end });
    if (isL) wSw.push({ type: 'L', price: lo, w, known, j: W[w].end });
  }
  wSw.sort((a, b) => a.known - b.known);

  const swings = [];        // alternating daily swings known so far: { type, j, price }
  const minor = [];         // all daily fractals (k = 2) known so far: { type, j, price, taken }
  const fvgs = [];          // { dir, j, top, bottom, filled }
  const obs = [];           // { dir, j, high, low, mean, broken, touched }
  const weekly = [];        // weekly swings known so far
  let wPtr = 0;
  const statesOut = everyDay ? new Array(n).fill(null) : null;
  const setupsOut = everyDay ? new Array(n).fill(null) : null;
  let lastSweep = { bull: -99, bear: -99 };
  let breakBull = null, breakBear = null; // last neckline break (stage 2) per direction
  let snapshot = null;

  const addSwing = (s, a) => {
    const last = swings[swings.length - 1];
    if (!last) { swings.push(s); return; }
    if (last.type === s.type) { if ((s.type === 'H' && s.price > last.price) || (s.type === 'L' && s.price < last.price)) swings[swings.length - 1] = s; return; }
    if (Math.abs(s.price - last.price) >= MIN_MOVE * a) swings.push(s);
  };
  const trendOf = (list) => {
    const hs = list.filter(s => s.type === 'H').slice(-2), ls = list.filter(s => s.type === 'L').slice(-3);
    if (hs.length < 2 || ls.length < 3) return 0;
    // Miller: an uptrend needs at least one higher high and two higher lows (mirror for a downtrend)
    return hs[1].price > hs[0].price && ls[2].price > ls[1].price && ls[1].price > ls[0].price ? 1 : 0;
  };
  const trendDown = (list) => {
    const hs = list.filter(s => s.type === 'H').slice(-3), ls = list.filter(s => s.type === 'L').slice(-2);
    return hs.length >= 3 && ls.length >= 2 && hs[2].price < hs[1].price && hs[1].price < hs[0].price && ls[1].price < ls[0].price;
  };
  const weeklyTrend = () => {
    const hs = weekly.filter(s => s.type === 'H').slice(-2), ls = weekly.filter(s => s.type === 'L').slice(-2);
    if (hs.length < 2 || ls.length < 2) return 0;
    if (hs[1].price > hs[0].price && ls[1].price > ls[0].price) return 1;
    if (hs[1].price < hs[0].price && ls[1].price < ls[0].price) return -1;
    return 0;
  };

  // Miller's reversal ("3MS") from the tail of the swing list. dir = +1 bullish (down → up), −1 bearish.
  // Returns the stage reached (0–3) and the reference swings.
  const threeMS = (dir, t) => {
    const s = swings; const m = s.length;
    const isExt = (x) => (dir > 0 ? x.type === 'L' : x.type === 'H');
    const beyond = (a, b) => (dir > 0 ? a < b : a > b); // a is a more extreme point than b in the old trend's direction
    // look for the old-trend extreme E among the last 7 swings
    for (let e = m - 1; e >= Math.max(1, m - 7); e--) {
      const E = s[e]; if (!isExt(E)) continue;
      const prevSame = s.slice(0, e).reverse().find(isExt);
      if (!prevSame || !beyond(E.price, prevSame.price)) continue; // E must extend the old trend (a new low / high)
      const X1 = s[e + 1]; if (!X1) return { stage: 0 };
      const R1 = s[e + 2]; // first swing back towards E
      if (!R1) {
        // price may already be heading back: stage 1 counts only once that swing is confirmed
        return { stage: 0, E };
      }
      if (beyond(R1.price, E.price)) continue; // made a new extreme: no failure yet
      // stage 1: failure to extend; stage 2: a close through X1 after R1; stage 3: a second swing R2 that holds X1
      let brokeAt = -1;
      for (let i = R1.j + 1; i <= t; i++) if (dir > 0 ? C[i] > X1.price : C[i] < X1.price) { brokeAt = i; break; }
      if (brokeAt < 0) {
        const invalid = (() => { for (let i = R1.j + 1; i <= t; i++) if (dir > 0 ? C[i] < E.price : C[i] > E.price) return true; return false; })();
        return invalid ? { stage: 0 } : { stage: 1, E, X1, R1 };
      }
      const R2 = s.slice(e + 3).find(x => isExt(x) && x.j > brokeAt);
      const tol = 0.25 * (A[t] || 0);
      if (R2) {
        const holds = dir > 0 ? R2.price >= X1.price - tol && R2.price > R1.price - tol : R2.price <= X1.price + tol && R2.price < R1.price + tol;
        const lost = (() => { for (let i = R2.j + 1; i <= t; i++) if (dir > 0 ? C[i] < R2.price : C[i] > R2.price) return true; return false; })();
        if (holds && !lost) return { stage: 3, E, X1, R1, R2, brokeAt };
        return { stage: 0 };
      }
      const lost = (() => { for (let i = brokeAt; i <= t; i++) if (dir > 0 ? C[i] < R1.price : C[i] > R1.price) return true; return false; })();
      return lost ? { stage: 0 } : { stage: 2, E, X1, R1, brokeAt };
    }
    return { stage: 0 };
  };

  const zonesAt = (t) => {
    const a = A[t] || 0;
    const pts = swings.filter(s => s.j >= t - 500).map(s => ({ price: s.price, j: s.j }));
    weekly.filter(s => s.j >= t - 750).forEach(s => pts.push({ price: s.price, j: s.j, weekly: true }));
    return buildZones(pts, a, C[t]);
  };
  // Was the trend extreme E at a key zone built from levels that existed BEFORE it? (E itself is not a touch.)
  const zoneCache = new Map();
  const extremeAtKey = (E, t) => {
    if (zoneCache.has(E.j)) return zoneCache.get(E.j);
    const a = A[E.j] || A[t] || 0;
    const pts = swings.filter(s => s.j < E.j - K && s.j >= E.j - 500).map(s => ({ price: s.price, j: s.j }));
    weekly.filter(s => s.j < E.j - K && s.j >= E.j - 750).forEach(s => pts.push({ price: s.price, j: s.j, weekly: true }));
    const key = buildZones(pts, a, C[E.j]).some(z => z.key && E.price >= z.lo - 0.5 * a && E.price <= z.hi + 0.5 * a);
    zoneCache.set(E.j, key);
    return key;
  };

  for (let t = 1; t < n; t++) {
    const a = A[t] || (H[t] - L[t]);
    // 1. newly confirmed swings and weekly swings
    const j = t - K;
    if (j >= K) {
      let isH = true, isL = true;
      for (let d = 1; d <= K; d++) { if (!(H[j] > H[j - d] && H[j] >= H[j + d])) isH = false; if (!(L[j] < L[j - d] && L[j] <= L[j + d])) isL = false; }
      if (isH) addSwing({ type: 'H', j, price: H[j] }, A[j] || a);
      if (isL) addSwing({ type: 'L', j, price: L[j] }, A[j] || a);
    }
    const jm = t - 2;
    if (jm >= 2) {
      if (H[jm] > H[jm - 1] && H[jm] > H[jm - 2] && H[jm] >= H[jm + 1] && H[jm] >= H[jm + 2]) minor.push({ type: 'H', j: jm, price: H[jm], taken: false });
      if (L[jm] < L[jm - 1] && L[jm] < L[jm - 2] && L[jm] <= L[jm + 1] && L[jm] <= L[jm + 2]) minor.push({ type: 'L', j: jm, price: L[jm], taken: false });
    }
    while (wPtr < wSw.length && wSw[wPtr].known <= t) weekly.push(wSw[wPtr++]);

    // 2. fair value gap completed at bar t (three-bar gap), displacement in the middle bar
    if (t >= 2 && A[t]) {
      if (L[t] > H[t - 2] && L[t] - H[t - 2] >= 0.25 * a) fvgs.push({ dir: 1, j: t, top: L[t], bottom: H[t - 2], filled: false, touched: false });
      if (H[t] < L[t - 2] && L[t - 2] - H[t] >= 0.25 * a) fvgs.push({ dir: -1, j: t, top: L[t - 2], bottom: H[t], filled: false, touched: false });
    }

    // 3. order blocks: a close through the latest swing high (low) with a displacement candle marks the last
    //    opposite-colour candle before the move as the order block
    const lastH = [...swings].reverse().find(s => s.type === 'H'), lastL = [...swings].reverse().find(s => s.type === 'L');
    const body = Math.abs(C[t] - O[t]);
    if (lastH && C[t] > lastH.price && C[t - 1] <= lastH.price && body >= 1.0 * a) {
      for (let b = t - 1; b >= Math.max(0, t - 10); b--) if (C[b] < O[b]) { obs.push({ dir: 1, j: b, at: t, high: Math.max(O[b], C[b]), low: L[b], mean: (O[b] + C[b]) / 2, broken: false, touched: false }); break; }
    }
    if (lastL && C[t] < lastL.price && C[t - 1] >= lastL.price && body >= 1.0 * a) {
      for (let b = t - 1; b >= Math.max(0, t - 10); b--) if (C[b] > O[b]) { obs.push({ dir: -1, j: b, at: t, high: H[b], low: Math.min(O[b], C[b]), mean: (O[b] + C[b]) / 2, broken: false, touched: false }); break; }
    }

    if (t % 50 === 0) { // forget levels too old to matter
      const keep = (x) => t - x.j <= 260;
      for (const arr of [minor, fvgs, obs]) { const k = arr.filter(keep); arr.length = 0; arr.push(...k); }
    }
    if (t < Math.max(from, 260)) continue; // need history before reporting states
    const S = [];
    const add = (k) => S.push(k);

    // ---- structure (Miller / Hale) ----
    const tr = trendOf(swings), trDn = trendDown(swings);
    const dTrend = tr === 1 ? 1 : trDn ? -1 : 0;
    if (dTrend === 1) add('structUp'); else if (dTrend === -1) add('structDown'); else add('structRange');
    const wTrend = weeklyTrend();
    if (wTrend === 1) add('weeklyUp'); else if (wTrend === -1) add('weeklyDown');
    if (wTrend === 1 && dTrend === 1) add('alignedUp');
    if (wTrend === -1 && dTrend === -1) add('alignedDown');

    let zones = null;
    const bull = threeMS(1, t), bear = threeMS(-1, t);
    const needZones = bull.stage > 0 || bear.stage > 0;
    if (needZones || t === n - 1) zones = zonesAt(t);
    if (bull.stage >= 1) {
      const key = extremeAtKey(bull.E, t);
      if (bull.stage === 1) add(key ? 'msBull1Key' : 'msBull1');
      if (bull.stage === 2 && t - bull.brokeAt <= 10) add(key ? 'msBull2Key' : 'msBull2');
      if (bull.stage === 3 && t - bull.R2.j - K <= 5) add(key ? 'msBull3Key' : 'msBull3');
      if (bull.stage === 2 && bull.brokeAt === t) breakBull = { t, key };
    }
    if (bear.stage >= 1) {
      const key = extremeAtKey(bear.E, t);
      if (bear.stage === 1) add(key ? 'msBear1Key' : 'msBear1');
      if (bear.stage === 2 && t - bear.brokeAt <= 10) add(key ? 'msBear2Key' : 'msBear2');
      if (bear.stage === 3 && t - bear.R2.j - K <= 5) add(key ? 'msBear3Key' : 'msBear3');
      if (bear.stage === 2 && bear.brokeAt === t) breakBear = { t, key };
    }

    // ---- candles at key zones (Miller: a pattern counts only at a key level) ----
    const rng = H[t] - L[t] || 1e-9, upper = H[t] - Math.max(O[t], C[t]), lower = Math.min(O[t], C[t]) - L[t];
    const pinBull = lower >= 2 * body && lower >= 0.6 * rng && C[t] >= L[t] + 0.6 * rng;
    const pinBear = upper >= 2 * body && upper >= 0.6 * rng && C[t] <= H[t] - 0.6 * rng;
    const engBull = C[t] > O[t] && C[t - 1] < O[t - 1] && C[t] >= O[t - 1] && O[t] <= C[t - 1] && body > Math.abs(C[t - 1] - O[t - 1]);
    const engBear = C[t] < O[t] && C[t - 1] > O[t - 1] && C[t] <= O[t - 1] && O[t] >= C[t - 1] && body > Math.abs(C[t - 1] - O[t - 1]);
    if (pinBull || pinBear || engBull || engBear) {
      zones ||= zonesAt(t);
      const supAt = zones.some(z => z.key && z.mid < C[t] + a && L[t] <= z.hi + 0.3 * a && L[t] >= z.lo - 0.5 * a);
      const resAt = zones.some(z => z.key && z.mid > C[t] - a && H[t] >= z.lo - 0.3 * a && H[t] <= z.hi + 0.5 * a);
      if (pinBull) add(supAt ? 'pinBullKey' : 'pinBull');
      if (pinBear) add(resAt ? 'pinBearKey' : 'pinBear');
      if (engBull) add(supAt ? 'engulfBullKey' : 'engulfBull');
      if (engBear) add(resAt ? 'engulfBearKey' : 'engulfBear');
    }

    // ---- ICT: dealing range, premium / discount, OTE ----
    const sH = lastH, sL = lastL;
    let pd = null, legUp = null;
    if (sH && sL && sH.price > sL.price) {
      pd = (C[t] - sL.price) / (sH.price - sL.price);
      legUp = sL.j < sH.j;
      if (pd < 0) add('belowRange'); else if (pd > 1) add('aboveRange');
      else if (pd < 0.5) add(legUp ? 'discountInUpLeg' : 'discount'); else add(legUp ? 'premium' : 'premiumInDownLeg');
      if (legUp && pd >= 0.21 && pd <= 0.38) add('oteLong');
      if (!legUp && pd >= 0.62 && pd <= 0.79) add('oteShort');
    }

    // ---- ICT: fair value gaps and order blocks being retested ----
    for (const g of fvgs) {
      if (g.filled || g.j >= t || t - g.j > LOOK) continue;
      if (g.dir > 0) {
        if (L[t] <= g.bottom) { g.filled = true; continue; }
        if (L[t] <= g.top && C[t] >= g.bottom && !g.touched) { g.touched = true; add('fvgBullRetest'); }
      } else {
        if (H[t] >= g.top) { g.filled = true; continue; }
        if (H[t] >= g.bottom && C[t] <= g.top && !g.touched) { g.touched = true; add('fvgBearRetest'); }
      }
    }
    for (const b of obs) {
      if (b.broken || b.at >= t || t - b.at > LOOK) continue;
      if (b.dir > 0) {
        if (C[t] < b.low) { b.broken = true; continue; }
        if (L[t] <= b.high && C[t] >= b.mean && !b.touched) { b.touched = true; add('obBullRetest'); }
      } else {
        if (C[t] > b.high) { b.broken = true; continue; }
        if (H[t] >= b.low && C[t] <= b.mean && !b.touched) { b.touched = true; add('obBearRetest'); }
      }
    }

    // ---- ICT: liquidity sweeps of old lows / highs (turtle soup), equal highs / lows ----
    const oldLows = minor.filter(m => m.type === 'L' && !m.taken && m.j < t - 2 && t - m.j <= LOOK);
    const oldHighs = minor.filter(m => m.type === 'H' && !m.taken && m.j < t - 2 && t - m.j <= LOOK);
    const sweptL = oldLows.filter(m => L[t] < m.price);
    const sweptH = oldHighs.filter(m => H[t] > m.price);
    if (sweptL.length) {
      const reclaimed = sweptL.every(m => C[t] > m.price);
      const equal = sweptL.some(m => oldLows.some(o => o !== m && Math.abs(o.price - m.price) <= 0.15 * a));
      if (reclaimed) { add(equal ? 'sweepEqualLows' : 'sweepLow'); lastSweep.bull = t; }
      sweptL.forEach(m => { m.taken = true; });
    }
    if (sweptH.length) {
      const reclaimed = sweptH.every(m => C[t] < m.price);
      const equal = sweptH.some(m => oldHighs.some(o => o !== m && Math.abs(o.price - m.price) <= 0.15 * a));
      if (reclaimed) { add(equal ? 'sweepEqualHighs' : 'sweepHigh'); lastSweep.bear = t; }
      sweptH.forEach(m => { m.taken = true; });
    }
    // market structure shift: within 10 bars of a sweep, a displacement candle closes through the latest minor swing
    const mHigh = [...minor].reverse().find(m => m.type === 'H' && m.j < t), mLow = [...minor].reverse().find(m => m.type === 'L' && m.j < t);
    if (t - lastSweep.bull <= 10 && t !== lastSweep.bull && mHigh && C[t] > mHigh.price && C[t - 1] <= mHigh.price && body >= 1.0 * a && C[t] > O[t]) add('mssBull');
    if (t - lastSweep.bear <= 10 && t !== lastSweep.bear && mLow && C[t] < mLow.price && C[t - 1] >= mLow.price && body >= 1.0 * a && C[t] < O[t]) add('mssBear');

    // ---- Hale: trendline breaks, volume RSI, volume-confirmed breakouts ----
    const lows2 = swings.filter(s => s.type === 'L').slice(-2), highs2 = swings.filter(s => s.type === 'H').slice(-2);
    if (lows2.length === 2 && lows2[1].price > lows2[0].price) {
      const slope = (lows2[1].price - lows2[0].price) / (lows2[1].j - lows2[0].j);
      const lineNow = lows2[1].price + slope * (t - lows2[1].j), linePrev = lineNow - slope;
      if (C[t] < lineNow && C[t - 1] >= linePrev) add('trendlineBreakDown');
    }
    if (highs2.length === 2 && highs2[1].price < highs2[0].price) {
      const slope = (highs2[1].price - highs2[0].price) / (highs2[1].j - highs2[0].j);
      const lineNow = highs2[1].price + slope * (t - highs2[1].j), linePrev = lineNow - slope;
      if (C[t] > lineNow && C[t - 1] <= linePrev) add('trendlineBreakUp');
    }
    if (vr[t] !== null && vr[t - 1] !== null) { if (vr[t] > 50 && vr[t - 1] <= 50) add('vrsiCrossUp'); if (vr[t] < 50 && vr[t - 1] >= 50) add('vrsiCrossDown'); }
    let hi55 = -Infinity, lo55 = Infinity; for (let b = t - 55; b < t; b++) { hi55 = Math.max(hi55, H[b]); lo55 = Math.min(lo55, L[b]); }
    if (v20[t - 1] && V[t] >= 1.5 * v20[t - 1]) { if (C[t] > hi55) add('breakoutVolUp'); if (C[t] < lo55) add('breakdownVolDown'); }

    // ---- setups, the way the books frame a trade: entry, stop beyond structure, target at the next zone ----
    const setup = buildSetup({ t, S, bull, bear, zones, a, C, H, L, swings, minor, obs, fvgs, sL, sH, market, wTrend, dTrend, zonesAt });
    if (everyDay) { statesOut[t] = S; setupsOut[t] = setup; }
    if (t === n - 1) {
      snapshot = {
        states: S, setup, trend: dTrend, weeklyTrend: wTrend, pd, legUp,
        range: sH && sL ? { high: sH.price, low: sL.price, eq: (sH.price + sL.price) / 2, oteLong: legUp ? [sH.price - 0.79 * (sH.price - sL.price), sH.price - 0.62 * (sH.price - sL.price)] : null, oteShort: legUp === false ? [sL.price + 0.62 * (sH.price - sL.price), sL.price + 0.79 * (sH.price - sL.price)] : null } : null,
        swings: swings.slice(-8).map(s => ({ ...s, date: rows[s.j].date })),
        zones: (zones || zonesAt(t)).filter(z => z.key).sort((x, y) => Math.abs(x.mid - C[t]) - Math.abs(y.mid - C[t])).slice(0, 6),
        bull: summarise(bull, rows), bear: summarise(bear, rows),
        fvgs: fvgs.filter(g => !g.filled && t - g.j <= LOOK).slice(-4).map(g => ({ ...g, date: rows[g.j].date })),
        orderBlocks: obs.filter(b => !b.broken && t - b.at <= LOOK).slice(-4).map(b => ({ ...b, date: rows[b.j].date })),
        liquidity: {
          above: minor.filter(m => m.type === 'H' && !m.taken && m.price > C[t] && t - m.j <= 120).sort((x, y) => x.price - y.price).slice(0, 3).map(m => ({ price: m.price, date: rows[m.j].date })),
          below: minor.filter(m => m.type === 'L' && !m.taken && m.price < C[t] && t - m.j <= 120).sort((x, y) => y.price - x.price).slice(0, 3).map(m => ({ price: m.price, date: rows[m.j].date }))
        },
        volumeRsi: vr[t], atr: a, price: C[t], date: rows[t].date
      };
    }
  }
  return { states: statesOut, setups: setupsOut, last: snapshot };
}

const summarise = (x, rows) => (x && x.stage ? { stage: x.stage, extreme: x.E && { price: x.E.price, date: rows[x.E.j].date }, neckline: x.X1 && { price: x.X1.price, date: rows[x.X1.j].date }, retest: (x.R2 || x.R1) && { price: (x.R2 || x.R1).price, date: rows[(x.R2 || x.R1).j].date } } : { stage: 0 });

// One setup per day at most, in the order the books rank them: a confirmed 3MS reversal at a key zone first,
// then ICT continuation entries (order block / fair value gap in discount with the weekly trend), then sweeps.
function buildSetup({ t, S, bull, bear, zones, a, C, H, L, swings, minor, obs, fvgs, sL, sH, market, wTrend, zonesAt }) {
  const has = (k) => S.includes(k);
  const entry = C[t];
  const cost = market ? roundTripPct(market, entry) : 0;
  const nextZone = (dir) => {
    const zs = (zones || zonesAt(t)).filter(z => z.key && (dir > 0 ? z.lo > entry + 0.5 * a : z.hi < entry - 0.5 * a));
    zs.sort((x, y) => (dir > 0 ? x.lo - y.lo : y.hi - x.hi));
    return zs[0] ? (dir > 0 ? zs[0].lo : zs[0].hi) : null;
  };
  const liq = (dir) => {
    const m = minor.filter(x => !x.taken && (dir > 0 ? x.type === 'H' && x.price > entry + 0.5 * a : x.type === 'L' && x.price < entry - 0.5 * a) && t - x.j <= 250);
    m.sort((x, y) => (dir > 0 ? x.price - y.price : y.price - x.price));
    return m[0]?.price ?? null;
  };
  const make = (kind, dir, stop, target, why) => {
    if (!(stop > 0) || !(target > 0)) return null;
    const risk = dir > 0 ? entry - stop : stop - entry, reward = dir > 0 ? target - entry : entry - target;
    if (risk <= 0.2 * a || reward <= 0) return null;
    const rr = reward / risk;
    if (rr < 2) return null; // the books ask for at least 1:2, ideally 1:3
    return { kind, dir, entry, stop, target, rr, riskPct: risk / entry, costR: (cost * entry) / risk, why };
  };
  let s = null;
  if (!s && (has('msBull3Key') || has('msBull3'))) {
    s = make('reversal3ms', 1, Math.min(bull.R2.price, bull.X1.price) - 0.25 * a, nextZone(1) ?? liq(1), has('msBull3Key') ? 'Downtrend low at a key support zone, failed to make a new low, broke the neckline and made a second higher low that held it.' : 'Failed to make a new low, broke the neckline and made a second higher low that held it (not at a key zone).');
    if (s) s.key = has('msBull3Key');
  }
  if (!s && (has('msBear3Key') || has('msBear3'))) {
    s = make('reversal3ms', -1, Math.max(bear.R2.price, bear.X1.price) + 0.25 * a, nextZone(-1) ?? liq(-1), has('msBear3Key') ? 'Uptrend high at a key resistance zone, failed to make a new high, broke the neckline and made a second lower high below it.' : 'Failed to make a new high, broke the neckline and made a second lower high below it (not at a key zone).');
    if (s) s.key = has('msBear3Key');
  }
  if (!s && wTrend === 1 && (has('obBullRetest') || has('fvgBullRetest')) && (has('discountInUpLeg') || has('discount'))) {
    const ob = obs.filter(b => b.dir > 0 && b.touched && !b.broken).slice(-1)[0];
    const g = fvgs.filter(x => x.dir > 0 && x.touched && !x.filled).slice(-1)[0];
    const stop = Math.min(ob && has('obBullRetest') ? ob.low : Infinity, g && has('fvgBullRetest') ? g.bottom : Infinity, sL ? sL.price : Infinity) - 0.1 * a;
    s = make('ictContinuation', 1, stop, liq(1) ?? (sH && sH.price), `Weekly trend up, price back in the discount half of the range and retesting ${has('obBullRetest') ? 'a bullish order block' : 'a bullish fair value gap'}. Target: the nearest old high (buy-side liquidity).`);
  }
  if (!s && wTrend === -1 && (has('obBearRetest') || has('fvgBearRetest')) && (has('premiumInDownLeg') || has('premium'))) {
    const ob = obs.filter(b => b.dir < 0 && b.touched && !b.broken).slice(-1)[0];
    const g = fvgs.filter(x => x.dir < 0 && x.touched && !x.filled).slice(-1)[0];
    const stop = Math.max(ob && has('obBearRetest') ? ob.high : -Infinity, g && has('fvgBearRetest') ? g.top : -Infinity, sH ? sH.price : -Infinity) + 0.1 * a;
    s = make('ictContinuation', -1, stop, liq(-1) ?? (sL && sL.price), `Weekly trend down, price back in the premium half of the range and retesting ${has('obBearRetest') ? 'a bearish order block' : 'a bearish fair value gap'}. Target: the nearest old low (sell-side liquidity).`);
  }
  if (!s && (has('sweepLow') || has('sweepEqualLows')) && wTrend !== -1) {
    s = make('sweep', 1, L[t] - 0.1 * a, liq(1) ?? nextZone(1), 'Price ran the stops under an old low and closed back above it (a liquidity sweep, "turtle soup"). Target: the nearest old high.');
  }
  if (!s && (has('sweepHigh') || has('sweepEqualHighs')) && wTrend !== 1) {
    s = make('sweep', -1, H[t] + 0.1 * a, liq(-1) ?? nextZone(-1), 'Price ran the stops above an old high and closed back below it (a liquidity sweep). Target: the nearest old low.');
  }
  return s;
}

// Names and plain-language meaning of each state (book reading). Direction: +1 bullish, −1 bearish, 0 context.
export const PA_STATES = {
  structUp: ['Uptrend structure', 1, 'At least one higher high and two higher lows (Miller).'],
  structDown: ['Downtrend structure', -1, 'At least two lower highs and one lower low (Miller).'],
  structRange: ['No clear structure', 0, 'Swings are not making a clean sequence of higher or lower points.'],
  weeklyUp: ['Weekly uptrend', 1, 'Higher highs and higher lows on the weekly chart.'],
  weeklyDown: ['Weekly downtrend', -1, 'Lower highs and lower lows on the weekly chart.'],
  alignedUp: ['Weekly and daily up', 1, 'Higher and lower timeframe agree (ICT top-down analysis).'],
  alignedDown: ['Weekly and daily down', -1, 'Both timeframes point down.'],
  msBull1: ['3MS step 1: no new low', 1, 'The downtrend failed to make a new low.'],
  msBull1Key: ['3MS step 1 at key support', 1, 'Failed to make a new low after a low at a key support zone.'],
  msBull2: ['3MS step 2: neckline broken', 1, 'Price closed above the last swing high of the downtrend.'],
  msBull2Key: ['3MS step 2 at key support', 1, 'Neckline broken after a low at a key support zone.'],
  msBull3: ['3MS reversal confirmed', 1, 'A second higher low held above the broken neckline: Miller\'s entry point.'],
  msBull3Key: ['3MS reversal at key support', 1, 'All three conditions met, starting from a key support zone (Miller\'s full setup).'],
  msBear1: ['3MS step 1: no new high', -1, 'The uptrend failed to make a new high.'],
  msBear1Key: ['3MS step 1 at key resistance', -1, 'Failed to make a new high after a high at a key resistance zone.'],
  msBear2: ['3MS step 2: neckline broken down', -1, 'Price closed below the last swing low of the uptrend.'],
  msBear2Key: ['3MS step 2 at key resistance', -1, 'Neckline broken after a high at a key resistance zone.'],
  msBear3: ['3MS top confirmed', -1, 'A second lower high stayed below the broken neckline.'],
  msBear3Key: ['3MS top at key resistance', -1, 'All three conditions met, starting from a key resistance zone.'],
  pinBull: ['Bullish pin bar (no key level)', 1, 'Long lower wick, close near the high, away from a key zone.'],
  pinBullKey: ['Bullish pin bar at key support', 1, 'Long lower wick rejecting a key support zone.'],
  pinBear: ['Bearish pin bar (no key level)', -1, 'Long upper wick, close near the low, away from a key zone.'],
  pinBearKey: ['Bearish pin bar at key resistance', -1, 'Long upper wick rejecting a key resistance zone.'],
  engulfBull: ['Bullish engulfing (no key level)', 1, 'Up candle whose body covers the previous down candle.'],
  engulfBullKey: ['Bullish engulfing at key support', 1, 'Engulfing candle at a key support zone.'],
  engulfBear: ['Bearish engulfing (no key level)', -1, 'Down candle whose body covers the previous up candle.'],
  engulfBearKey: ['Bearish engulfing at key resistance', -1, 'Engulfing candle at a key resistance zone.'],
  discountInUpLeg: ['Discount in an up-leg', 1, 'Below the 50% equilibrium of the latest swing range after a move up (ICT buy zone).'],
  discount: ['Discount', 0, 'Below the 50% equilibrium of the latest swing range.'],
  premium: ['Premium', 0, 'Above the 50% equilibrium of the latest swing range.'],
  premiumInDownLeg: ['Premium in a down-leg', -1, 'Above equilibrium after a move down (ICT sell zone).'],
  belowRange: ['Below the dealing range', 0, 'Closed under the latest swing low: the range is being redrawn.'],
  aboveRange: ['Above the dealing range', 0, 'Closed over the latest swing high: the range is being redrawn.'],
  oteLong: ['Optimal trade entry (long)', 1, 'A 62–79% pullback of the latest up-leg.'],
  oteShort: ['Optimal trade entry (short)', -1, 'A 62–79% bounce of the latest down-leg.'],
  fvgBullRetest: ['Bullish fair value gap retest', 1, 'First return into an unfilled up-gap left by a strong move.'],
  fvgBearRetest: ['Bearish fair value gap retest', -1, 'First return into an unfilled down-gap.'],
  obBullRetest: ['Bullish order block retest', 1, 'First return to the last down candle before a move that broke structure.'],
  obBearRetest: ['Bearish order block retest', -1, 'First return to the last up candle before a move that broke structure down.'],
  sweepLow: ['Sweep of an old low', 1, 'Traded under a recent low, then closed back above it (turtle soup).'],
  sweepEqualLows: ['Sweep of equal lows', 1, 'Ran the stops under two matching lows and closed back above.'],
  sweepHigh: ['Sweep of an old high', -1, 'Traded above a recent high, then closed back below it.'],
  sweepEqualHighs: ['Sweep of equal highs', -1, 'Ran the stops above two matching highs and closed back below.'],
  mssBull: ['Market structure shift up', 1, 'After a sweep of a low, a strong candle closed above the last minor high (ICT).'],
  mssBear: ['Market structure shift down', -1, 'After a sweep of a high, a strong candle closed below the last minor low.'],
  trendlineBreakUp: ['Downtrend line broken', 1, 'Closed above the line through the last two lower highs (Hale).'],
  trendlineBreakDown: ['Uptrend line broken', -1, 'Closed below the line through the last two higher lows (Hale).'],
  vrsiCrossUp: ['Volume RSI above 50', 1, 'Buying volume has overtaken selling volume (Hale).'],
  vrsiCrossDown: ['Volume RSI below 50', -1, 'Selling volume has overtaken buying volume.'],
  breakoutVolUp: ['Breakout on volume', 1, 'New 55-day high on at least 1.5× normal volume (Hale).'],
  breakdownVolDown: ['Breakdown on volume', -1, 'New 55-day low on at least 1.5× normal volume.']
};

// What a state was followed by (PA_EVIDENCE), with the same rule the app uses for indicators and patterns
// (horizonModel.verdict): a direction only when the state passed false-discovery control and the market/period cells
// agree; effects shrunk by 25% for survivorship. Returns { ex, hit, agree, dir, passed } or null.
export function paVerdict(key, h) {
  const e = PA_EVIDENCE.states[key]; if (!e) return null;
  const [ex, hit, agree] = h === 'short' ? e.slice(0, 3) : e.slice(3, 6);
  const big = h === 'short' ? 2 : 3;
  const passed = (PA_EVIDENCE.fdrPass[h] || []).includes(key);
  const dir = passed && ((agree >= 3 && Math.abs(hit) >= big) || (agree >= 2 && Math.abs(hit) >= big + 1)) ? Math.sign(hit || ex) : 0;
  return { ex: ex * 0.75, hit: hit * 0.75, agree, dir, passed };
}

// How a setup type performed when traded on the research snapshot (null if never seen)
export function setupEvidence(setup) {
  if (!setup) return null;
  const g = `${setup.kind}${setup.dir > 0 ? '+' : '-'}${setup.kind === 'reversal3ms' ? (setup.key ? 'key' : 'nokey') : ''}`;
  return PA_EVIDENCE.setups[g] || null;
}

export const PA_SETUP_NAMES = { reversal3ms: 'Miller 3MS reversal', ictContinuation: 'ICT order block / fair value gap entry', sweep: 'ICT liquidity sweep (turtle soup)' };

// PA_EVIDENCE:start (written by research/price_action.mjs --write; do not edit by hand)
export const PA_EVIDENCE = {"snapshot":"snapshot-2026-11-25","period":"Oct 2019 – Nov 2026","universe":"60 HK + 40 US large caps","hold":60,"fdrQ":0.1,"fdrPass":{"short":[],"long":["breakoutVolUp"]},"states":{"structUp":[0.15,0.9,1,0.56,1.9,0],"structDown":[0.21,0.9,0,0.52,-0.8,1],"structRange":[-0.09,-0.4,1,-0.29,-0.4,0],"weeklyUp":[-0.08,-0.3,2,0.83,1,0],"weeklyDown":[0.02,0.2,0,-0.29,-0.4,0],"alignedUp":[0.06,0.1,0,1.19,2.2,0],"alignedDown":[0.25,0.9,1,1.82,2.4,1],"msBull1":[-0.18,-2.4,1,-1.27,-4.8,0],"msBull1Key":[0.03,0.6,0,-0.12,0,1],"msBull2":[0.26,0.8,0,-0.48,-0.8,0],"msBull2Key":[0.16,1.1,0,0.15,1.9,0],"msBull3":[-0.23,-1.8,0,-2.27,-4,0],"msBull3Key":[0.61,5.9,1,0.99,4.6,1],"msBear1":[0,0.4,1,2.34,2.3,0],"msBear1Key":[0.01,-0.1,0,-0.66,-0.8,0],"msBear2":[-0.28,-2.7,0,1.14,1.8,1],"msBear2Key":[-0.03,0.8,0,-0.67,-0.9,1],"msBear3":[1.07,7.9,2,2.33,6.1,2],"msBear3Key":[-0.13,0.9,0,-2.73,-5.7,1],"pinBull":[0.06,-0.3,0,-0.32,-0.4,0],"pinBullKey":[-0.13,-0.4,0,-0.4,0.3,0],"pinBear":[0.18,0,1,-0.4,-1.4,1],"pinBearKey":[-0.1,-0.3,0,0.02,0.7,0],"engulfBull":[-0.12,-0.6,0,0.22,-0.1,0],"engulfBullKey":[0.01,0.4,0,-0.03,0.2,0],"engulfBear":[0.19,1.7,1,0.24,0.5,0],"engulfBearKey":[0,0.9,0,0.07,0.4,0],"discountInUpLeg":[-0.09,-0.9,1,-0.5,-0.5,2],"discount":[-0.05,-0.4,0,-0.22,-0.7,0],"premium":[0.15,1.2,0,0.38,0.6,0],"premiumInDownLeg":[-0.07,-0.3,0,-0.19,-0.6,0],"belowRange":[-0.12,-0.7,0,-0.39,-0.6,1],"aboveRange":[0.13,0.9,0,0.82,1.6,0],"oteLong":[-0.12,-1.2,1,-0.53,-0.6,2],"oteShort":[0.06,0.1,0,-0.08,-0.4,0],"fvgBullRetest":[0.16,0.3,2,0.66,0.7,0],"fvgBearRetest":[-0.12,-1,1,-0.27,-0.9,0],"obBullRetest":[-0.14,-1.4,0,1.1,0.2,1],"obBearRetest":[-0.14,0.2,0,-0.74,-1.8,2],"sweepLow":[-0.1,-1.1,0,-0.45,-1,0],"sweepEqualLows":[-0.47,0.1,1,-1.73,-2.8,1],"sweepHigh":[0.05,0.3,0,-0.66,-1,0],"sweepEqualHighs":[0.09,-0.4,0,0.02,-1.2,1],"mssBull":[0.2,-0.1,0,-0.79,-2.2,1],"mssBear":[-0.13,0.5,0,-1.03,-1.6,1],"trendlineBreakUp":[0.12,0.6,0,0.39,0.2,0],"trendlineBreakDown":[0.03,-0.1,0,0.41,0.7,0],"vrsiCrossUp":[-0.01,0,0,-0.34,-0.8,0],"vrsiCrossDown":[-0.07,-0.8,0,-0.41,-0.7,0],"breakoutVolUp":[0.23,0.1,1,4.94,4.9,3],"breakdownVolDown":[0.19,0.5,0,-1.01,-0.6,2]},"setups":{"sweep-":{"n":2565,"win":19.8,"breakeven":20.2,"rr":4.93,"avgR":-0.23,"tR":-4.47,"avgEx":-0.08,"cellsPositive":0,"cells":4},"sweep+":{"n":2708,"win":21.5,"breakeven":20.1,"rr":4.93,"avgR":-0.165,"tR":-3.46,"avgEx":0.04,"cellsPositive":2,"cells":4},"reversal3ms+nokey":{"n":28,"win":39.3,"breakeven":26,"rr":3.14,"avgR":0.54,"tR":1.24,"avgEx":1.54,"cellsPositive":3,"cells":4},"ictContinuation-":{"n":94,"win":25.5,"breakeven":27.3,"rr":2.8,"avgR":0.012,"tR":0.06,"avgEx":0.08,"cellsPositive":1,"cells":4},"ictContinuation+":{"n":144,"win":26.4,"breakeven":26.2,"rr":3.03,"avgR":-0.124,"tR":-0.84,"avgEx":1.39,"cellsPositive":1,"cells":4},"reversal3ms-nokey":{"n":26,"win":26.9,"breakeven":26.6,"rr":3.29,"avgR":-0.724,"tR":-1.5,"avgEx":-0.4,"cellsPositive":1,"cells":4},"reversal3ms-key":{"n":73,"win":23.3,"breakeven":25.9,"rr":3.03,"avgR":-0.283,"tR":-1.44,"avgEx":-0.67,"cellsPositive":1,"cells":4},"reversal3ms+key":{"n":59,"win":28.8,"breakeven":26.5,"rr":3.06,"avgR":0.085,"tR":0.33,"avgEx":-0.62,"cellsPositive":3,"cells":4}},"allLong":{"n":2939,"avgR":-0.151,"win":22,"breakeven":20.6},"allShort":{"n":2758,"avgR":-0.228,"win":20.2,"breakeven":20.6}};
// PA_EVIDENCE:end
