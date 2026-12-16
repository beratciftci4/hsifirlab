<script lang="ts">
  import { L } from '../i18n';
  import type { Solution } from '../core/types';
  import Tex from './Tex.svelte';
  import DistChart from './DistChart.svelte';
  import Scatter from './Scatter.svelte';
  import LinePlot from './LinePlot.svelte';
  import { fmt, fmtP } from '../core/utils/format';

  let { s }: { s: Solution } = $props();
  let copied = $state(false);
  let printMsg = $state('');

  function printSolution() {
    let embedded = false;
    try { embedded = window.self !== window.top; } catch { embedded = true; }
    if (embedded) {
      printMsg = L('Bu önizlemede yazdırma kapalı. Yayındaki sitede bu düğme çözümü yazdırır ya da PDF olarak kaydeder.', 'Printing is disabled in this preview. On the published site this button prints the solution or saves it as PDF.');
      return;
    }
    try { window.print(); } catch { printMsg = L('Tarayıcı yazdırmaya izin vermedi.', 'The browser did not allow printing.'); }
  }

  async function copyR() {
    try {
      await navigator.clipboard.writeText(s.rCode);
      copied = true;
      setTimeout(() => (copied = false), 1500);
    } catch { /* pano erişimi yoksa sessiz geç */ }
  }
</script>

