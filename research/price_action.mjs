// Price-action study: what the book methods in src/lib/priceAction.js (Miller's 3MS reversals, ICT order blocks,
// fair value gaps, liquidity sweeps, premium / discount, Hale's trendline and volume signals) were actually followed
// by on the research snapshot.
//
//   node research/price_action.mjs            → results/price-action.json, results/price-action.md
//   node research/price_action.mjs --write    → also writes PA_EVIDENCE into src/lib/priceAction.js
//
// Part 1, states: same method as study3 (market-relative). For each stock-day where a state is active, the return
// over the next 10 and 120 trading days minus the index's, centred on the average stock-day of its cell (HK / US ×
// Oct 2019 – Jun 2023 / Jul 2023 – end). Newey–West t on daily averages, Stouffer z over the four cells,
// Benjamini–Hochberg false-discovery control across all states and both horizons.
// Part 2, setups: each setup is traded the way the books describe: enter at the close, exit at the stop or the
// target, whichever is touched first, or at the close after 60 trading days. A day that touches both counts as a
// loss. One open trade per stock at a time. Results in R (multiples of the risk), after round-trip costs.
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { loadSnapshot, indexCloser, RESEARCH_DIR } from './lib/data.mjs';
import { mean, tstat, nwTstat, pTwoSided, bhQvalues, round } from './lib/stats.mjs';
import { analyzePriceAction, PA_STATES, PA_SETUP_NAMES } from '../src/lib/priceAction.js';

const PERIODS = { train: ['2019-10-01', '2023-06-30'], test: ['2023-07-01', '9999-12-31'] };
const H = { short: 10, long: 120 };
const HOLD = 60, FDR_Q = 0.1, T_AGREE = 1.5, MIN_DATES = 30;
const CELLS = ['HK-train', 'US-train', 'HK-test', 'US-test'];
const periodOf = (d) => (d >= PERIODS.train[0] && d <= PERIODS.train[1] ? 'train' : d >= PERIODS.test[0] ? 'test' : null);

const snap = loadSnapshot();
const IX = { HK: indexCloser(snap, 'HK'), US: indexCloser(snap, 'US') };
const stocks = Object.entries(snap.series).filter(([, s]) => s.kind === 'stock');

const obs = { short: [], long: [] };   // { cell, date, ex, beat, keys }
const trades = [];
let done = 0;
for (const [sym, s] of stocks) {
  const R = s.rows, n = R.length, ix = IX[s.market];
  const pa = analyzePriceAction(R, { everyDay: true, market: s.market });
  if (!pa) continue;
  for (const h of ['short', 'long']) {
    const Hd = H[h];
    for (let i = 260; i + Hd < n; i++) {
      const per = periodOf(R[i].date); if (!per || !pa.states[i]) continue;
      const rel = (R[i + Hd].close / R[i].close - 1) - (ix(R[i + Hd].date) / ix(R[i].date) - 1);
      obs[h].push({ cell: `${s.market}-${per}`, date: R[i].date, ex: rel * 100, beat: rel > 0 ? 1 : 0, keys: pa.states[i] });
    }
  }
  // setups, one open trade at a time
  for (let i = 260; i < n - 1; i++) {
    const st = pa.setups[i]; const per = periodOf(R[i].date);
    if (!st || !per) continue;
    const risk = Math.abs(st.entry - st.stop);
    let exitI = Math.min(n - 1, i + HOLD), r = null, how = 'time';
    for (let d = i + 1; d <= Math.min(n - 1, i + HOLD); d++) {
      const b = R[d];
      if (st.dir > 0) {
        if (b.open <= st.stop) { r = (b.open - st.entry) / risk; how = 'stop'; exitI = d; break; }
        if (b.open >= st.target) { r = (b.open - st.entry) / risk; how = 'target'; exitI = d; break; }
        if (b.low <= st.stop) { r = -1; how = 'stop'; exitI = d; break; }
        if (b.high >= st.target) { r = st.rr; how = 'target'; exitI = d; break; }
      } else {
        if (b.open >= st.stop) { r = (st.entry - b.open) / risk; how = 'stop'; exitI = d; break; }
        if (b.open <= st.target) { r = (st.entry - b.open) / risk; how = 'target'; exitI = d; break; }
        if (b.high >= st.stop) { r = -1; how = 'stop'; exitI = d; break; }
        if (b.low <= st.target) { r = st.rr; how = 'target'; exitI = d; break; }
      }
    }
    const exitPx = how === 'time' ? R[exitI].close : st.entry + st.dir * r * risk;
    if (r === null) r = st.dir * (R[exitI].close - st.entry) / risk;
    const stockRet = exitPx / st.entry - 1, ixRet = ix(R[exitI].date) / ix(R[i].date) - 1;
    trades.push({ sym, market: s.market, per, cell: `${s.market}-${per}`, date: R[i].date, kind: st.kind, dir: st.dir, key: !!st.key, rr: st.rr, r: r - st.costR, rGross: r, how, days: exitI - i, ret: st.dir * stockRet, ex: st.dir * (stockRet - ixRet) });
    i = exitI; // no new trade on this stock until this one is closed
  }
  if (++done % 20 === 0) console.error(`${done}/${stocks.length} stocks`);
}

