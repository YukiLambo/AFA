import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, Bot, ChevronLeft, ChevronRight, CircleDollarSign, CreditCard, Landmark, LineChart, Plus, Search,
  Send, Sparkles, Target, Trash2, TrendingDown, TrendingUp, Wallet, X, PiggyBank, Bell, Globe, Moon, LogOut, Info
} from 'lucide-react';
import { GlassButton, GlassTabs, GlassSlideToConfirm } from '../components/liquid-glass';
import { GlassToaster, toast } from '../components/liquid-glass/glass-toast';
import { GlassSelect } from '../components/liquid-glass/glass-select';
import { GlassInput } from '../components/liquid-glass/glass-input';
import { GlassPopover, GlassPopoverContent, GlassPopoverDescription, GlassPopoverTitle, GlassPopoverTrigger } from '../components/liquid-glass/glass-popover';
import { RangeSlider } from '../components/liquid-glass/controls/RangeSlider';
import { Switch } from '../components/liquid-glass/controls/Switch';
import { CATEGORY_COLORS, dayKey, health, holdings, money, nudges, transactions as SEED } from './data';

// A.F.A. in the style of an iPhone app: preview with sample data (open /app/?ios).
// Glass is used only for controls and bars (tab bar, buttons, tabs, sliders, toasts); cards and charts stay flat.

const TEAL = '#17a99a';

/* ---------- small building blocks ---------- */

function useScheme(pref) {
  const [sys, setSys] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const q = matchMedia('(prefers-color-scheme: dark)');
    const on = () => setSys(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return pref === 'system' ? (sys ? 'dark' : 'light') : pref;
}

// Large title that shrinks into a frosted bar as the page scrolls (like Settings or Health)
function Page({ title, subtitle, back, onBack, right, children }) {
  const ref = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const on = () => setScrolled(el.scrollTop > 44);
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, []);
  return (
    <div ref={ref} className="absolute inset-0 overflow-y-auto overscroll-contain pb-32 [scrollbar-width:none]">
      <header className={`sticky top-0 z-20 flex h-[52px] items-center justify-between px-4 pt-[env(safe-area-inset-top)] transition-colors duration-200 ${scrolled ? 'bg-[#f2f2f7]/80 dark:bg-black/75 backdrop-blur-xl border-b border-black/10 dark:border-white/10' : 'border-b border-transparent'}`}>
        <div className="w-24">
          {back && (
            <button onClick={onBack} className="-ml-2 flex items-center text-[17px] text-[var(--accent)] cursor-pointer"><ChevronLeft className="size-7" strokeWidth={2.2} />{back}</button>
          )}
        </div>
        <div className={`text-[17px] font-semibold transition-opacity duration-200 ${scrolled || back ? 'opacity-100' : 'opacity-0'}`}>{title}</div>
        <div className="flex w-24 justify-end gap-2">{right}</div>
      </header>
      {!back && (
        <div className="px-5 pb-3 pt-1">
          {subtitle && <div className="text-[13px] font-semibold uppercase tracking-wide text-black/45 dark:text-white/45">{subtitle}</div>}
          <h1 className="text-[34px] font-bold leading-tight tracking-tight">{title}</h1>
        </div>
      )}
      <div className="px-4">{children}</div>
    </div>
  );
}

const Card = ({ children, className = '', onClick }) => (
  <div onClick={onClick} className={`rounded-[22px] bg-white p-4 dark:bg-[#1c1c1e] ${onClick ? 'cursor-pointer active:scale-[0.985] transition-transform' : ''} ${className}`}>{children}</div>
);

const SectionTitle = ({ children, action, onAction }) => (
  <div className="mb-2 mt-6 flex items-baseline justify-between px-1">
    <h2 className="text-[20px] font-bold tracking-tight">{children}</h2>
    {action && <button onClick={onAction} className="text-[15px] text-[var(--accent)] cursor-pointer">{action}</button>}
  </div>
);

const Row = ({ icon: Icon, color, title, detail, value, onClick, last }) => (
  <button onClick={onClick} className="flex w-full items-center gap-3 pl-4 text-left cursor-pointer active:bg-black/5 dark:active:bg-white/5">
    {Icon && <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] text-white" style={{ background: color }}><Icon className="size-[18px]" /></span>}
    <span className={`flex min-h-[48px] flex-1 items-center gap-2 py-2.5 pr-4 ${last ? '' : 'border-b border-black/10 dark:border-white/10'}`}>
      <span className="flex-1"><span className="block text-[17px]">{title}</span>{detail && <span className="block text-[13px] text-black/50 dark:text-white/50">{detail}</span>}</span>
      {value && <span className="text-[17px] text-black/50 dark:text-white/50">{value}</span>}
      {onClick && <ChevronRight className="size-5 text-black/25 dark:text-white/30" />}
    </span>
  </button>
);

const Group = ({ children }) => <div className="overflow-hidden rounded-[22px] bg-white dark:bg-[#1c1c1e]">{children}</div>;

