<script lang="ts">
  // İki bağımsız oran: her grup için başarı sayısı ve deneme sayısı.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumber } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let x1 = $state(''), n1 = $state(''), x2 = $state(''), n2 = $state('');
  let g1 = $state(''), g2 = $state(''), success = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state(''), correct = $state(false);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    x1 = String(inp.x1); n1 = String(inp.n1); x2 = String(inp.x2); n2 = String(inp.n2);
    g1 = inp.labels?.g1 ?? ''; g2 = inp.labels?.g2 ?? ''; success = inp.labels?.success ?? '';
    alternative = inp.alternative; alpha = inp.alpha; correct = inp.correct;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = {
        x1: parseNumber(x1, 'x₁'), n1: parseNumber(n1, 'n₁'), x2: parseNumber(x2, 'x₂'), n2: parseNumber(n2, 'n₂'),
        alternative, alpha, correct, labels: { g1, g2, success },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }

  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'crosstab') return;
    if (r.table.length !== 2 || r.table[0].length !== 2) return `2 × 2 tablo bekleniyor; ${r.table.length} × ${r.table[0]?.length ?? 0} bulundu.`;
    g1 = r.rowNames[0]; g2 = r.rowNames[1]; success = r.colNames[0];
    x1 = String(r.table[0][0]); n1 = String(r.table[0][0] + r.table[0][1]);
    x2 = String(r.table[1][0]); n2 = String(r.table[1][0] + r.table[1][1]);
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="grid2">
    <fieldset>
      <legend><input class="gname" bind:value={g1} placeholder="1. grup adı" /></legend>
      <label><span>Başarı sayısı (x₁)</span><input inputmode="numeric" bind:value={x1} placeholder="ör. 46" /></label>
      <label><span>Deneme sayısı (n₁)</span><input inputmode="numeric" bind:value={n1} placeholder="ör. 200" /></label>
    </fieldset>
    <fieldset>
      <legend><input class="gname" bind:value={g2} placeholder="2. grup adı" /></legend>
      <label><span>Başarı sayısı (x₂)</span><input inputmode="numeric" bind:value={x2} placeholder="ör. 27" /></label>
      <label><span>Deneme sayısı (n₂)</span><input inputmode="numeric" bind:value={n2} placeholder="ör. 180" /></label>
    </fieldset>
  </div>
  <label><span>"Başarı" neyi ifade ediyor? <small class="muted">(yorum için)</small></span><input bind:value={success} placeholder="ör. satın alma" /></label>
  <CsvImport need={'crosstab'} onload={fromCsv} />
  <TestOptions meta={test.meta} altLabels={test.meta.controls!.altLabels!} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  @media (max-width: 560px) { .grid2 { grid-template-columns: 1fr; } }
  fieldset { border: 1px solid var(--line); border-radius: 10px; padding: 8px 12px 12px; min-width: 0; display: grid; gap: 8px; }
  legend { padding: 0 4px; }
  .gname { font-weight: 600; width: 100%; }
</style>
