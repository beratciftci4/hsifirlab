<script lang="ts">
  import { L } from '../i18n';
  // Blok × koşul tablosu (Friedman, Cochran Q): satır = denek, sütun = koşul.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve } from './calc-helpers';

  let { test }: { test: TestModule } = $props();
  const binary = $derived(test.meta.id === 'cochran-q');

  let k = $state(3);
  let treatments = $state<string[]>(['', '', '']);
  let cells = $state<string[][]>(Array.from({ length: 5 }, () => ['', '', '']));
  let variable = $state('');
  let pasteText = $state(''), pasteMsg = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');
  const altLabels = { 'two.sided': '', less: '', greater: '' };

  function setK(nk: number) {
    nk = Math.max(2, Math.min(10, nk));
    treatments = Array.from({ length: nk }, (_, j) => treatments[j] ?? '');
    cells = cells.map((r) => Array.from({ length: nk }, (_, j) => r[j] ?? ''));
    k = nk;
  }
  function addRow() { if (cells.length < 60) cells.push(Array(k).fill('')); }
  function removeRow(i: number) { if (cells.length > 2) cells.splice(i, 1); }

  const isNum = (s: string) => /^-?\d+([.,]\d+)?$/.test(s.trim());
  function applyPaste() {
    let grid = pasteText.trim().split(/\r?\n/).filter((l) => l.trim())
      .map((l) => (/\t|;/.test(l) ? l.split(/\t|;/) : l.trim().split(/\s+/)).map((x) => x.trim()));
    if (!grid.length) return;
    let header: string[] = [];
    if (grid[0].some((x) => x && !isNum(x))) { header = grid[0]; grid = grid.slice(1); }
    if (grid.every((r) => !isNum(r[0]))) { grid = grid.map((r) => r.slice(1)); if (header.length > grid[0].length) header = header.slice(1); }
    const nk = Math.max(...grid.map((r) => r.length));
    if (nk < 2 || grid.length < 2) { pasteMsg = L('En az 2 satır ve 2 sütun gerekir.', 'At least 2 rows and 2 columns are needed.'); return; }
    k = nk;
    treatments = Array.from({ length: nk }, (_, j) => header[j] ?? '');
    cells = grid.map((r) => Array.from({ length: nk }, (_, j) => r[j] ?? ''));
    pasteMsg = L(`${grid.length} blok × ${nk} koşul yüklendi.`, `${grid.length} blocks × ${nk} conditions loaded.`);
  }

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    k = inp.data[0].length;
    treatments = [...(inp.treatments ?? Array(k).fill(''))];
    cells = inp.data.map((r: number[]) => r.map((v) => String(v).replace('.', ',')));
    variable = inp.labels?.variable ?? ''; alpha = inp.alpha;
    story = ex.story;
    solve();
  }

  function solve() {
    const data = cells.filter((r) => r.some((v) => v.trim() !== '')).map((r) => r.map((v) => (v.trim() === '' ? NaN : Number(v.replace(',', '.')))));
    ({ solution, error } = runSolve(test, { data, treatments, alpha, method, labels: { variable } }));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'multi') return;
    if (r.data.length < 2) return L('En az iki tam satır gerekir.', 'At least two complete rows are needed.');
    k = r.names.length; treatments = [...r.names];
    cells = r.data.map((row) => row.map((v) => String(v).replace('.', ',')));
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <p class="hint">{L("Her satır bir blok (denek), her sütun bir koşuldur.", "Each row is a block (subject), each column a condition.")} {binary ? L('Hücrelere 1 (evet/başarılı) ya da 0 yazın.', 'Write 1 (yes/success) or 0 in the cells.') : L('Boş satırlar dikkate alınmaz.', 'Empty rows are ignored.')}</p>
  <div class="dims">
    <span>{L("Koşul sayısı", "Number of conditions")} <button type="button" class="mini" onclick={() => setK(k - 1)}>−</button> <b>{k}</b> <button type="button" class="mini" onclick={() => setK(k + 1)}>+</button></span>
    <span class="muted">{cells.length} {L("satır", "rows")}</span>
  </div>
  <div class="grid-wrap">
    <table class="bt">
      <thead>
        <tr>
          <th>{L("Blok", "Block")}</th>
          {#each treatments as _, j}<th><input class="name" bind:value={treatments[j]} placeholder={L(`Koşul ${j + 1}`, `Condition ${j + 1}`)} aria-label={L(`${j + 1}. koşul adı`, `Name of condition ${j + 1}`)} /></th>{/each}
          <th></th>
        </tr>
      </thead>
      <tbody>
        {#each cells as row, i}
          <tr>
            <td class="bn">{i + 1}</td>
            {#each row as _, j}<td><input class="cell" inputmode="decimal" bind:value={cells[i][j]} aria-label={L(`Blok ${i + 1}, koşul ${j + 1}`, `Block ${i + 1}, condition ${j + 1}`)} /></td>{/each}
            <td><button type="button" class="x" onclick={() => removeRow(i)} aria-label={L("Satırı sil", "Delete row")}>×</button></td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <button type="button" class="chip add" onclick={addRow}>{L("+ Satır ekle", "+ Add row")}</button>
  <details class="paste">
    <summary>{L("Excel / Google Sheets'ten yapıştır", "Paste from Excel / Google Sheets")}</summary>
    <textarea rows="4" bind:value={pasteText} placeholder={L('Video\tOkuma\tAlıştırma\n6\t5\t8\n7\t6\t9', 'Video\tReading\tExercise\n6\t5\t8\n7\t6\t9')}></textarea>
    <div class="pasterow"><button type="button" class="chip" onclick={applyPaste}>{L("Tabloya aktar", "Fill table")}</button> <span class="muted">{pasteMsg}</span></div>
  </details>
  {#if !binary}
    <label><span>{L("Değişken adı", "Variable name")} <small class="muted">{L("(yorum için)", "(for the interpretation)")}</small></span><input bind:value={variable} placeholder={L("ör. anlama puanı", "e.g. comprehension score")} /></label>
  {/if}
  <CsvImport need={'multi'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .dims { display: flex; gap: 18px; flex-wrap: wrap; font-size: 0.9rem; align-items: center; }
  .mini { width: 32px; height: 32px; border-radius: 8px; border: 1px solid #c7d2fe; background: #fff; font: inherit; cursor: pointer; }
  .grid-wrap { overflow-x: auto; max-height: 420px; overflow-y: auto; }
  .bt { border-collapse: separate; border-spacing: 4px; }
  .bt th { font-size: 0.8rem; color: var(--muted); font-weight: 500; }
  .name { min-width: 84px; font-weight: 600; font-size: 14px; padding: 6px 8px; background: #f8fafc; }
  .cell { width: 76px; text-align: center; font-variant-numeric: tabular-nums; }
  .bn { color: var(--muted); font-size: 0.85rem; text-align: center; }
  .x { border: 0; background: transparent; font-size: 1.2rem; cursor: pointer; color: var(--muted); width: 32px; height: 32px; }
  .add { justify-self: start; }
  @media (max-width: 600px) { .cell { width: 58px; } .name { min-width: 64px; } }
  .paste summary { cursor: pointer; font-size: 0.9rem; color: #4338ca; }
  .paste textarea { margin-top: 6px; }
  .pasterow { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 0.85rem; }
</style>