// Three thin rings for the pillars, with the score in the middle
function Rings({ pillars, size = 132 }) {
  const stroke = 9, gap = 3;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      {pillars.map((p, i) => {
        const r = size / 2 - stroke / 2 - i * (stroke + gap);
        const c = 2 * Math.PI * r;
        return (
          <g key={p.id}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeOpacity="0.16" strokeWidth={stroke} />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(c * p.value) / 100} ${c}`} />
          </g>
        );
      })}
    </svg>
  );
}

// Flat bar chart. Drag a finger along it to read each value (like the Stocks app).
function Bars({ data, color = TEAL, height = 150, format = (v) => money(v, { cents: false }), onPick }) {
  const [pick, setPick] = useState(null);
  const max = Math.max(...data.map((d) => d.value), 1);
  const ref = useRef(null);
  const at = (e) => {
    const box = ref.current.getBoundingClientRect();
    const i = Math.max(0, Math.min(data.length - 1, Math.floor(((e.clientX - box.left) / box.width) * data.length)));
    setPick(i); onPick?.(data[i]);
  };
  const shown = pick ?? data.length - 1;
  return (
    <div>
      <div className="mb-2 h-10">
        <div className="text-[13px] font-medium text-black/50 dark:text-white/50">{data[shown].label}</div>
        <div className="text-[22px] font-semibold tabular-nums tracking-tight">{format(data[shown].value)}</div>
      </div>
      <div ref={ref} className="flex touch-none items-end gap-[3px]" style={{ height }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); }} onPointerMove={(e) => e.buttons && at(e)}
        onPointerUp={() => setPick(null)} onPointerLeave={() => setPick(null)}>
        {data.map((d, i) => (
          <div key={i} className="flex-1 rounded-t-[4px] transition-opacity" style={{ height: `${Math.max(2, (d.value / max) * 100)}%`, background: color, opacity: pick === null || pick === i ? 1 : 0.35 }} />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-black/40 dark:text-white/40"><span>{data[0].short}</span><span>{data[data.length - 1].short}</span></div>
    </div>
  );
}

// Flat line chart with the same finger scrub
function Line({ data, color = TEAL, height = 120 }) {
  const [pick, setPick] = useState(null);
  const ref = useRef(null);
  const vals = data.map((d) => d.value), lo = Math.min(...vals), hi = Math.max(...vals);
  const pt = (v, i) => [(i / (data.length - 1)) * 100, 100 - ((v - lo) / (hi - lo || 1)) * 90 - 5];
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${pt(d.value, i).join(' ')}`).join(' ');
  const at = (e) => { const b = ref.current.getBoundingClientRect(); setPick(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - b.left) / b.width) * (data.length - 1))))); };
  const shown = pick ?? data.length - 1;
  const [px, py] = pt(data[shown].value, shown);
  return (
    <div>
      <div className="mb-2 h-10"><div className="text-[13px] font-medium text-black/50 dark:text-white/50">{data[shown].label}</div><div className="text-[22px] font-semibold tabular-nums tracking-tight">{money(data[shown].value, { cents: false })}</div></div>
      <div ref={ref} className="relative touch-none" style={{ height }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); }} onPointerMove={(e) => e.buttons && at(e)} onPointerUp={() => setPick(null)} onPointerLeave={() => setPick(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible"><path d={path} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
        {pick !== null && <div className="absolute inset-y-0 w-px bg-black/20 dark:bg-white/25" style={{ left: `${px}%` }} />}
        <div className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white dark:border-[#1c1c1e]" style={{ left: `${px}%`, top: `${py}%`, background: color }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-black/40 dark:text-white/40"><span>{data[0].short}</span><span>{data[data.length - 1].short}</span></div>
    </div>
  );
}

// Bottom sheet: slides up, swipe down on the handle to close
function Sheet({ open, onClose, title, children }) {
  const [drag, setDrag] = useState(0);
  const start = useRef(null);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30 animate-[iosFade_.2s_ease]" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto rounded-t-[28px] bg-[#f2f2f7] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[#1c1c1e] animate-[iosUp_.32s_cubic-bezier(.2,.8,.2,1)]"
        style={{ transform: `translateY(${drag}px)`, transition: start.current === null ? 'transform .25s' : 'none' }}>
        <div className="sticky top-0 z-10 bg-inherit px-4 pb-2 pt-2 touch-none"
          onPointerDown={(e) => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => start.current !== null && setDrag(Math.max(0, e.clientY - start.current))}
          onPointerUp={() => { const d = drag; start.current = null; setDrag(0); if (d > 90) onClose(); }}>
          <div className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-black/20 dark:bg-white/25" />
          <div className="flex items-center justify-between">
            <button onClick={onClose} className="text-[17px] text-[var(--accent)] cursor-pointer">Cancel</button>
            <div className="text-[17px] font-semibold">{title}</div>
            <div className="w-[54px]" />
          </div>
        </div>
        <div className="px-4 pt-2">{children}</div>
      </div>
    </div>
  );
}

