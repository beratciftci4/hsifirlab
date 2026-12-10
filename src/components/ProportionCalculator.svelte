<script lang="ts">
  // Oran girişi: başarı sayısı, deneme sayısı, p₀ (binom testi). Ham 0/1 veri de yapıştırılabilir.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumber } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let xText = $state(''), nText = $state(''), p0Text = $state('0,5'), success = $state('');
  let raw = $state(''), rawMsg = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  const p0 = $derived(p0Text || 'p₀');
  const altLabels = $derived({ 'two.sided': `Çift yönlü (p ≠ ${p0})`, less: `Sol kuyruk (p < ${p0})`, greater: `Sağ kuyruk (p > ${p0})` });

  function countRaw() {
    const toks = raw.trim().split(/[\s;,]+/).filter(Boolean);
    if (!toks.length) return;
    const first = success.trim() || toks[0];
    const x = toks.filter((t) => t.toLowerCase() === first.toLowerCase() || t === '1').length;
    xText = String(x); nText = String(toks.length);
    if (!success.trim()) success = first === '1' ? '1' : first;
    rawMsg = `${toks.length} gözlem, ${x} başarı ("${success}") sayıldı.`;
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
        x: parseNumber(xText, 'Başarı sayısı (x)'), n: parseNumber(nText, 'Deneme sayısı (n)'), p0: parseNumber(p0Text, 'p₀'),
        alternative, alpha, method, correct, labels: { success },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'categorical') return;
    if (r.counts.length !== 2) return `Sütunda iki kategori bekleniyor; ${r.counts.length} kategori bulundu.`;
    const s = r.counts.find((c) => c.name.toLowerCase() === success.trim().toLowerCase()) ?? r.counts[0];
    success = s.name;
    xText = String(s.count); nText = String(r.counts[0].count + r.counts[1].count);
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="grid3">
    <label><span>Başarı sayısı (x)</span><input inputmode="numeric" bind:value={xText} placeholder="ör. 9" /></label>
    <label><span>Deneme sayısı (n)</span><input inputmode="numeric" bind:value={nText} placeholder="ör. 20" /></label>
    <label><span>Varsayılan oran (p₀)</span><input inputmode="decimal" bind:value={p0Text} placeholder="ör. 0,3" /></label>
  </div>
  <label><span>"Başarı" neyi ifade ediyor? <small class="muted">(yorum için)</small></span><input bind:value={success} placeholder="ör. kusurlu ürün" /></label>
  <details class="paste">
    <summary>Ham veriden say (ör. E H E E H … ya da 1 0 1 1 0 …)</summary>
    <textarea rows="2" bind:value={raw} placeholder="E H E E H E"></textarea>
    <div class="pasterow"><button type="button" class="chip" onclick={countRaw}>Say</button> <span class="muted">{rawMsg}</span></div>
  </details>
  <CsvImport need={'categorical'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .paste summary { cursor: pointer; font-size: 0.9rem; color: #4338ca; }
  .paste textarea { margin-top: 6px; }
  .pasterow { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 0.85rem; }
</style>
