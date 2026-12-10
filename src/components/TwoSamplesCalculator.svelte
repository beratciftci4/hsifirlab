<script lang="ts">
  // Bağımsız iki örneklem testleri için form (Mann-Whitney U, ileride medyan testi, iki örneklem KS).
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { parseNumbers } from '../core/utils/parse';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve, toText, countOf } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let xText = $state(''), yText = $state('');
  let xName = $state(''), yName = $state(''), variable = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  const a = $derived(xName || '1. grup'), b = $derived(yName || '2. grup');
  const altLabels = $derived({
    'two.sided': `Çift yönlü (${a} ≠ ${b})`, less: `Sol kuyruk (${a} < ${b})`, greater: `Sağ kuyruk (${a} > ${b})`,
  });

  function loadExample(i: number) {
    const ex = test.example![i];
    const inp = ex.input;
    xText = toText(inp.x); yText = toText(inp.y);
    xName = inp.labels?.x ?? ''; yName = inp.labels?.y ?? ''; variable = inp.labels?.variable ?? '';
    alternative = inp.alternative; alpha = inp.alpha; method = inp.method; correct = inp.correct;
    story = ex.story;
    solve();
  }

  function solve() {
    let input;
    try {
      input = {
        x: parseNumbers(xText, a), y: parseNumbers(yText, b),
        alternative, alpha, method, correct,
        labels: { x: xName, y: yName, variable },
      };
    } catch (e) { error = (e as Error).message; solution = null; return; }
    ({ solution, error } = runSolve(test, input));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'groups') return;
    if (r.groups.length !== 2) return `İki grup bekleniyor; dosyada ${r.groups.length} grup bulundu.`;
    xText = toText(r.groups[0].values); yText = toText(r.groups[1].values);
    xName = r.groups[0].name; yName = r.groups[1].name;
    if (r.variable && !variable) variable = r.variable;
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="grid2">
    <label>
      <span>1. grup <small class="muted">({countOf(parseNumbers, xText)})</small></span>
      <input bind:value={xName} placeholder="Grup adı: ör. Yöntem A" />
      <textarea rows="3" bind:value={xText} placeholder="78  85  69  92 …"></textarea>
    </label>
    <label>
      <span>2. grup <small class="muted">({countOf(parseNumbers, yText)})</small></span>
      <input bind:value={yName} placeholder="Grup adı: ör. Yöntem B" />
      <textarea rows="3" bind:value={yText} placeholder="65  72  70  80 …"></textarea>
    </label>
  </div>
  <label><span>Değişken adı <small class="muted">(yorum için, isteğe bağlı)</small></span><input bind:value={variable} placeholder="ör. final puanı" /></label>
  <p class="hint">Gruplar farklı birimlerden oluşmalı; sayıları eşit olmak zorunda değil.</p>
  <CsvImport need={'groups'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>