// Swipe a row left to show Delete (like Mail)
function SwipeRow({ children, onDelete }) {
  const [x, setX] = useState(0);
  const s = useRef(null);
  return (
    <div className="relative overflow-hidden">
      <button onClick={onDelete} className="absolute inset-y-0 right-0 flex w-20 items-center justify-center bg-[#ff3b30] text-white cursor-pointer" aria-label="Delete"><Trash2 className="size-5" /></button>
      <div className="relative bg-white dark:bg-[#1c1c1e] touch-pan-y" style={{ transform: `translateX(${x}px)`, transition: s.current === null ? 'transform .25s' : 'none' }}
        onPointerDown={(e) => { s.current = { x: e.clientX, base: x }; }}
        onPointerMove={(e) => { if (!s.current) return; const d = e.clientX - s.current.x; if (Math.abs(d) > 6) setX(Math.min(0, Math.max(-80, s.current.base + d))); }}
        onPointerUp={() => { s.current = null; setX((v) => (v < -40 ? -80 : 0)); }} onPointerCancel={() => { s.current = null; setX(0); }}>
        {children}
      </div>
    </div>
  );
}

/* ---------- screens ---------- */

function monthTotals(txs) {
  const now = new Date(); const key = dayKey(now).slice(0, 7);
  const mine = txs.filter((t) => t.date.startsWith(key));
  const out = mine.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const inc = mine.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  return { out, inc };
}

function dailySeries(txs, days) {
  const res = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); const k = dayKey(d);
    const v = txs.filter((t) => t.type === 'expense' && t.date === k && t.category !== 'Rent').reduce((s, t) => s + t.amount, 0);
    res.push({ value: v, label: d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }), short: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) });
  }
  return res;
}

function Summary({ txs, go, openAdd, avatar }) {
  const { out, inc } = monthTotals(txs);
  const week = dailySeries(txs, 14);
  const budget = 1600, spentEx = out - 1150;
  return (
    <Page title="Summary" subtitle={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      right={<><GlassButton size="sm" aria-label="Add a transaction" onClick={openAdd} className="!px-2.5"><Plus /></GlassButton>{avatar}</>}>
      <Card onClick={() => go('health')} className="flex items-center gap-4">
        <div className="relative">
          <Rings pillars={health.pillars} size={118} />
          <div className="absolute inset-0 grid place-content-center text-center"><div className="text-[30px] font-bold leading-none tabular-nums">{health.score}</div><div className="text-[11px] text-black/45 dark:text-white/45">of 100</div></div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-1 text-[15px] font-semibold">Financial health <ChevronRight className="size-4 text-black/30 dark:text-white/30" /></div>
          {health.pillars.map((p) => (
            <div key={p.id} className="mt-1.5 flex items-center justify-between text-[15px]"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: p.color }} />{p.label}</span><span className="tabular-nums text-black/55 dark:text-white/55">{p.value}</span></div>
          ))}
        </div>
      </Card>

      <SectionTitle>Your next step</SectionTitle>
      <Card>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--accent)]/12 text-[var(--accent)]"><Target className="size-5" /></span>
          <div className="flex-1">
            <div className="text-[17px] font-semibold leading-snug">{nudges[0].title}</div>
            <p className="mt-1 text-[15px] leading-snug text-black/60 dark:text-white/60">{nudges[0].body}</p>
            <div className="mt-3 flex gap-2">
              <GlassButton size="sm" material="tinted" className="bg-[var(--accent)] text-white" onClick={() => go('debt')}>{nudges[0].action}</GlassButton>
              <GlassButton size="sm" onClick={() => go('advisor')}>Ask A.F.A.</GlassButton>
            </div>
          </div>
        </div>
      </Card>

      <SectionTitle action="Show all" onAction={() => go('spending')}>This month</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <Card onClick={() => go('spending')}><div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#ff375f]"><TrendingDown className="size-4" />Spent</div><div className="mt-2 text-[24px] font-semibold tabular-nums tracking-tight">{money(out, { cents: false })}</div><div className="text-[13px] text-black/45 dark:text-white/45">incl. rent</div></Card>
        <Card onClick={() => go('activity')}><div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent)]"><TrendingUp className="size-4" />Received</div><div className="mt-2 text-[24px] font-semibold tabular-nums tracking-tight">{money(inc, { cents: false })}</div><div className="text-[13px] text-black/45 dark:text-white/45">saved {Math.max(0, Math.round((1 - out / Math.max(inc, 1)) * 100))}%</div></Card>
      </div>
      <Card className="mt-3" onClick={() => go('spending')}>
        <div className="flex items-center justify-between text-[15px] font-semibold"><span>Budget (excl. rent)</span><span className="tabular-nums text-black/50 dark:text-white/50">{money(spentEx, { cents: false })} of {money(budget, { cents: false })}</span></div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/10"><div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${Math.min(100, (spentEx / budget) * 100)}%` }} /></div>
      </Card>

      <SectionTitle>Daily spending</SectionTitle>
      <Card><Bars data={week} /></Card>

      <SectionTitle>Alerts</SectionTitle>
      <Group>
        <Row icon={Info} color="#ff9f0a" title="Dining is 18% above usual" detail="$212 so far this month" onClick={() => go('spending')} />
        <Row icon={CreditCard} color="#ff375f" title="Card bill due in 5 days" detail="$486 on your credit card" onClick={() => go('debt')} />
        <Row icon={Sparkles} color="#5e5ce6" title="Weekend spending is 2.3× weekdays" detail="Mostly dining and taxis" onClick={() => go('advisor')} last />
      </Group>
    </Page>
  );
}

