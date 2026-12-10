<script lang="ts">
  // k bağımsız örneklem girişi (Kruskal-Wallis; ileride k örneklem medyan testi).
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumbers } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve, toText, countOf } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let groups = $state([{ name: '', text: '' }, { name: '', text: '' }, { name: '', text: '' }]);
  let variable = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');
  const altLabels = { 'two.sided': '', less: '', greater: '' };

  function add() { if (groups.length < 10) groups.push({ name: '', text: '' }); }
  function remove(i: number) { if (groups.length > 2) groups.splice(i, 1); }

  function loadExample(i: number) {
    const ex = test.example![i];
    groups = ex.input.groups.map((g: { name?: string; values: number[] }) => ({ name: g.name ?? '', text: toText(g.values) }));
    variable = ex.input.labels?.variable ?? '';
    alpha = ex.input.alpha; method = ex.input.method ?? 'auto'; correct = ex.input.correct ?? true;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = {
        groups: groups.map((g, j) => ({ name: g.name, values: parseNumbers(g.text, g.name || `Grup ${j + 1}`) })),
        alpha, method, correct, labels: { variable },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'groups') return;
    if (r.groups.length < 2) return 'En az iki grup gerekir.';
    if (r.groups.length > 10) return `En fazla 10 grup desteklenir; dosyada ${r.groups.length} grup var.`;
    groups = r.groups.map((g) => ({ name: g.name, text: toText(g.values) }));
    if (r.variable && !variable) variable = r.variable;
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="groups">
    {#each groups as g, j}
      <div class="grp g{(j % 6) + 1}">
        <div class="ghead">
          <input bind:value={g.name} placeholder={`Grup ${j + 1} adı`} aria-label={`${j + 1}. grup adı`} />
          <small class="muted">{countOf(parseNumbers, g.text)}</small>
          {#if groups.length > 2}<button type="button" class="x" onclick={() => remove(j)} aria-label="Grubu sil">×</button>{/if}
        </div>
        <textarea rows="2" bind:value={g.text} placeholder="27  31  25  35 …" aria-label={`${j + 1}. grup verisi`}></textarea>
      </div>
    {/each}
  </div>
  <button type="button" class="chip addg" onclick={add}>+ Grup ekle</button>
  <label><span>Değişken adı <small class="muted">(yorum için, isteğe bağlı)</small></span><input bind:value={variable} placeholder="ör. fide boyu" /></label>
  <CsvImport need={'groups'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .groups { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 10px; }
  .grp { border-radius: 12px; padding: 8px; border: 1px solid var(--line); display: grid; gap: 6px; }
  .g1 { background: #eef2ff; } .g2 { background: #ecfdf5; } .g3 { background: #fff7ed; }
  .g4 { background: #fdf2f8; } .g5 { background: #f0f9ff; } .g6 { background: #fefce8; }
  .ghead { display: flex; gap: 6px; align-items: center; }
  .ghead input { font-weight: 600; }
  .ghead small { white-space: nowrap; }
  .x { border: 0; background: transparent; font-size: 1.3rem; cursor: pointer; color: var(--muted); width: 32px; height: 32px; }
  .addg { justify-self: start; }
</style>
