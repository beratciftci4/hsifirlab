<script lang="ts">
  import { L } from '../i18n';
  import type { ScatterSpec } from '../core/types';
  import { fmt } from '../core/utils/format';

  let { spec }: { spec: ScatterSpec } = $props();
  const clipId = `scclip-${Math.random().toString(36).slice(2, 9)}`;
  const W = 520, H = 280, PL = 48, PR = 14, PT = 14, PB = 40;
  const iw = W - PL - PR, ih = H - PT - PB;

  function ticks(lo: number, hi: number) {
    const step0 = (hi - lo) / 5 || 1;
    const mag = 10 ** Math.floor(Math.log10(step0));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0) ?? step0;
    const out: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }

  const v = $derived.by(() => {
    const { x, y } = spec;
    let x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    if (spec.line) {
      const l = spec.line;
      y0 = Math.min(y0, l.b0 + l.b1 * x0, l.b0 + l.b1 * x1); y1 = Math.max(y1, l.b0 + l.b1 * x0, l.b0 + l.b1 * x1);
    }
    const px = (x1 - x0 || 1) * 0.07, py = (y1 - y0 || 1) * 0.08;
    x0 -= px; x1 += px; y0 -= py; y1 += py;
    const sx = (t: number) => PL + ((t - x0) / (x1 - x0)) * iw;
    const sy = (t: number) => PT + ih - ((t - y0) / (y1 - y0)) * ih;
    const line = spec.line ? { x1: sx(x0), y1: sy(spec.line.b0 + spec.line.b1 * x0), x2: sx(x1), y2: sy(spec.line.b0 + spec.line.b1 * x1) } : null;
    return {
      pts: x.map((t, i) => ({ cx: sx(t), cy: sy(y[i]) })),
      xt: ticks(x0, x1).map((t) => ({ p: sx(t), l: fmt(t, 3) })),
      yt: ticks(y0, y1).map((t) => ({ p: sy(t), l: fmt(t, 3) })),
      line,
    };
  });
</script>

<figure class="sc">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label={L("Saçılım grafiği", "Scatter plot")}>
    <defs><clipPath id={clipId}><rect x={PL} y={PT} width={iw} height={ih} /></clipPath></defs>
    {#each v.yt as t}
      <line x1={PL} x2={W - PR} y1={t.p} y2={t.p} class="grid" />
      <text x={PL - 6} y={t.p + 4} class="tick" text-anchor="end">{t.l}</text>
    {/each}
    {#each v.xt as t}<text x={t.p} y={PT + ih + 15} class="tick" text-anchor="middle">{t.l}</text>{/each}
    <line x1={PL} x2={W - PR} y1={PT + ih} y2={PT + ih} class="axis" />
    <line x1={PL} x2={PL} y1={PT} y2={PT + ih} class="axis" />
    {#if v.line}<line {...v.line} class="fit" clip-path="url(#{clipId})" />{/if}
    {#each v.pts as p}<circle cx={p.cx} cy={p.cy} r="4.5" class="pt" />{/each}
    <text x={PL + iw / 2} y={H - 4} class="lab" text-anchor="middle">{spec.xLabel}</text>
  </svg>
  <figcaption><span class="key kp"></span> {L("Gözlemler (", "Observations (")}{spec.yLabel} – {spec.xLabel}){#if spec.line}<span class="key kl"></span> {spec.line.label}{/if}</figcaption>
</figure>

<style>
  .sc { margin: 8px 0 0; }
  svg { width: 100%; height: auto; display: block; }
  .grid { stroke: #e2e8f0; }
  .axis { stroke: #94a3b8; }
  .tick { font-size: 11px; fill: #475569; }
  .lab { font-size: 12px; fill: #334155; font-weight: 600; }
  .pt { fill: #4f46e5; fill-opacity: 0.75; stroke: #fff; stroke-width: 1; }
  .fit { stroke: #e11d48; stroke-width: 2.4; }
  figcaption { font-size: 0.8rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .key { display: inline-block; width: 12px; height: 12px; border-radius: 6px; margin-left: 6px; }
  .kp { background: #4f46e5; } .kl { background: #e11d48; border-radius: 2px; height: 3px; }
</style>
