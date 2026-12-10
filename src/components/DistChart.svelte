<script lang="ts">
  import type { ChartSpec } from '../core/types';
  import { dnorm } from '../core/distributions/normal';
  import { dchisq, dt } from '../core/distributions/continuous';
  import { fmt } from '../core/utils/format';

  let { spec }: { spec: ChartSpec } = $props();
  const clipId = `clip-${Math.random().toString(36).slice(2, 9)}`;

  const W = 640, H = 230, PL = 36, PR = 14, PT = 22, PB = 40;
  const iw = W - PL - PR, ih = H - PT - PB;

  const view = $derived.by(() => {
    if (spec.kind === 'discrete') {
      const n = spec.xs.length;
      const maxP = Math.max(...spec.ps);
      const bw = iw / n;
      // gözlenen değer: ≤ olan en büyük destek noktası (kesirli istatistikler için)
      let obsIdx = 0;
      spec.xs.forEach((x, i) => { if (x <= spec.observed + 1e-9) obsIdx = i; });
      const bars = spec.xs.map((_, i) => ({
        x: PL + i * bw,
        w: Math.max(bw - (n > 120 ? 0 : 1), 0.6),
        h: (spec.ps[i] / maxP) * ih,
        reject: spec.reject[i],
        obs: i === obsIdx,
      }));
      const step = Math.max(1, Math.ceil(n / 8));
      const ticks = spec.xs
        .map((x, i) => ({ i, x }))
        .filter(({ i }) => i % step === 0 || i === n - 1)
        .map(({ i, x }) => ({ x: PL + (i + 0.5) * bw, label: fmt(x, spec.digits ?? 2) }));
      return { kind: 'discrete' as const, bars, ticks, obsX: PL + (obsIdx + 0.5) * bw };
    }

    const { dist, df = 1 } = spec;
    const pdf = (x: number) => (dist === 'normal' ? dnorm(x) : dist === 't' ? dt(x, df) : dchisq(x, df));
    let lo: number, hi: number;
    if (dist === 'chisq') {
      lo = 0;
      hi = Math.max(spec.critical * 1.5, spec.observed * 1.1, df + 4 * Math.sqrt(2 * df));
    } else {
      lo = -4; hi = 4;
    }
    const N = 240;
    const eps = (hi - lo) / 200; // ki-kare sd=1'de sıfırda sonsuza gider: tepeyi sınırla
    const safe = (x: number) => (dist === 'chisq' ? Math.max(x, eps) : x);
    const xsGrid = Array.from({ length: N + 1 }, (_, i) => lo + ((hi - lo) * i) / N);
    const ys = xsGrid.map((x) => pdf(safe(x)));
    // ki-kare sd ≤ 2'de sıfır yakınındaki tepe, kuyruğu görünmez kılar: ölçeği biraz sağdan al
    const yMax = dist === 'chisq' && df <= 2 ? pdf((hi - lo) * 0.08) : Math.max(...ys);
    const sx = (x: number) => PL + ((x - lo) / (hi - lo)) * iw;
    const sy = (d: number) => PT + ih - (Math.min(d, yMax * 1.6) / yMax) * ih; // üstü clipPath ile kesilir
    const curve = xsGrid.map((x, i) => `${sx(x).toFixed(1)},${sy(ys[i]).toFixed(1)}`).join(' ');
    const area = (a: number, b: number) => {
      if (b <= a) return '';
      const p: string[] = [`${sx(a).toFixed(1)},${sy(0).toFixed(1)}`];
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const x = a + ((b - a) * i) / steps;
        p.push(`${sx(x).toFixed(1)},${sy(pdf(safe(x))).toFixed(1)}`);
      }
      p.push(`${sx(b).toFixed(1)},${sy(0).toFixed(1)}`);
      return p.join(' ');
    };
    const c = spec.critical;
    const regions: string[] = [];
    const crits: number[] = [];
    if (spec.alternative === 'upper') { regions.push(area(c, hi)); crits.push(c); }
    else {
      if (spec.alternative !== 'greater') { regions.push(area(lo, Math.max(lo, -c))); crits.push(-c); }
      if (spec.alternative !== 'less') { regions.push(area(Math.min(hi, c), hi)); crits.push(c); }
    }
    const tickVals = dist === 'chisq' ? niceTicks(lo, hi) : [-3, -2, -1, 0, 1, 2, 3];
    return {
      kind: 'continuous' as const,
      curve,
      regions: regions.filter(Boolean),
      crits: crits.map((v) => ({ x: sx(v), label: fmt(v, 3) })),
      obsX: sx(Math.max(lo, Math.min(hi, spec.observed))),
      ticks: tickVals.map((v) => ({ x: sx(v), label: fmt(v, 1) })),
      baseY: sy(0),
    };
  });

  function niceTicks(lo: number, hi: number) {
    const raw = (hi - lo) / 6;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
    const out: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(+v.toFixed(6));
    return out;
  }

  const distName = $derived(
    spec.kind === 'discrete'
      ? `H₀ altında ${spec.xLabel} için kesin dağılım`
      : spec.dist === 'normal' ? 'Standart normal dağılım'
      : spec.dist === 't' ? `t dağılımı (sd = ${spec.df})`
      : `Ki-kare dağılımı (sd = ${spec.df})`,
  );
  const obsLeft = $derived(view.obsX > W * 0.6);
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
      <line x1={view.obsX} x2={view.obsX} y1={PT - 6} y2={PT + ih} class="obsline" />
      <text x={view.obsX} y={PT - 8} class="obslabel" dx={obsLeft ? -4 : 4} text-anchor={obsLeft ? 'end' : 'start'}>gözlenen {spec.xLabel} = {fmt(spec.observed, 4)}</text>
    {:else}
      <defs><clipPath id={clipId}><rect x={PL} y={PT - 2} width={iw} height={ih + 4} /></clipPath></defs>
      <g clip-path="url(#{clipId})">
        {#each view.regions as r}
          <polygon points={r} class="region" />
        {/each}
        <polyline points={view.curve} class="curve" />
      </g>
      <line x1={PL} x2={W - PR} y1={view.baseY} y2={view.baseY} class="axis" />
      {#each view.ticks as t}
        <text x={t.x} y={view.baseY + 15} class="tick">{t.label}</text>
      {/each}
      {#each view.crits as c}
        <line x1={c.x} x2={c.x} y1={PT + 20} y2={view.baseY} class="critline" />
        <text x={c.x} y={view.baseY + 30} class="critlabel">{c.label}</text>
      {/each}
      <line x1={view.obsX} x2={view.obsX} y1={PT - 6} y2={view.baseY} class="obsline" />
      <text x={view.obsX} y={PT - 8} class="obslabel" dx={obsLeft ? -4 : 4} text-anchor={obsLeft ? 'end' : 'start'}>{spec.xLabel} = {fmt(spec.observed, 3)}</text>
    {/if}
  </svg>
  <figcaption>
    <span class="key rej"></span> {spec.kind === 'discrete' && spec.rejectLabel ? spec.rejectLabel : 'Ret bölgesi'}
    <span class="key obs"></span> Gözlenen değer
    <span class="muted">· {distName}</span>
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
