<script lang="ts">
  import { L } from '../i18n';
  import type { LinesSpec } from '../core/types';
  import { fmt } from '../core/utils/format';

  let { spec }: { spec: LinesSpec } = $props();
  const W = 520, H = 260, PL = 48, PR = 14, PT = 14, PB = 44;
  const iw = W - PL - PR, ih = H - PT - PB;
  const COLORS = ['#4f46e5', '#0d9488', '#e11d48', '#d97706', '#7c3aed', '#0284c7'];

  const v = $derived.by(() => {
    const all = spec.series.flatMap((s) => s.ys);
    let lo = Math.min(...all), hi = Math.max(...all);
    const pad = (hi - lo || 1) * 0.12; lo -= pad; hi += pad;
    const k = spec.xLabels.length;
    const sx = (i: number) => PL + (k === 1 ? iw / 2 : iw * 0.08 + (iw * 0.84 * i) / (k - 1));
    const sy = (y: number) => PT + ih - ((y - lo) / (hi - lo)) * ih;
    const step0 = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(step0));
    const st = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0) ?? step0;
    const yt: { p: number; l: string }[] = [];
    for (let t = Math.ceil(lo / st) * st; t <= hi + 1e-9; t += st) yt.push({ p: sy(t), l: fmt(+t.toFixed(10), 3) });
    return {
      xt: spec.xLabels.map((l, i) => ({ p: sx(i), l })),
      yt,
      lines: spec.series.map((s, j) => ({ label: s.label, color: COLORS[j % COLORS.length], pts: s.ys.map((y, i) => ({ x: sx(i), y: sy(y) })) })),
    };
  });
</script>

<figure class="lp">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label={L("Etkileşim grafiği", "Interaction plot")}>
    {#each v.yt as t}
      <line x1={PL} x2={W - PR} y1={t.p} y2={t.p} class="grid" />
      <text x={PL - 6} y={t.p + 4} class="tick" text-anchor="end">{t.l}</text>
    {/each}
    <line x1={PL} x2={W - PR} y1={PT + ih} y2={PT + ih} class="axis" />
    {#each v.xt as t}<text x={t.p} y={PT + ih + 16} class="tick" text-anchor="middle">{t.l}</text>{/each}
    <text x={PL + iw / 2} y={H - 6} class="lab" text-anchor="middle">{spec.xTitle}</text>
    {#each v.lines as l}
      <polyline points={l.pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={l.color} stroke-width="2.4" />
      {#each l.pts as p}<circle cx={p.x} cy={p.y} r="4" fill={l.color} />{/each}
    {/each}
  </svg>
  <figcaption>
    {#each v.lines as l}<span class="key" style="background:{l.color}"></span> {l.label}{/each}
    <span class="muted">{L("· hücre ortalamaları", "· cell means")}</span>
  </figcaption>
</figure>

<style>
  .lp { margin: 8px 0 0; }
  svg { width: 100%; height: auto; display: block; max-width: 640px; }
  .grid { stroke: #e2e8f0; }
  .axis { stroke: #94a3b8; }
  .tick { font-size: 11px; fill: #475569; }
  .lab { font-size: 12px; fill: #334155; font-weight: 600; }
  figcaption { font-size: 0.8rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .key { display: inline-block; width: 12px; height: 4px; border-radius: 2px; margin-left: 6px; }
</style>
