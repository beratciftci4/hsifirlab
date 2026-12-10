<script lang="ts">
  import type { ChartSpec } from '../core/types';
  import { dnorm } from '../core/distributions/normal';
  import { fmt } from '../core/utils/format';

  let { spec }: { spec: ChartSpec } = $props();

  const W = 640, H = 230, PL = 36, PR = 14, PT = 16, PB = 40;
  const iw = W - PL - PR, ih = H - PT - PB;

  const view = $derived.by(() => {
    if (spec.kind === 'discrete') {
      const n = spec.xs.length;
      const maxP = Math.max(...spec.ps);
      const bw = iw / n;
      const bars = spec.xs.map((x, i) => ({
        x: PL + i * bw,
        w: Math.max(bw - (n > 120 ? 0 : 1), 0.6),
        h: (spec.ps[i] / maxP) * ih,
        reject: spec.reject[i],
        obs: x === Math.floor(spec.observed + 1e-9),
      }));
      const step = Math.max(1, Math.ceil(n / 8));
      const ticks = spec.xs.filter((_, i) => i % step === 0 || i === n - 1).map((x) => ({ x: PL + (x + 0.5) * bw, label: String(x) }));
      const obsX = PL + (spec.observed + 0.5) * bw;
      return { kind: 'discrete' as const, bars, ticks, obsX };
    } else {
      const lo = -4, hi = 4;
      const sx = (z: number) => PL + ((z - lo) / (hi - lo)) * iw;
      const sy = (d: number) => PT + ih - (d / dnorm(0)) * ih;
      const pts: string[] = [];
      for (let z = lo; z <= hi + 1e-9; z += 0.05) pts.push(`${sx(z).toFixed(1)},${sy(dnorm(z)).toFixed(1)}`);
      const area = (a: number, b: number) => {
        const p: string[] = [`${sx(a).toFixed(1)},${sy(0).toFixed(1)}`];
        for (let z = a; z <= b + 1e-9; z += 0.02) p.push(`${sx(z).toFixed(1)},${sy(dnorm(z)).toFixed(1)}`);
        p.push(`${sx(b).toFixed(1)},${sy(0).toFixed(1)}`);
        return p.join(' ');
      };
      const c = spec.critical;
      const regions: string[] = [];
      if (spec.alternative !== 'greater') regions.push(area(lo, Math.max(lo, -c)));
      if (spec.alternative !== 'less') regions.push(area(Math.min(hi, c), hi));
      const crits = spec.alternative === 'two.sided' ? [-c, c] : spec.alternative === 'greater' ? [c] : [-c];
      const zObs = Math.max(lo, Math.min(hi, spec.observed));
      return {
        kind: 'normal' as const,
        curve: pts.join(' '),
        regions,
        crits: crits.map((v) => ({ x: sx(v), label: fmt(v, 3) })),
        obsX: sx(zObs),
        ticks: [-3, -2, -1, 0, 1, 2, 3].map((v) => ({ x: sx(v), label: String(v) })),
        baseY: sy(0),
      };
    }
  });
</script>

<figure class="chart">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label="Örnekleme dağılımı ve ret bölgesi">
    {#if view.kind === 'discrete'}
      {#each view.bars as b}
        <rect x={b.x} y={PT + ih - b.h} width={b.w} height={b.h} class:rej={b.reject} class:obs={b.obs} class="bar" />
      {/each}
      <line x1={PL} x2={W - PR} y1={PT + ih} y2={PT + ih} class="axis" />
      {#each view.ticks as t}
        <text x={t.x} y={PT + ih + 15} class="tick">{t.label}</text>
      {/each}
      <line x1={view.obsX} x2={view.obsX} y1={PT - 4} y2={PT + ih} class="obsline" />
      <text x={view.obsX} y={PT + 6} class="obslabel" dx={view.obsX > W * 0.6 ? -4 : 4} text-anchor={view.obsX > W * 0.6 ? 'end' : 'start'}>gözlenen {spec.xLabel} = {fmt(spec.observed)}</text>
    {:else}
      {#each view.regions as r}
        <polygon points={r} class="region" />
      {/each}
      <polyline points={view.curve} class="curve" />
      <line x1={PL} x2={W - PR} y1={view.baseY} y2={view.baseY} class="axis" />
      {#each view.ticks as t}
        <text x={t.x} y={view.baseY + 15} class="tick">{t.label}</text>
      {/each}
      {#each view.crits as c}
        <line x1={c.x} x2={c.x} y1={PT + 20} y2={view.baseY} class="critline" />
        <text x={c.x} y={view.baseY + 30} class="critlabel">{c.label}</text>
      {/each}
      <line x1={view.obsX} x2={view.obsX} y1={PT - 4} y2={view.baseY} class="obsline" />
      <text x={view.obsX} y={PT + 6} class="obslabel" dx={view.obsX > W * 0.6 ? -4 : 4} text-anchor={view.obsX > W * 0.6 ? 'end' : 'start'}>z = {fmt(spec.observed, 3)}</text>
    {/if}
  </svg>
  <figcaption>
    <span class="key rej"></span> Ret bölgesi
    <span class="key obs"></span> Gözlenen değer
    {#if spec.kind === 'discrete'}<span class="muted">· H₀ altında {spec.xLabel}'nın kesin dağılımı</span>{:else}<span class="muted">· Standart normal dağılım</span>{/if}
  </figcaption>
</figure>

<style>
  .chart { margin: 8px 0 0; }
  svg { width: 100%; height: auto; display: block; }
  .bar { fill: #c7d2fe; }
  .bar.rej { fill: #f43f5e; }
  .bar.obs { stroke: #0f172a; stroke-width: 1.5; }
  .axis { stroke: #94a3b8; }
  .tick { font-size: 11px; fill: #475569; text-anchor: middle; }
  .curve { fill: none; stroke: #4f46e5; stroke-width: 2.2; }
  .region { fill: #f43f5e; opacity: 0.55; }
  .critline { stroke: #e11d48; stroke-dasharray: 4 3; }
  .critlabel { font-size: 11px; fill: #e11d48; text-anchor: middle; font-weight: 600; }
  .obsline { stroke: #0f172a; stroke-width: 2; }
  .obslabel { font-size: 12px; fill: #0f172a; font-weight: 600; }
  figcaption { font-size: 0.8rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .key { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-left: 6px; }
  .key.rej { background: #f43f5e; }
  .key.obs { background: #0f172a; }
</style>
