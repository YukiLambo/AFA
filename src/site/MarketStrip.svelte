<script lang="ts">
  // Live market row on the home page: three US indices (Tencent quote feed) and two coins (CoinGecko),
  // refreshed every minute. Loads only when it scrolls into view (client:visible).
  import { onMount } from 'svelte'

  type Quote = { price?: number; pct?: number }
  const LIVE = [
    { id: 'usINX', label: 'S&P 500' },
    { id: 'usIXIC', label: 'Nasdaq' },
    { id: 'usDJI', label: 'Dow Jones' },
    { id: 'bitcoin', label: 'Bitcoin', crypto: true },
    { id: 'ethereum', label: 'Ether', crypto: true },
  ]
  let quotes = $state<Record<string, Quote>>({})
  let updated = $state<Date | null>(null)

  const fmt = (v: number | undefined, crypto?: boolean) =>
    v == null || !Number.isFinite(v) ? '—' : (crypto ? '$' : '') + v.toLocaleString('en-US', { maximumFractionDigits: crypto ? 0 : 2, minimumFractionDigits: crypto ? 0 : 2 })
  const pct = (p: number | undefined) => (Number.isFinite(p) ? `${p! > 0 ? '+' : p! < 0 ? '−' : ''}${Math.abs(p!).toFixed(2)}%` : '')

  async function load() {
    const next: Record<string, Quote> = {}
    const idx = LIVE.filter((i) => !i.crypto).map((i) => i.id)
    await Promise.all([
      fetch(`https://qt.gtimg.cn/q=${idx.join(',')}&_=${Date.now()}`)
        .then((r) => r.arrayBuffer())
        .then((buf) => {
          new TextDecoder('gbk').decode(buf).split(';').forEach((line) => {
            const m = line.match(/v_(\w+)="([^"]*)"/)
            if (!m) return
            const f = m[2].split('~')
            next[m[1]] = { price: Number(f[3]), pct: Number(f[32]) }
          })
        })
        .catch(() => {}),
      fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true')
        .then((r) => r.json())
        .then((j) => {
          for (const id of ['bitcoin', 'ethereum']) if (j?.[id]) next[id] = { price: j[id].usd, pct: j[id].usd_24h_change }
        })
        .catch(() => {}),
    ])
    if (Object.keys(next).length) {
      quotes = { ...quotes, ...next }
      updated = new Date()
    }
  }

  onMount(() => {
    load()
    const t = setInterval(load, 60000)
    return () => clearInterval(t)
  })
</script>

<div class="flex flex-col gap-sm">
  <dl class="grid gap-lg m(0) grid-cols(2) grid-cols(3)@container(--2xl) grid-cols(5)@container(--4xl)" aria-live="polite">
    {#each LIVE as item (item.id)}
      {@const q = quotes[item.id] || {}}
      <div class="stat">
        <dt class="stat-label">{item.label}</dt>
        <dd class="stat-row m(0)">
          <span class="stat-value">{fmt(q.price, item.crypto)}</span>
          {#if Number.isFinite(q.pct)}
            <span class={['stat-delta', q.pct! >= 0 ? 'stat-delta-up' : 'stat-delta-down']}>{pct(q.pct)}</span>
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
  <p class="m(0) text-xs fg-text-muted">{updated ? `Live · updated ${updated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Loading live prices…'}</p>
</div>