function HealthDetail({ back }) {
  return (
    <Page title="Financial health" back="Summary" onBack={back}>
      <div className="flex flex-col items-center py-4">
        <div className="relative"><Rings pillars={health.pillars} size={200} /><div className="absolute inset-0 grid place-content-center text-center"><div className="text-[52px] font-bold leading-none">{health.score}</div><div className="text-[13px] text-black/45 dark:text-white/45">of 100</div></div></div>
        <p className="mt-4 max-w-[300px] text-center text-[15px] text-black/60 dark:text-white/60">A mix of how you spend, how safe you are if income stops, and how much you invest.</p>
      </div>
      {health.pillars.map((p) => (
        <Card key={p.id} className="mb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[17px] font-semibold"><span className="size-3 rounded-full" style={{ background: p.color }} />{p.label}</div>
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-semibold tabular-nums">{p.value}</span>
              <GlassPopover>
                <GlassPopoverTrigger aria-label={`What is ${p.label}?`} className="!size-8 !px-0"><Info className="size-4" /></GlassPopoverTrigger>
                <GlassPopoverContent>
                  <GlassPopoverTitle>{p.label}</GlassPopoverTitle>
                  <GlassPopoverDescription>{p.id === 'spending' ? 'How often you stay inside your weekly limit, and how much of your income goes to needs versus wants.' : p.id === 'safety' ? 'How many months your savings would last without income, and how much high-interest debt you carry.' : 'The share of income you invest each month, and how spread out your investments are.'}</GlassPopoverDescription>
                </GlassPopoverContent>
              </GlassPopover>
            </div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full" style={{ background: `${p.color}22` }}><div className="h-full rounded-full" style={{ width: `${p.value}%`, background: p.color }} /></div>
          <p className="mt-2.5 text-[15px] text-black/60 dark:text-white/60">{p.note}</p>
        </Card>
      ))}
    </Page>
  );
}

function SpendingDetail({ txs, back }) {
  const [range, setRange] = useState('month');
  const days = range === 'week' ? 7 : range === 'month' ? 30 : 90;
  const series = useMemo(() => dailySeries(txs, days), [txs, days]);
  const since = (() => { const d = new Date(); d.setDate(d.getDate() - days + 1); return dayKey(d); })();
  const cats = useMemo(() => {
    const m = {};
    txs.filter((t) => t.type === 'expense' && t.date >= since).forEach((t) => { m[t.category] = (m[t.category] || 0) + t.amount; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [txs, since]);
  const total = cats.reduce((s, [, v]) => s + v, 0);
  return (
    <Page title="Spending" back="Summary" onBack={back}>
      <div className="mb-4 flex justify-center pt-2">
        <GlassTabs aria-label="Range" value={range} onValueChange={setRange} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'quarter', label: '3 Months' }]} />
      </div>
      <div className="px-1 pb-3"><div className="text-[13px] font-semibold uppercase tracking-wide text-black/45 dark:text-white/45">Total</div><div className="text-[34px] font-bold tabular-nums tracking-tight">{money(total, { cents: false })}</div></div>
      <Card><Bars data={series} color="#ff9f0a" /></Card>
      <SectionTitle>By category</SectionTitle>
      <Card>
        <div className="mb-4 flex h-3 overflow-hidden rounded-full">{cats.map(([c, v]) => <div key={c} style={{ width: `${(v / total) * 100}%`, background: CATEGORY_COLORS[c] || '#8e8e93' }} />)}</div>
        {cats.map(([c, v], i) => (
          <div key={c} className={`flex items-center justify-between py-2.5 text-[17px] ${i < cats.length - 1 ? 'border-b border-black/10 dark:border-white/10' : ''}`}>
            <span className="flex items-center gap-2.5"><span className="size-3 rounded-full" style={{ background: CATEGORY_COLORS[c] || '#8e8e93' }} />{c}</span>
            <span className="tabular-nums">{money(v, { cents: false })} <span className="ml-1 text-[13px] text-black/45 dark:text-white/45">{Math.round((v / total) * 100)}%</span></span>
          </div>
        ))}
      </Card>
    </Page>
  );
}

