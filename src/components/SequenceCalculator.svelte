<script lang="ts">
  import { L } from '../i18n';
  // Dizi girişi (runs testi): iki sembollü dizi ya da sayısal veri + eşik.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumbers, parseNumber } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve, toText } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let mode = $state<'symbols' | 'numbers'>('symbols');
  let text = $state('');
  let cutoff = $state<'median' | 'mean' | 'custom'>('median');
  let custom = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(false);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');
  const altLabels = { 'two.sided': L('Çift yönlü (rastgele değil)', 'Two-sided (not random)'), less: L('Sol kuyruk (az dizi: kümelenme)', 'Left-tailed (few runs: clustering)'), greater: L('Sağ kuyruk (çok dizi: düzenli değişim)', 'Right-tailed (many runs: regular alternation)') } as const;

  function tokens(t: string): string[] {
    const s = t.trim();
    if (!s) return [];
    return /\s|,|;/.test(s) ? s.split(/[\s,;]+/).filter(Boolean) : [...s];
  }
  const info = $derived.by(() => {
    if (mode === 'numbers') return '';
    const tk = tokens(text);
    const kinds = [...new Set(tk)];
    return tk.length ? L(`${tk.length} gözlem · semboller: ${kinds.join(', ')}`, `${tk.length} observations · symbols: ${kinds.join(', ')}`) : '';
  });

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    if (inp.values) { mode = 'numbers'; text = toText(inp.values); cutoff = inp.cutoff === 'mean' ? 'mean' : 'median'; }
    else { mode = 'symbols'; text = inp.symbols.join(' '); }
    alternative = inp.alternative; alpha = inp.alpha; method = inp.method;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = mode === 'symbols'
        ? { symbols: tokens(text), alternative, alpha, method }
        : { values: parseNumbers(text, L('Veri', 'Data')), cutoff: cutoff === 'custom' ? parseNumber(custom, L('Eşik', 'Cut-off')) : cutoff, alternative, alpha, method };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'sequence') return;
    const nums = r.raw.map((v) => Number(v.replace(',', '.')));
    if (nums.every((v) => Number.isFinite(v)) && new Set(nums).size > 2) { mode = 'numbers'; text = r.raw.join('  '); }
    else { mode = 'symbols'; text = r.raw.join(' '); }
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="seg">
    <button type="button" class:on={mode === 'symbols'} onclick={() => (mode = 'symbols')}>{L("İki sembollü dizi", "Two-symbol sequence")}</button>
    <button type="button" class:on={mode === 'numbers'} onclick={() => (mode = 'numbers')}>{L("Sayısal veri", "Numeric data")}</button>
  </div>
  <label>
    <span>{mode === 'symbols' ? L('Dizi (gözlenme sırasıyla)', 'Sequence (in order of observation)') : L('Veri (gözlenme sırasıyla)', 'Data (in order of observation)')} <small class="muted">{info}</small></span>
    <textarea rows="3" bind:value={text} placeholder={mode === 'symbols' ? L('Y Y T Y T T … ya da EEKEKK', 'H H T H T T … or YYNYNN') : L('10,2  10,4  10,1  10,3 …', '10.2  10.4  10.1  10.3 …')}></textarea>
  </label>
  {#if mode === 'numbers'}
    <div class="grid2">
      <label><span>{L("Eşik", "Cut-off")}</span>
        <select bind:value={cutoff}>
          <option value="median">{L("Medyan (önerilen)", "Median (recommended)")}</option>
          <option value="mean">{L("Ortalama", "Mean")}</option>
          <option value="custom">{L("Belirli bir değer", "A given value")}</option>
        </select>
      </label>
      {#if cutoff === 'custom'}<label><span>{L("Eşik değeri", "Cut-off value")}</span><input inputmode="decimal" bind:value={custom} /></label>{/if}
    </div>
    <p class="hint">{L("Eşikten büyük değerler \"+\", küçük değerler \"−\" olarak kodlanır; eşiğe eşit değerler atılır.", "Values above the cut-off are coded \"+\", values below \"−\"; values equal to the cut-off are dropped.")}</p>
  {/if}
  <CsvImport need={'sequence'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .seg { display: inline-flex; background: #f1f5f9; border-radius: 10px; padding: 3px; justify-self: start; }
  .seg button { border: 0; background: transparent; padding: 7px 14px; border-radius: 8px; font: inherit; cursor: pointer; color: var(--muted); }
  .seg button.on { background: #fff; color: var(--ink); font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
</style>
