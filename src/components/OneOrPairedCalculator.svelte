<script lang="ts">
  import { L } from '../i18n';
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
    'two.sided': L(`Çift yönlü (≠ ${ref})`, `Two-sided (≠ ${ref})`), less: L(`Sol kuyruk (< ${ref})`, `Left-tailed (< ${ref})`), greater: L(`Sağ kuyruk (> ${ref})`, `Right-tailed (> ${ref})`),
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
        x: parseNumbers(xText, mode === 'paired' ? (xName || 'X') : L('Veri', 'Data')),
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
    <button type="button" class:on={mode === 'one'} onclick={() => (mode = 'one')}>{L("Tek örneklem", "One sample")}</button>
    <button type="button" class:on={mode === 'paired'} onclick={() => (mode = 'paired')}>{L("Bağımlı iki örneklem", "Two dependent samples")}</button>
  </div>

  {#if mode === 'one'}
    <label>
      <span>{L("Veri", "Data")} <small class="muted">({countOf(parseNumbers, xText)}{L(") · boşluk, satır ya da ; ile ayır; ondalık için virgül veya nokta", ") · separate with spaces, new lines or ;")}</small></span>
      <textarea rows="3" bind:value={xText} placeholder={L("12,5  9,8  14,2  11  15,6 …", "12.5  9.8  14.2  11  15.6 …")}></textarea>
    </label>
    <div class="grid3">
      {#if !test.meta.controls?.noRef}<label><span>{isMean ? L('Test edilen ortalama (μ₀)', 'Hypothesised mean (μ₀)') : L('Test edilen medyan (M₀)', 'Hypothesised median (M₀)')}</span><input inputmode="decimal" bind:value={m0Text} /></label>{/if}
      <label><span>{L("Değişken adı", "Variable name")} <small class="muted">{L("(yorum için)", "(for the interpretation)")}</small></span><input bind:value={variable} placeholder={L("ör. bekleme süresi", "e.g. waiting time")} /></label>
      <label><span>{L("Birim", "Unit")}</span><input bind:value={unit} placeholder={L("ör. dk", "e.g. min")} /></label>
    </div>
  {:else}
    <div class="grid2">
      <label>
        <span>{L("1. ölçüm (X)", "Measurement 1 (X)")} <small class="muted">({countOf(parseNumbers, xText)})</small></span>
        <input bind:value={xName} placeholder={L("Ad: ör. Sonra", "Name: e.g. After")} />
        <textarea rows="3" bind:value={xText} placeholder="68  54  79 …"></textarea>
      </label>
      <label>
        <span>{L("2. ölçüm (Y)", "Measurement 2 (Y)")} <small class="muted">({countOf(parseNumbers, yText)})</small></span>
        <input bind:value={yName} placeholder={L("Ad: ör. Önce", "Name: e.g. Before")} />
        <textarea rows="3" bind:value={yText} placeholder="62  55  71 …"></textarea>
      </label>
    </div>
    <p class="hint">{L("Fark d = X − Y olarak hesaplanır. Değerler aynı sırayla (aynı birime ait) girilmelidir.", "The difference is computed as d = X − Y. Enter the values in the same order (each pair from the same unit).")}</p>
  {/if}

  {#if showSigma}
    <label class="sig"><span>{L("Bilinen anakütle standart sapması σ", "Known population standard deviation σ")} {mode === 'paired' ? L('(farkların)', '(of the differences)') : ''}</span><input inputmode="decimal" bind:value={sigmaText} placeholder={L("ör. 10", "e.g. 10")} /></label>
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