function ActivityScreen({ txs, setTxs, openAdd, avatar }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const shown = txs.filter((t) => (filter === 'all' || t.type === filter) && (!q || `${t.description} ${t.category}`.toLowerCase().includes(q.toLowerCase())));
  const byDay = shown.reduce((m, t) => { (m[t.date] ||= []).push(t); return m; }, {});
  const label = (k) => { const today = dayKey(new Date()); const y = new Date(); y.setDate(y.getDate() - 1); return k === today ? 'Today' : k === dayKey(y) ? 'Yesterday' : new Date(k + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }); };
  return (
    <Page title="Activity" right={<><GlassButton size="sm" aria-label="Add a transaction" onClick={openAdd} className="!px-2.5"><Plus /></GlassButton>{avatar}</>}>
      <GlassInput value={q} onValueChange={setQ} placeholder="Search transactions" start={<Search className="size-4 opacity-50" />} clearLabel="Clear search" className="mb-3 w-full" />
      <div className="mb-2 flex justify-center">
        <GlassTabs aria-label="Show" value={filter} onValueChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'expense', label: 'Spent' }, { value: 'income', label: 'Received' }]} />
      </div>
      <p className="mb-1 text-center text-[12px] text-black/40 dark:text-white/40">Swipe a row left to delete it</p>
      {Object.entries(byDay).slice(0, 14).map(([k, list]) => (
        <div key={k}>
          <div className="mb-1.5 mt-4 px-4 text-[13px] font-semibold uppercase tracking-wide text-black/45 dark:text-white/45">{label(k)}</div>
          <Group>
            {list.map((t, i) => (
              <SwipeRow key={t.id} onDelete={() => { setTxs((all) => all.filter((x) => x.id !== t.id)); toast('Transaction deleted', { description: `${t.description} · ${money(t.amount)}`, action: { label: 'Undo', onAction: () => setTxs((all) => [...all, t].sort((a, b) => b.date.localeCompare(a.date))) } }); }}>
                <div className="flex items-center gap-3 pl-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full text-white text-[13px] font-semibold" style={{ background: CATEGORY_COLORS[t.category] || '#8e8e93' }}>{t.category[0]}</span>
                  <div className={`flex flex-1 items-center py-2.5 pr-4 ${i < list.length - 1 ? 'border-b border-black/10 dark:border-white/10' : ''}`}>
                    <div className="flex-1"><div className="text-[17px]">{t.description}</div><div className="text-[13px] text-black/50 dark:text-white/50">{t.category} · {t.account}</div></div>
                    <div className={`text-[17px] tabular-nums ${t.type === 'income' ? 'text-[var(--accent)]' : ''}`}>{t.type === 'income' ? '+' : '−'}{money(t.amount)}</div>
                  </div>
                </div>
              </SwipeRow>
            ))}
          </Group>
        </div>
      ))}
    </Page>
  );
}

function InvestScreen({ avatar }) {
  const [view, setView] = useState('holdings');
  const total = holdings.reduce((s, h) => s + h.shares * h.price, 0);
  const curve = Array.from({ length: 30 }, (_, i) => ({ value: total * (0.92 + 0.08 * (i / 29)) + (Math.sin(i / 2.4) - Math.sin(29 / 2.4) * (i / 29)) * 120, label: i === 29 ? 'Today' : `${29 - i} day${29 - i === 1 ? '' : 's'} ago`, short: i === 0 ? '30 days ago' : 'Today' }));
  return (
    <Page title="Invest" right={avatar}>
      <div className="px-1"><div className="text-[34px] font-bold tabular-nums tracking-tight">{money(total, { cents: false })}</div><div className="text-[15px] font-semibold text-[var(--accent)]">+$412 (2.1%) this month</div></div>
      <div className="my-4 flex justify-center">
        <GlassTabs aria-label="Invest view" size="sm" value={view} onValueChange={setView} options={[{ value: 'holdings', label: 'Holdings' }, { value: 'analysis', label: 'Analysis' }, { value: 'paper', label: 'Practice' }]} />
      </div>
      {view === 'holdings' && (
        <>
          <Card><Line data={curve} /></Card>
          <SectionTitle>Holdings</SectionTitle>
          <Group>{holdings.map((h, i) => <Row key={h.symbol} title={h.symbol} detail={h.name} value={<span className={h.change >= 0 ? 'text-[var(--accent)]' : 'text-[#ff375f]'}>{money(h.shares * h.price, { cents: false })}</span>} onClick={() => {}} last={i === holdings.length - 1} />)}</Group>
        </>
      )}
      {view === 'analysis' && (
        <Card>
          <div className="text-[17px] font-semibold">AAPL · Apple</div>
          <p className="mt-1 text-[15px] text-black/60 dark:text-white/60">Fair value from 4 models: <b className="text-black dark:text-white">$214 to $248</b>. Price $231.40 is inside the range.</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[13px]">
            {[['2-week', 'Neutral'], ['6-month', 'Mild up'], ['Risk', 'Medium']].map(([a, b]) => <div key={a} className="rounded-2xl bg-black/5 py-2.5 dark:bg-white/8"><div className="text-black/45 dark:text-white/45">{a}</div><div className="font-semibold">{b}</div></div>)}
          </div>
        </Card>
      )}
      {view === 'paper' && (
        <Card>
          <div className="text-[17px] font-semibold">Practice account</div>
          <p className="mt-1 text-[15px] text-black/60 dark:text-white/60">Buy 2 shares of VOO at $541.20 with practice money. No real money moves.</p>
          <GlassSlideToConfirm className="mt-4 w-full" pendingLabel="Placing order" successLabel="Order placed" resetAfter={2400}
            onConfirm={() => new Promise((r) => setTimeout(r, 1000)).then(() => toast.success('Practice order placed', { description: '2 × VOO at $541.20' }))}>
            Slide to buy $1,082
          </GlassSlideToConfirm>
        </Card>
      )}
    </Page>
  );
}