<div class="toolbar no-print">
  <button class="ghost dark" onclick={printSolution}>{L("Yazdır / PDF olarak kaydet", "Print / Save as PDF")}</button>
  {#if printMsg}<span class="muted small">{printMsg}</span>{/if}
</div>

<section class="summary" class:reject={s.decision === 'reject'}>
  <div class="kpi"><span>{L("İstatistik", "Statistic")}</span><strong><Tex src={s.statistic.tex} /></strong></div>
  <div class="kpi"><span>{L("p-değeri", "p-value")}</span><strong>{fmtP(s.pValue)}</strong></div>
  <div class="kpi"><span>{L("Kritik değer", "Critical value")}</span><strong>{s.rejection.critical}</strong></div>
  <div class="verdict">{s.decision === 'reject' ? L('H₀ reddedilir', 'Reject H₀') : L('H₀ reddedilemez', 'Fail to reject H₀')}</div>
</section>

{#each s.warnings as w}
  <div class="callout warn"><b>{L("Dikkat:", "Note:")}</b> {w}</div>
{/each}

<ol class="stages">
  <li class="stage s1">
    <h3><span class="num">1</span> {L("Hipotezler", "Hypotheses")}</h3>
    <p>{s.hypotheses.verbal}</p>
    <Tex display src={`${s.hypotheses.h0} \\qquad ${s.hypotheses.h1}`} />
  </li>

  <li class="stage s2">
    <h3><span class="num">2</span> {L("İstatistiksel test ve gerekçe", "Statistical test and justification")}</h3>
    <p><b>{s.testChoice.name}.</b> {s.testChoice.reason}</p>
  </li>

  <li class="stage s3">
    <h3><span class="num">3</span> {L("Anlamlılık düzeyi ve örneklem", "Significance level and sample")}</h3>
    <p>{s.alphaAndN.text}</p>
  </li>

  <li class="stage s4">
    <h3><span class="num">4</span> {L("Örnekleme dağılımı", "Sampling distribution")}</h3>
    <p>{s.samplingDist.text}</p>
    {#if s.samplingDist.tex}<Tex display src={s.samplingDist.tex} />{/if}
  </li>

  <li class="stage s5">
    <h3><span class="num">5</span> {L("Ret bölgesi ve kritik değer", "Rejection region and critical value")}</h3>
    <p>{s.rejection.text}</p>
    {#if s.rejection.tex}<Tex display src={s.rejection.tex} />{/if}
    {#if s.chart}<DistChart spec={s.chart} />{/if}
  </li>

  <li class="stage s6">
    <h3><span class="num">6</span> {L("İşlemler, karar ve yorum", "Calculations, decision and interpretation")}</h3>
    {#each s.steps as st}
      <div class="substep">
        <h4>{st.title}</h4>
        {#if st.text}<p>{st.text}</p>{/if}
        {#if st.table}
          <div class="table-wrap">
            <table>
              <thead><tr>{#each st.table.headers as h}<th>{h}</th>{/each}</tr></thead>
              <tbody>
                {#each st.table.rows as row, i}
                  <tr class={st.table.rowClass?.[i] ?? ''}>{#each row as c}<td>{c}</td>{/each}</tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
        {#if st.tex}<Tex display src={st.tex} />{/if}
        {#if st.scatter}<Scatter spec={st.scatter} />{/if}
        {#if st.lines}<LinePlot spec={st.lines} />{/if}
      </div>
    {/each}
    <div class="decision" class:reject={s.decision === 'reject'}>
      <b>{L("Karar ve yorum:", "Decision and interpretation:")}</b> {s.interpretation}
    </div>
    {#if s.effectSize}<p class="muted small">{L("Etki büyüklüğü:", "Effect size:")} {s.effectSize.text}</p>{/if}
  </li>
</ol>

<details class="rcode no-print">
  <summary>{L("R ile doğrula", "Verify with R")}</summary>
  <div class="rhead"><button class="ghost" onclick={copyR}>{copied ? L('Kopyalandı ✓', 'Copied ✓') : L('Kodu kopyala', 'Copy code')}</button></div>
  <pre><code>{s.rCode}</code></pre>
</details>

<style>
  .toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
  .ghost.dark { color: #312e81; border-color: #c7d2fe; background: #fff; padding: 7px 14px; }
  .summary {
    display: grid; grid-template-columns: repeat(3, 1fr) auto; gap: 10px; align-items: center;
    background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; margin-bottom: 12px;
    border-left: 6px solid var(--fail);
  }
  .summary.reject { border-left-color: var(--rej); }
  .kpi span { display: block; font-size: 0.75rem; color: var(--muted); }
  .kpi strong { font-size: 1.05rem; }
  .verdict { font-weight: 700; padding: 8px 12px; border-radius: 999px; background: #e2e8f0; color: #334155; white-space: nowrap; }
  .summary.reject .verdict { background: #ffe4e6; color: #be123c; }
  @media (max-width: 560px) {
    .summary { grid-template-columns: 1fr 1fr; }
    .verdict { grid-column: 1 / -1; text-align: center; }
  }

  .stages { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; min-width: 0; }
  .stages > li { min-width: 0; }
  .stage { background: var(--card); border: 1px solid var(--line); border-left: 5px solid var(--c); border-radius: 14px; padding: 12px 16px; }
  .stage h3 { margin: 0 0 6px; font-size: 1.02rem; display: flex; align-items: center; gap: 8px; color: var(--c); }
  .num { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--c); color: #fff; font-size: 0.8rem; }
  .s1 { --c: #4f46e5; } .s2 { --c: #0d9488; } .s3 { --c: #2563eb; }
  .s4 { --c: #7c3aed; } .s5 { --c: #e11d48; } .s6 { --c: #c2410c; }
  .stage p { margin: 4px 0; }

  .substep { border-top: 1px dashed var(--line); padding-top: 8px; margin-top: 8px; }
  .substep:first-of-type { border-top: 0; margin-top: 0; }
  h4 { margin: 0 0 4px; font-size: 0.92rem; }

  .table-wrap { overflow-x: auto; }
  table { border-collapse: collapse; font-size: 0.88rem; min-width: 100%; font-variant-numeric: tabular-nums; }
  th, td { padding: 5px 9px; text-align: center; border-bottom: 1px solid var(--line); white-space: nowrap; }
  th { background: #f8fafc; font-weight: 600; }
  tr.pos td:last-child { color: #047857; font-weight: 600; }
  tr.neg td:last-child { color: #be123c; font-weight: 600; }
  tr.muted td { color: #94a3b8; text-decoration: line-through; }
  tr.g1 td { background: #eef2ff; }
  tr.g2 td { background: #ecfdf5; }
  tr.g3 td { background: #fff7ed; }
  tr.g4 td { background: #fdf2f8; }
  tr.g5 td { background: #f0f9ff; }
  tr.g6 td { background: #fefce8; }
  tr.hl td { background: #fff1f2; font-weight: 600; }
  tr.total td { font-weight: 700; border-top: 2px solid #cbd5e1; }

  .decision { margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: #f1f5f9; }
  .decision.reject { background: #fff1f2; }
  .small { font-size: 0.85rem; }

  .rcode { margin-top: 14px; background: #0f172a; color: #e2e8f0; border-radius: 14px; padding: 10px 14px; }
  .rhead { display: flex; justify-content: flex-end; }
  .rcode summary { cursor: pointer; font-weight: 600; font-size: 0.95rem; color: #a5b4fc; }
  .rcode pre { margin: 8px 0 4px; overflow-x: auto; font-size: 0.82rem; line-height: 1.5; }
  .rcode .ghost { color: #e2e8f0; border-color: #334155; }
</style>