// ---- Part 1: states ----
const centre = {};
for (const h of ['short', 'long']) for (const c of CELLS) {
  const g = obs[h].filter(o => o.cell === c);
  centre[`${h}-${c}`] = { ex: mean(g.map(o => o.ex)), beat: mean(g.map(o => o.beat)) };
}
const acc = { short: {}, long: {} };
for (const h of ['short', 'long']) for (const o of obs[h]) {
  const cz = centre[`${h}-${o.cell}`];
  for (const k of o.keys) { const a = ((acc[h][o.cell] ||= {})[k] ||= { ex: [], hit: [], date: [] }); a.ex.push(o.ex - cz.ex); a.hit.push((o.beat - cz.beat) * 100); a.date.push(o.date); }
}
const nwT = (a, h) => {
  const by = new Map(); a.date.forEach((d, j) => { const v = by.get(d); if (v) { v.s += a.ex[j]; v.n++; } else by.set(d, { s: a.ex[j], n: 1 }); });
  const ser = [...by.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(([, v]) => v.s / v.n);
  return ser.length >= MIN_DATES ? nwTstat(ser, H[h] - 1) : NaN;
};
const evidence = {}, detail = {}, tests = [];
for (const key of Object.keys(PA_STATES)) {
  const row = []; detail[key] = {};
  for (const h of ['short', 'long']) {
    const per = CELLS.map(c => { const a = acc[h][c]?.[key]; return a && a.ex.length >= 5 ? { n: a.ex.length, ex: mean(a.ex), hit: mean(a.hit), t: nwT(a, h) } : null; });
    const ok = per.filter(Boolean);
    const ex = ok.length ? mean(ok.map(p => p.ex)) : NaN, hit = ok.length ? mean(ok.map(p => p.hit)) : NaN;
    const agree = ok.filter(p => Math.sign(p.ex) === Math.sign(ex) && Math.abs(p.t) >= T_AGREE).length;
    const ts = ok.map(p => p.t).filter(Number.isFinite);
    const z = ts.length ? ts.reduce((s, v) => s + v, 0) / Math.sqrt(ts.length) : NaN;
    tests.push({ key, h, z, p: pTwoSided(z) });
    row.push(round(ex), round(hit, 1), agree);
    detail[key][h] = { n: ok.reduce((s, p) => s + p.n, 0), z: round(z, 2), cells: Object.fromEntries(CELLS.map((c, j) => [c, per[j] && { n: per[j].n, ex: round(per[j].ex), hit: round(per[j].hit, 1), t: round(per[j].t, 1) }])) };
  }
  evidence[key] = row;
}
const qv = bhQvalues(tests.map(t => t.p));
tests.forEach((t, j) => { t.q = qv[j]; Object.assign(detail[t.key][t.h], { q: round(t.q, 4), pass: t.q <= FDR_Q }); });
const fdrPass = { short: tests.filter(t => t.h === 'short' && t.q <= FDR_Q).map(t => t.key), long: tests.filter(t => t.h === 'long' && t.q <= FDR_Q).map(t => t.key) };

// ---- Part 2: setups ----
const summ = (list) => {
  if (!list.length) return null;
  const be = mean(list.map(t => 1 / (1 + t.rr)));
  return { n: list.length, win: round(100 * mean(list.map(t => (t.how === 'target' ? 1 : 0))), 1), stop: round(100 * mean(list.map(t => (t.how === 'stop' ? 1 : 0))), 1), breakeven: round(100 * be, 1), rr: round(mean(list.map(t => t.rr)), 2), avgR: round(mean(list.map(t => t.r)), 3), tR: round(tstat(list.map(t => t.r)), 2), avgRet: round(100 * mean(list.map(t => t.ret)), 2), avgEx: round(100 * mean(list.map(t => t.ex)), 2), tEx: round(tstat(list.map(t => t.ex)), 2), days: round(mean(list.map(t => t.days)), 1) };
};
const groups = {};
const gkey = (t) => `${t.kind}${t.dir > 0 ? '+' : '-'}${t.kind === 'reversal3ms' ? (t.key ? 'key' : 'nokey') : ''}`;
for (const t of trades) (groups[gkey(t)] ||= []).push(t);
const setups = {};
for (const [g, list] of Object.entries(groups)) {
  setups[g] = { all: summ(list), ...Object.fromEntries(CELLS.map(c => [c, summ(list.filter(t => t.cell === c))])) };
}
const allLong = summ(trades.filter(t => t.dir > 0)), allShort = summ(trades.filter(t => t.dir < 0));

// ---- write ----
const out = join(RESEARCH_DIR, 'results'); mkdirSync(out, { recursive: true });
const result = { snapshot: basename(snap.dir), periods: PERIODS, horizons: H, hold: HOLD, fdr: { q: FDR_Q, pass: fdrPass }, evidence, detail, setups, allLong, allShort, trades: trades.length };
writeFileSync(join(out, 'price-action.json'), JSON.stringify(result, null, 1) + '\n');

const nm = (k) => PA_STATES[k]?.[0] || k;
const dirTxt = (k) => ({ 1: 'bullish', '-1': 'bearish', 0: 'context' }[PA_STATES[k]?.[1]]);
const md = [
  '# Price-action study (book methods)', '',
  `Snapshot \`${result.snapshot}\` · ${stocks.length} stocks · tuning ${PERIODS.train.join(' to ')}, test from ${PERIODS.test[0]}. Code: \`src/lib/priceAction.js\`.`, '',
  '## Part 1: states', '',
  'Excess = return minus the index over the next 10 / 120 trading days, relative to the average stock-day (%). Hit = change in how often the stock beat the index (points). Cells = how many of the four market/period cells agree in sign with |t| ≥ 1.5. q = false-discovery-adjusted p-value.', '',
  '| State | Book reading | Days (10d) | Excess 10d | Hit 10d | Cells | q 10d | Excess 120d | Hit 120d | Cells | q 120d |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...Object.keys(PA_STATES).map(k => { const e = evidence[k], d = detail[k]; return `| ${nm(k)} | ${dirTxt(k)} | ${d.short.n} | ${e[0]} | ${e[1]} | ${e[2]} | ${d.short.q}${d.short.pass ? ' ✔' : ''} | ${e[3]} | ${e[4]} | ${e[5]} | ${d.long.q}${d.long.pass ? ' ✔' : ''} |`; }),
  '', `Passed false-discovery control (q ≤ ${FDR_Q}): 10 days: ${fdrPass.short.map(nm).join(', ') || 'none'}; 120 days: ${fdrPass.long.map(nm).join(', ') || 'none'}.`, '',
  '## Part 2: setups traded as the books describe', '',
  `Enter at the close, exit at stop or target (first touched) or after ${HOLD} trading days. R = result in multiples of the risk, after costs. Breakeven = win rate needed at that reward-to-risk. Excess = return vs the index over the trade, in the trade's direction.`, '',
  '| Setup | Trades | Win % | Stopped % | Breakeven win % | Avg R:R | Avg R | t | Avg return % | Excess vs index % | t | Days |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...Object.entries(setups).sort().map(([g, v]) => { const a = v.all; return `| ${g} | ${a.n} | ${a.win} | ${a.stop} | ${a.breakeven} | ${a.rr} | ${a.avgR} | ${a.tR} | ${a.avgRet} | ${a.avgEx} | ${a.tEx} | ${a.days} |`; }),
  `| all long | ${allLong?.n} | ${allLong?.win} | ${allLong?.stop} | ${allLong?.breakeven} | ${allLong?.rr} | ${allLong?.avgR} | ${allLong?.tR} | ${allLong?.avgRet} | ${allLong?.avgEx} | ${allLong?.tEx} | ${allLong?.days} |`,
  `| all short | ${allShort?.n} | ${allShort?.win} | ${allShort?.stop} | ${allShort?.breakeven} | ${allShort?.rr} | ${allShort?.avgR} | ${allShort?.tR} | ${allShort?.avgRet} | ${allShort?.avgEx} | ${allShort?.tEx} | ${allShort?.days} |`,
  '', '### By cell (avg R after costs, trades)', '',
  '| Setup | ' + CELLS.join(' | ') + ' |', '| --- |' + CELLS.map(() => ' --- |').join(''),
  ...Object.entries(setups).sort().map(([g, v]) => `| ${g} | ${CELLS.map(c => (v[c] ? `${v[c].avgR} (${v[c].n})` : '—')).join(' | ')} |`),
  '', 'Trades within one stock never overlap, but trades in different stocks on the same days do, so t-statistics are optimistic.', ''
].join('\n');
writeFileSync(join(out, 'price-action.md'), md);
console.log(md);

if (process.argv.includes('--write')) {
  const file = join(RESEARCH_DIR, '../src/lib/priceAction.js');
  const src = readFileSync(file, 'utf8');
  const compactSetups = Object.fromEntries(Object.entries(setups).map(([g, v]) => [g, { n: v.all.n, win: v.all.win, breakeven: v.all.breakeven, rr: v.all.rr, avgR: v.all.avgR, tR: v.all.tR, avgEx: v.all.avgEx, cellsPositive: CELLS.filter(c => v[c] && v[c].avgR > 0).length, cells: CELLS.filter(c => v[c]).length }]));
  const block = `// PA_EVIDENCE:start (written by research/price_action.mjs --write; do not edit by hand)\n` +
    `export const PA_EVIDENCE = ${JSON.stringify({ snapshot: result.snapshot, period: 'Oct 2019 – Nov 2026', universe: `${stocks.filter(([, s]) => s.market === 'HK').length} HK + ${stocks.filter(([, s]) => s.market === 'US').length} US large caps`, hold: HOLD, fdrQ: FDR_Q, fdrPass, states: evidence, setups: compactSetups, allLong: allLong && { n: allLong.n, avgR: allLong.avgR, win: allLong.win, breakeven: allLong.breakeven }, allShort: allShort && { n: allShort.n, avgR: allShort.avgR, win: allShort.win, breakeven: allShort.breakeven } })};\n// PA_EVIDENCE:end`;
  const next = /\/\/ PA_EVIDENCE:start[\s\S]*?\/\/ PA_EVIDENCE:end/.test(src) ? src.replace(/\/\/ PA_EVIDENCE:start[\s\S]*?\/\/ PA_EVIDENCE:end/, block) : `${src.trimEnd()}\n\n${block}\n`;
  writeFileSync(file, next);
  console.error('Wrote PA_EVIDENCE into src/lib/priceAction.js');
}