function PlanScreen({ go, avatar }) {
  return (
    <Page title="Plan" right={avatar}>
      <Group>
        <Row icon={LineChart} color="#5e5ce6" title="Wealth Planner" detail="See how saving grows over time" onClick={() => go('wealth')} />
        <Row icon={CreditCard} color="#ff375f" title="Debt Health" detail="1 card · $1,200" onClick={() => go('debt')} />
        <Row icon={PiggyBank} color="#ff9f0a" title="Tax & Retirement" detail="Pension and tax estimates" onClick={() => go('tax')} last />
      </Group>
      <SectionTitle>Goal</SectionTitle>
      <Card>
        <div className="flex items-center justify-between text-[17px] font-semibold"><span>Emergency fund</span><span className="tabular-nums text-black/50 dark:text-white/50">$6,300 of $10,000</span></div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/10"><div className="h-full w-[63%] rounded-full bg-[var(--accent)]" /></div>
        <p className="mt-2 text-[15px] text-black/60 dark:text-white/60">At $350 a month you reach it in October.</p>
      </Card>
    </Page>
  );
}

function WealthPlanner({ back, scheme }) {
  const [monthly, setMonthly] = useState(400);
  const [rate, setRate] = useState(6);
  const [years, setYears] = useState(20);
  const r = rate / 100 / 12, n = years * 12;
  const fv = r ? monthly * ((Math.pow(1 + r, n) - 1) / r) : monthly * n;
  const paid = monthly * n;
  return (
    <Page title="Wealth Planner" back="Plan" onBack={back}>
      <Card className="text-center">
        <div className="text-[13px] font-semibold uppercase tracking-wide text-black/45 dark:text-white/45">In {years} years</div>
        <div className="text-[40px] font-bold tabular-nums tracking-tight">{money(fv, { cents: false })}</div>
        <div className="text-[15px] text-black/55 dark:text-white/55">You put in {money(paid, { cents: false })}. Growth adds {money(fv - paid, { cents: false })}.</div>
      </Card>
      <Card className="mt-3 space-y-5">
        <div><RangeSlider theme={scheme} label={`Save each month · ${money(monthly, { cents: false })}`} min={50} max={2000} step={50} value={monthly} onChange={setMonthly} startIcon="none" endIcon="none" showValue={false} color={TEAL} /></div>
        <div><RangeSlider theme={scheme} label={`Yearly return · ${`${rate}%`}`} min={0} max={12} step={0.5} value={rate} onChange={setRate} startIcon="none" endIcon="none" showValue={false} color={TEAL} /></div>
        <div><RangeSlider theme={scheme} label={`Years · ${String(years)}`} min={1} max={40} step={1} value={years} onChange={setYears} startIcon="none" endIcon="none" showValue={false} color={TEAL} /></div>
      </Card>
    </Page>
  );
}

function Placeholder({ title, back, backLabel, text }) {
  return <Page title={title} back={backLabel} onBack={back}><Card><p className="text-[15px] text-black/60 dark:text-white/60">{text}</p></Card></Page>;
}

function Advisor({ avatar }) {
  const [msgs, setMsgs] = useState([{ me: false, text: 'Hi Sam! Your score is 74. The quickest win is your credit card: paying $150 a month clears it by July and saves about $180 in interest. What would you like to look at?' }]);
  const [text, setText] = useState('');
  const send = (t) => { if (!t.trim()) return; setMsgs((m) => [...m, { me: true, text: t }, { me: false, text: 'In the full app this answer comes from A.F.A. AI, using your own numbers.' }]); setText(''); };
  return (
    <div className="absolute inset-0 flex flex-col">
      <header className="flex h-[52px] items-center justify-between border-b border-black/10 bg-[#f2f2f7]/80 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-black/75">
        <div className="w-10" /><div className="flex items-center gap-2 text-[17px] font-semibold"><span className="grid size-7 place-items-center rounded-full bg-[var(--accent)] text-white"><Bot className="size-4" /></span>A.F.A.</div>{avatar}
      </header>
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
        {msgs.map((m, i) => <div key={i} className={`max-w-[80%] rounded-[20px] px-3.5 py-2 text-[17px] leading-snug ${m.me ? 'ml-auto bg-[var(--accent)] text-white' : 'bg-white dark:bg-[#26262a]'}`}>{m.text}</div>)}
      </div>
      <div className="px-3 pb-[calc(96px+env(safe-area-inset-bottom))]">
        <div className="mb-2 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {['Why is my score 74?', 'Can I afford a $900 phone?', 'How do I start investing?'].map((s) => <GlassButton key={s} size="sm" onClick={() => send(s)} className="shrink-0">{s}</GlassButton>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2">
          <GlassInput value={text} onValueChange={setText} placeholder="Ask about your money" className="flex-1" clearable={false} />
          <GlassButton size="md" material="tinted" className="bg-[var(--accent)] text-white !px-3" aria-label="Send" type="submit"><Send /></GlassButton>
        </form>
      </div>
    </div>
  );
}

