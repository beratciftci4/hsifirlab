<script lang="ts">
  import { L } from '../i18n';
  // İki yönlü ANOVA girişi: A × B hücre ızgarası, her hücrede tekrarlı gözlemler.
  import type { TestModule, Solution } from '../core/types';
  import { parseNumbers } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import { runSolve, toText } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let aName = $state('A'), bName = $state('B'), variable = $state('');
  let a = $state(2), b = $state(2);
  let aNames = $state<string[]>(['', '', '', '', '', '']);
  let bNames = $state<string[]>(['', '', '', '', '', '']);
  let cells = $state<string[][]>(Array.from({ length: 6 }, () => Array(6).fill('')));
  let alpha = $state(0.05), method = $state('AB'), correct = $state(false);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');
  const LEVELS = [2, 3, 4, 5, 6];

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    a = inp.cells.length; b = inp.cells[0].length;
    aNames = [...inp.aNames, ...Array(6).fill('')].slice(0, 6);
    bNames = [...inp.bNames, ...Array(6).fill('')].slice(0, 6);
    cells = Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => toText(inp.cells[r]?.[c])));
    aName = inp.labels?.a ?? 'A'; bName = inp.labels?.b ?? 'B'; variable = inp.labels?.variable ?? '';
    alpha = inp.alpha; method = inp.method;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      const an = aNames.slice(0, a), bn = bNames.slice(0, b);
      input = {
        aNames: an, bNames: bn,
        cells: Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j) =>
          parseNumbers(cells[i][j], `${an[i] || `${aName}${i + 1}`} × ${bn[j] || `${bName}${j + 1}`}`))),
        alpha, method, labels: { a: aName, b: bName, variable },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="grid3">
    <label><span>{L("Satır faktörü (A)", "Row factor (A)")}</span><input bind:value={aName} placeholder={L("ör. Gübre", "e.g. Fertiliser")} /></label>
    <label><span>{L("Sütun faktörü (B)", "Column factor (B)")}</span><input bind:value={bName} placeholder={L("ör. Çeşit", "e.g. Variety")} /></label>
    <label><span>{L("Bağımlı değişken", "Dependent variable")} <small class="muted">{L("(yorum için)", "(for the interpretation)")}</small></span><input bind:value={variable} placeholder={L("ör. verim", "e.g. yield")} /></label>
  </div>
  <div class="levels">
    <label><span>{aName || 'A'} {L("düzey sayısı", "levels")}</span><select bind:value={a}>{#each LEVELS as l}<option value={l}>{l}</option>{/each}</select></label>
    <label><span>{bName || 'B'} {L("düzey sayısı", "levels")}</span><select bind:value={b}>{#each LEVELS as l}<option value={l}>{l}</option>{/each}</select></label>
  </div>
  <p class="muted small">{L("Her hücreye o birleşimdeki gözlemleri boşlukla ayırarak yaz. Tüm hücrelerde aynı sayıda gözlem olmalı; hücre başına tek gözlem varsa etkileşimsiz model kurulur.", "Type the observations of each combination in its cell, separated by spaces. All cells must have the same number of observations; with one observation per cell a model without interaction is used.")}</p>
  <div class="tw">
    <table>
      <thead>
        <tr>
          <th></th>
          {#each Array(b) as _, j}<th><input class="lv" bind:value={bNames[j]} placeholder="{bName || 'B'}{j + 1}" /></th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each Array(a) as _, i}
          <tr>
            <th><input class="lv" bind:value={aNames[i]} placeholder="{aName || 'A'}{i + 1}" /></th>
            {#each Array(b) as _, j}<td><textarea rows="2" bind:value={cells[i][j]} placeholder={L("ör. 48 52 50", "e.g. 48 52 50")}></textarea></td>{/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <TestOptions meta={test.meta} altLabels={{ 'two.sided': '', less: '', greater: '' }} bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .levels { display: flex; gap: 12px; flex-wrap: wrap; }
  .levels label { display: flex; flex-direction: column; gap: 4px; min-width: 140px; }
  .small { font-size: 0.82rem; margin: 2px 0; }
  .tw { overflow-x: auto; }
  table { border-collapse: separate; border-spacing: 6px; }
  th { font-weight: 600; }
  .lv { width: 100%; min-width: 80px; font-weight: 600; }
  td textarea { min-width: 110px; width: 100%; resize: vertical; }
</style>
