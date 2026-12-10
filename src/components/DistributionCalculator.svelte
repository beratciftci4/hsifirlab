<script lang="ts">
  // Tek örneklem + teorik dağılım (Kolmogorov-Smirnov tek örneklem).
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumbers } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve, toText, countOf } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let xText = $state('');
  let dist = $state<'normal' | 'uniform' | 'exponential'>('normal');
  let p1 = $state(''), p2 = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(false);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');
  const altLabels = { 'two.sided': 'Çift yönlü (F ≠ F₀)', less: 'D⁻ (değerler daha büyük: F < F₀)', greater: 'D⁺ (değerler daha küçük: F > F₀)' } as const;
  const labels = $derived(dist === 'normal' ? ['Ortalama μ', 'Standart sapma σ'] : dist === 'uniform' ? ['Alt sınır a', 'Üst sınır b'] : ['Oran λ']);
  const num = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(',', '.')));

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    xText = toText(inp.x); dist = inp.dist;
    p1 = String(inp.params?.[0] ?? '').replace('.', ','); p2 = String(inp.params?.[1] ?? '').replace('.', ',');
    alternative = inp.alternative; alpha = inp.alpha; method = inp.method;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      const params = (dist === 'exponential' ? [num(p1)] : [num(p1), num(p2)]).filter((v) => !Number.isNaN(v));
      input = { x: parseNumbers(xText, 'Veri'), dist, params, alternative, alpha, method };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind === 'one') xText = toText(r.values);
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <label>
    <span>Veri <small class="muted">({countOf(parseNumbers, xText)})</small></span>
    <textarea rows="3" bind:value={xText} placeholder="72  85  64  91 …"></textarea>
  </label>
  <div class="grid3">
    <label><span>Teorik dağılım (F₀)</span>
      <select bind:value={dist}>
        <option value="normal">Normal</option>
        <option value="uniform">Düzgün (uniform)</option>
        <option value="exponential">Üstel</option>
      </select>
    </label>
    <label><span>{labels[0]}</span><input inputmode="decimal" bind:value={p1} /></label>
    {#if labels[1]}<label><span>{labels[1]}</span><input inputmode="decimal" bind:value={p2} /></label>{/if}
  </div>
  <p class="hint">Parametreler önceden belli olmalı. Boş bırakılırsa veriden tahmin edilir; bu durumda KS sonucu geçerli olmaz (uyarı verilir).</p>
  <CsvImport need={'one'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>