const EXPENSE = ['Dining', 'Groceries', 'Coffee', 'Transport', 'Shopping', 'Subscriptions', 'Utilities', 'Fun'];
const INCOME = ['Salary', 'Freelance'];

function AddSheet({ open, onClose, onSave }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState('Dining');
  const [account, setAccount] = useState('Debit card');
  const [note, setNote] = useState('');
  useEffect(() => { if (open) { setAmount(''); setNote(''); } }, [open]);
  const cats = type === 'income' ? INCOME : EXPENSE;
  return (
    <Sheet open={open} onClose={onClose} title="New transaction">
      <div className="flex justify-center"><GlassTabs aria-label="Type" value={type} onValueChange={(v) => { setType(v); setCat(v === 'income' ? 'Salary' : 'Dining'); }} options={[{ value: 'expense', label: 'Spent' }, { value: 'income', label: 'Received' }]} /></div>
      <div className="flex items-center justify-center py-5 text-[52px] font-bold tracking-tight">
        <span className={amount ? '' : 'text-black/20 dark:text-white/20'}>$</span>
        <input inputMode="decimal" autoFocus value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} placeholder="0" aria-label="Amount" style={{ width: `${Math.max(1, amount.length) * 0.62}em` }}
          className="w-auto min-w-[1ch] bg-transparent text-left text-[52px] font-bold tabular-nums tracking-tight outline-hidden placeholder:text-black/20 dark:placeholder:text-white/20" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[12px] cursor-pointer ${cat === c ? 'bg-white ring-2 ring-[var(--accent)] dark:bg-[#2c2c2e]' : 'bg-white dark:bg-[#2c2c2e]'}`}>
            <span className="grid size-8 place-items-center rounded-full text-white text-[13px] font-semibold" style={{ background: CATEGORY_COLORS[c] || '#8e8e93' }}>{c[0]}</span>{c}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <GlassInput value={note} onValueChange={setNote} placeholder="Note (optional)" className="w-full" />
        <GlassSelect label="Paid with" value={account} onValueChange={(v) => v && setAccount(v)} options={['Debit card', 'Credit card', 'Bank account', 'Cash'].map((a) => ({ value: a, label: a }))} className="w-full" />
      </div>
      <GlassButton size="lg" material="tinted" className="mt-5 w-full bg-[var(--accent)] text-white" onClick={() => {
        const n = parseFloat(amount); if (!(n > 0)) { toast('Enter an amount first'); return; }
        onSave({ id: `n${Date.now()}`, type, category: cat, description: note || cat, amount: n, date: dayKey(new Date()), account }); onClose();
      }}>Save</GlassButton>
    </Sheet>
  );
}

function AccountSheet({ open, onClose, pref, setPref, scheme }) {
  const [notify, setNotify] = useState(true);
  const [applePay, setApplePay] = useState(false);
  return (
    <Sheet open={open} onClose={onClose} title="Account">
      <div className="mb-5 flex flex-col items-center"><div className="grid size-20 place-items-center rounded-full bg-[var(--accent)] text-[28px] font-semibold text-white">SL</div><div className="mt-2 text-[20px] font-semibold">Sam Lee</div><div className="text-[15px] text-black/50 dark:text-white/50">sam@example.com</div></div>
      <div className="mb-1.5 px-4 text-[13px] uppercase text-black/45 dark:text-white/45">Appearance</div>
      <div className="mb-5 flex justify-center"><GlassTabs aria-label="Appearance" value={pref} onValueChange={setPref} options={[{ value: 'system', label: 'Automatic' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} /></div>
      <Group>
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 dark:border-white/10"><span className="flex items-center gap-3 text-[17px]"><span className="grid size-[30px] place-items-center rounded-[8px] bg-[#ff3b30] text-white"><Bell className="size-[18px]" /></span>Nudges</span><Switch theme={scheme} size="sm" checked={notify} onChange={setNotify} color={TEAL} label="" /></div>
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 dark:border-white/10"><span className="flex items-center gap-3 text-[17px]"><span className="grid size-[30px] place-items-center rounded-[8px] bg-black text-white"><Wallet className="size-[18px]" /></span>Apple Pay sync</span><Switch theme={scheme} size="sm" checked={applePay} onChange={setApplePay} color={TEAL} label="" /></div>
        <Row icon={Globe} color="#0a84ff" title="Currency" value="USD" onClick={() => {}} />
        <Row icon={Landmark} color="#30b37a" title="Budget & income" onClick={() => {}} last />
      </Group>
      <div className="mt-5"><Group><button className="w-full py-3 text-center text-[17px] text-[#ff3b30] cursor-pointer">Sign out</button></Group></div>
    </Sheet>
  );
}

/* ---------- shell ---------- */

const TABS = [
  { value: 'summary', label: 'Summary', icon: Activity },
  { value: 'activity', label: 'Activity', icon: Wallet },
  { value: 'invest', label: 'Invest', icon: TrendingUp },
  { value: 'plan', label: 'Plan', icon: Target },
  { value: 'advisor', label: 'Advisor', icon: Bot }
];
const DETAIL_TAB = { health: 'summary', spending: 'summary', wealth: 'plan', debt: 'plan', tax: 'plan' };

export default function IosApp() {
  const [pref, setPref] = useState('system');
  const scheme = useScheme(pref);
  const [tab, setTab] = useState('summary');
  const [detail, setDetail] = useState(null);
  const [txs, setTxs] = useState(SEED);
  const [adding, setAdding] = useState(false);
  const [account, setAccount] = useState(false);
  const [rootEl, setRootEl] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', scheme === 'dark');
    document.body.style.background = scheme === 'dark' ? '#000' : '#f2f2f7';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', scheme === 'dark' ? '#000000' : '#f2f2f7');
  }, [scheme]);

  // A real-time nudge a moment after opening, as the real app would send it
  useEffect(() => { const t = setTimeout(() => toast(nudges[1].title, { description: nudges[1].body, action: { label: nudges[1].action, onAction: () => { setTab('summary'); setDetail('spending'); } } }), 1800); return () => clearTimeout(t); }, []);

  const go = (where) => {
    if (TABS.some((t) => t.value === where)) { setTab(where); setDetail(null); return; }
    setTab(DETAIL_TAB[where] || tab); setDetail(where);
  };
  const back = () => setDetail(null);
  const avatar = <button onClick={() => setAccount(true)} aria-label="Account" className="grid size-8 place-items-center rounded-full bg-[var(--accent)] text-[13px] font-semibold text-white cursor-pointer">SL</button>;
  const openAdd = () => setAdding(true);
  const save = (t) => {
    setTxs((all) => [t, ...all]);
    toast.success(`Saved ${money(t.amount)}`, { description: `${t.category} · ${t.account}` });
    if (t.type === 'expense' && t.category === 'Dining') setTimeout(() => toast('82% of your dining budget used', { description: '$38 left for the rest of the month.' }), 1400);
  };

  let screen;
  if (detail === 'health') screen = <HealthDetail back={back} />;
  else if (detail === 'spending') screen = <SpendingDetail txs={txs} back={back} />;
  else if (detail === 'wealth') screen = <WealthPlanner back={back} scheme={scheme} />;
  else if (detail === 'debt') screen = <Placeholder title="Debt Health" backLabel={tab === 'summary' ? 'Summary' : 'Plan'} back={back} text="Every card and loan, the payoff order (highest interest first or smallest first) and the date you become debt-free. Same features as today, in this layout." />;
  else if (detail === 'tax') screen = <Placeholder title="Tax & Retirement" backLabel="Plan" back={back} text="Pension contributions and tax estimates for your country. Same features as today, in this layout." />;
  else if (tab === 'summary') screen = <Summary txs={txs} go={go} openAdd={openAdd} avatar={avatar} />;
  else if (tab === 'activity') screen = <ActivityScreen txs={txs} setTxs={setTxs} openAdd={openAdd} avatar={avatar} />;
  else if (tab === 'invest') screen = <InvestScreen avatar={avatar} />;
  else if (tab === 'plan') screen = <PlanScreen go={go} avatar={avatar} />;
  else screen = <Advisor avatar={avatar} />;

  return (
    <div ref={setRootEl} className="ios-app fixed inset-0 overflow-hidden bg-[#f2f2f7] text-black antialiased dark:bg-black dark:text-white" style={{ '--accent': scheme === 'dark' ? '#2ec4b3' : TEAL, fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif' }}>
      <style>{`@keyframes iosFade{from{opacity:0}}@keyframes iosUp{from{transform:translateY(100%)}}.ios-tabs>button{height:54px!important;padding:0 13px!important;min-width:62px}.ios-tabs>button svg{width:22px!important;height:22px!important}`}</style>
      <div key={`${tab}-${detail}`} className="absolute inset-0 animate-[iosFade_.18s_ease]">{screen}</div>

      {/* Floating glass tab bar */}
      <nav className="ios-tabbar pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto rounded-full bg-white/70 shadow-[0_6px_24px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:bg-[#1c1c1e]/80">
          <GlassTabs aria-label="Sections" size="lg" value={tab} onValueChange={(v) => { setTab(v); setDetail(null); }}
            className="ios-tabs !bg-transparent"
            options={TABS.map((t) => ({ value: t.value, 'aria-label': t.label, label: <span className="flex flex-col items-center gap-0.5"><t.icon className="size-[22px]" strokeWidth={tab === t.value ? 2.3 : 1.8} /><span className="text-[10px] font-medium">{t.label}</span></span> }))} />
        </div>
      </nav>

      <AddSheet open={adding} onClose={() => setAdding(false)} onSave={save} />
      <AccountSheet open={account} onClose={() => setAccount(false)} pref={pref} setPref={setPref} scheme={scheme} />
      {rootEl && <GlassToaster title="Nudges" gather={false} container={rootEl} />}
    </div>
  );
}
