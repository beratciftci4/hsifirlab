<script lang="ts">
  import { L } from '../i18n';
  // İki değişkenli (eşleşmiş X, Y) giriş: Spearman, ileride Kendall tau ve Pearson.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumbers } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve, toText, countOf } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let xText = $state(''), yText = $state(''), xName = $state(''), yName = $state('');
  let pasteText = $state(''), pasteMsg = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  const altLabels = {
    'two.sided': L('Çift yönlü (ilişki var, ρ ≠ 0)', 'Two-sided (association, ρ ≠ 0)'),
    less: L('Sol kuyruk (negatif ilişki, ρ < 0)', 'Left-tailed (negative association, ρ < 0)'),
    greater: L('Sağ kuyruk (pozitif ilişki, ρ > 0)', 'Right-tailed (positive association, ρ > 0)'),
  } as const;

  function applyPaste() {
    const lines = pasteText.trim().split(/\r?\n/).filter((l) => l.trim());
    const pairs = lines.map((l) => (/\t|;/.test(l) ? l.split(/\t|;/) : l.trim().split(/\s+/)).map((s) => s.trim()));
    let body = pairs;
    if (pairs.length && pairs[0].some((s) => !/^-?\d+([.,]\d+)?$/.test(s))) {
      xName = pairs[0][0] ?? xName; yName = pairs[0][1] ?? yName;
      body = pairs.slice(1);
    }
    if (body.some((p) => p.length < 2)) { pasteMsg = L('Her satırda iki değer (X ve Y) olmalı.', 'Each row must contain two values (X and Y).'); return; }
    xText = body.map((p) => p[0]).join('  ');
    yText = body.map((p) => p[1]).join('  ');
    pasteMsg = L(`${body.length} çift yüklendi.`, `${body.length} pairs loaded.`);
  }

  function loadExample(i: number) {
    const ex = test.example![i];
    const inp = ex.input;
    xText = toText(inp.x); yText = toText(inp.y);
    xName = inp.labels?.x ?? ''; yName = inp.labels?.y ?? '';
    alternative = inp.alternative; alpha = inp.alpha; method = inp.method;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = {
        x: parseNumbers(xText, xName || 'X'), y: parseNumbers(yText, yName || 'Y'),
        alternative, alpha, method, labels: { x: xName, y: yName },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'pair') return;
    xText = toText(r.x); yText = toText(r.y); xName = r.xName; yName = r.yName;
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="grid2">
    <label>
      <span>{L("X değişkeni", "X variable")} <small class="muted">({countOf(parseNumbers, xText)})</small></span>
      <input bind:value={xName} placeholder={L("Ad: ör. Çalışma saati", "Name: e.g. Study hours")} />
      <textarea rows="3" bind:value={xText} placeholder="1  2  2  3  4 …"></textarea>
    </label>
    <label>
      <span>{L("Y değişkeni", "Y variable")} <small class="muted">({countOf(parseNumbers, yText)})</small></span>
      <input bind:value={yName} placeholder={L("Ad: ör. Not", "Name: e.g. Grade")} />
      <textarea rows="3" bind:value={yText} placeholder="2  1  3  3  5 …"></textarea>
    </label>
  </div>
  <p class="hint">{L("Değerler çiftler halinde aynı sırayla girilmelidir: i. X ile i. Y aynı birime aittir.", "Enter the values as pairs in the same order: the i-th X and the i-th Y belong to the same unit.")}</p>
  <details class="paste">
    <summary>{L("İki sütunu birlikte yapıştır (Excel / Sheets)", "Paste both columns together (Excel / Sheets)")}</summary>
    <textarea rows="4" bind:value={pasteText} placeholder={L('Saat\tNot\n1\t2\n2\t1\n2\t3', 'Hours\tGrade\n1\t2\n2\t1\n2\t3')}></textarea>
    <div class="pasterow"><button type="button" class="chip" onclick={applyPaste}>{L("Aktar", "Load")}</button> <span class="muted">{pasteMsg}</span></div>
  </details>
  <CsvImport need={'pair'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .paste summary { cursor: pointer; font-size: 0.9rem; color: #4338ca; }
  .paste textarea { margin-top: 6px; }
  .pasterow { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 0.85rem; }
</style>
