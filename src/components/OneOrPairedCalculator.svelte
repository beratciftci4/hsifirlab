<script lang="ts">
  // Tek örneklem / bağımlı iki örneklem testleri için form (işaret testi, Wilcoxon).
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumbers, parseNumber } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve, toText, countOf } from './calc-helpers';

  let { test, initialMode = 'one' }: { test: TestModule; initialMode?: 'one' | 'paired' } = $props();

  // svelte-ignore state_referenced_locally
  let mode = $state<'one' | 'paired'>(initialMode);
  let xText = $state(''), yText = $state(''), m0Text = $state('0');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let variable = $state(''), unit = $state(''), xName = $state(''), yName = $state('');
  let sigmaText = $state('');
  const isMean = $derived(test.meta.controls?.param === 'mean');
  const showSigma = $derived(!!test.meta.controls?.sigma && method === 'z');
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  const ref = $derived(mode === 'paired' ? '0' : m0Text || (isMean ? 'μ₀' : 'M₀'));
  const altLabels = $derived({
    'two.sided': `Çift yönlü (≠ ${ref})`, less: `Sol kuyruk (< ${ref})`, greater: `Sağ kuyruk (> ${ref})`,
  });

  function loadExample(i: number) {
    const ex = test.example![i];
    const inp = ex.input;
    mode = inp.mode;
    xText = toText(inp.x); yText = toText(inp.y);
    m0Text = String(inp.m0 ?? 0).replace('.', ',');
    sigmaText = inp.sigma ? String(inp.sigma).replace('.', ',') : '';
    alternative = inp.alternative; alpha = inp.alpha; method = inp.method; correct = inp.correct ?? true;
    variable = inp.labels?.variable ?? ''; unit = inp.labels?.unit ?? '';
    xName = inp.labels?.x ?? ''; yName = inp.labels?.y ?? '';
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = {
        mode, alternative, alpha, method, correct,
        x: parseNumbers(xText, mode === 'paired' ? (xName || 'X') : 'Veri'),
        y: mode === 'paired' ? parseNumbers(yText, yName || 'Y') : undefined,
        m0: mode === 'one' && !test.meta.controls?.noRef ? parseNumber(m0Text, isMean ? 'μ₀' : 'M₀') : 0,
        sigma: showSigma ? parseNumber(sigmaText, 'σ') : undefined,
        labels: { variable, unit, x: xName, y: yName },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind === 'one') { xText = toText(r.values); if (!variable) variable = r.name; }
    else if (r.kind === 'pair') { xText = toText(r.x); yText = toText(r.y); xName = r.xName; yName = r.yName; }
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="seg" role="tablist">
    <button type="button" class:on={mode === 'one'} onclick={() => (mode = 'one')}>Tek örneklem</button>
    <button type="button" class:on={mode === 'paired'} onclick={() => (mode = 'paired')}>Bağımlı iki örneklem</button>
  </div>

  {#if mode === 'one'}
    <label>
      <span>Veri <small class="muted">({countOf(parseNumbers, xText)}) · boşluk, satır ya da ; ile ayır; ondalık için virgül veya nokta</small></span>
      <textarea rows="3" bind:value={xText} placeholder="12,5  9,8  14,2  11  15,6 …"></textarea>
    </label>
    <div class="grid3">
      {#if !test.meta.controls?.noRef}<label><span>{isMean ? 'Test edilen ortalama (μ₀)' : 'Test edilen medyan (M₀)'}</span><input inputmode="decimal" bind:value={m0Text} /></label>{/if}
      <label><span>Değişken adı <small class="muted">(yorum için)</small></span><input bind:value={variable} placeholder="ör. bekleme süresi" /></label>
      <label><span>Birim</span><input bind:value={unit} placeholder="ör. dk" /></label>
    </div>
  {:else}
    <div class="grid2">
      <label>
        <span>1. ölçüm (X) <small class="muted">({countOf(parseNumbers, xText)})</small></span>
        <input bind:value={xName} placeholder="Ad: ör. Sonra" />
        <textarea rows="3" bind:value={xText} placeholder="68  54  79 …"></textarea>
      </label>
      <label>
        <span>2. ölçüm (Y) <small class="muted">({countOf(parseNumbers, yText)})</small></span>
        <input bind:value={yName} placeholder="Ad: ör. Önce" />
        <textarea rows="3" bind:value={yText} placeholder="62  55  71 …"></textarea>
      </label>
    </div>
    <p class="hint">Fark d = X − Y olarak hesaplanır. Değerler aynı sırayla (aynı birime ait) girilmelidir.</p>
  {/if}

  {#if showSigma}
    <label class="sig"><span>Bilinen anakütle standart sapması σ {mode === 'paired' ? '(farkların)' : ''}</span><input inputmode="decimal" bind:value={sigmaText} placeholder="ör. 10" /></label>
  {/if}
  <CsvImport need={mode === 'one' ? 'one' : 'pair'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .sig { max-width: 320px; }
  .seg { display: inline-flex; background: #f1f5f9; border-radius: 10px; padding: 3px; justify-self: start; }
  .seg button { border: 0; background: transparent; padding: 7px 14px; border-radius: 8px; font: inherit; cursor: pointer; color: var(--muted); }
  .seg button.on { background: #fff; color: var(--ink); font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
</style>
