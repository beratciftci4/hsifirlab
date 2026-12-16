<script lang="ts">
  import { L } from '../i18n';
  // Oran girişi: başarı sayısı, deneme sayısı, p₀ (binom testi). Ham 0/1 veri de yapıştırılabilir.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumber } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let xText = $state(''), nText = $state(''), p0Text = $state(L('0,5', '0.5')), success = $state('');
  let raw = $state(''), rawMsg = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  const p0 = $derived(p0Text || 'p₀');
  const altLabels = $derived({ 'two.sided': L(`Çift yönlü (p ≠ ${p0})`, `Two-sided (p ≠ ${p0})`), less: L(`Sol kuyruk (p < ${p0})`, `Left-tailed (p < ${p0})`), greater: L(`Sağ kuyruk (p > ${p0})`, `Right-tailed (p > ${p0})`) });

  function countRaw() {
    const toks = raw.trim().split(/[\s;,]+/).filter(Boolean);
    if (!toks.length) return;
    const first = success.trim() || toks[0];
    const x = toks.filter((t) => t.toLowerCase() === first.toLowerCase() || t === '1').length;
    xText = String(x); nText = String(toks.length);
    if (!success.trim()) success = first === '1' ? '1' : first;
    rawMsg = L(`${toks.length} gözlem, ${x} başarı ("${success}") sayıldı.`, `${toks.length} observations, ${x} successes ("${success}") counted.`);
  }

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    xText = String(inp.x); nText = String(inp.n); p0Text = String(inp.p0).replace('.', ',');
    success = inp.labels?.success ?? '';
    alternative = inp.alternative; alpha = inp.alpha; method = inp.method; correct = inp.correct;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = {
        x: parseNumber(xText, L('Başarı sayısı (x)', 'Number of successes (x)')), n: parseNumber(nText, L('Deneme sayısı (n)', 'Number of trials (n)')), p0: parseNumber(p0Text, 'p₀'),
        alternative, alpha, method, correct, labels: { success },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'categorical') return;
    if (r.counts.length !== 2) return L(`Sütunda iki kategori bekleniyor; ${r.counts.length} kategori bulundu.`, `Two categories expected in the column; found ${r.counts.length}.`);
    const s = r.counts.find((c) => c.name.toLowerCase() === success.trim().toLowerCase()) ?? r.counts[0];
    success = s.name;
    xText = String(s.count); nText = String(r.counts[0].count + r.counts[1].count);
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="grid3">
    <label><span>{L("Başarı sayısı (x)", "Number of successes (x)")}</span><input inputmode="numeric" bind:value={xText} placeholder={L("ör. 9", "e.g. 9")} /></label>
    <label><span>{L("Deneme sayısı (n)", "Number of trials (n)")}</span><input inputmode="numeric" bind:value={nText} placeholder={L("ör. 20", "e.g. 20")} /></label>
    <label><span>{L("Varsayılan oran (p₀)", "Hypothesised proportion (p₀)")}</span><input inputmode="decimal" bind:value={p0Text} placeholder={L("ör. 0,3", "e.g. 0.3")} /></label>
  </div>
  <label><span>{L("\"Başarı\" neyi ifade ediyor?", "What does \"success\" mean?")} <small class="muted">{L("(yorum için)", "(for the interpretation)")}</small></span><input bind:value={success} placeholder={L("ör. kusurlu ürün", "e.g. defective item")} /></label>
  <details class="paste">
    <summary>{L("Ham veriden say (ör. E H E E H … ya da 1 0 1 1 0 …)", "Count from raw data (e.g. Y N Y Y N … or 1 0 1 1 0 …)")}</summary>
    <textarea rows="2" bind:value={raw} placeholder={L("E H E E H E", "Y N Y Y N Y")}></textarea>
    <div class="pasterow"><button type="button" class="chip" onclick={countRaw}>{L("Say", "Count")}</button> <span class="muted">{rawMsg}</span></div>
  </details>
  <CsvImport need={'categorical'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .paste summary { cursor: pointer; font-size: 0.9rem; color: #4338ca; }
  .paste textarea { margin-top: 6px; }
  .pasterow { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 0.85rem; }
</style>
