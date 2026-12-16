<script lang="ts">
  import { L } from '../i18n';
  // Kontenjans tablosu girişi (ki-kare, Fisher; ileride McNemar). Izgara + Excel'den yapıştırma.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve } from './calc-helpers';

  let { test }: { test: TestModule } = $props();
  const ctl = $derived(test.meta.controls ?? {});
  const fixed = $derived(ctl.fixedTable);

  let rows = $state(2), cols = $state(2);
  let cells = $state<string[][]>([['', ''], ['', '']]);
  let rowNames = $state<string[]>(['', '']), colNames = $state<string[]>(['', '']);
  let rowVar = $state(''), colVar = $state('');
  let design = $state<'independence' | 'homogeneity'>('independence');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let pasteText = $state(''), pasteMsg = $state('');
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');

  const altLabels = { 'two.sided': L('Çift yönlü (OR ≠ 1)', 'Two-sided (OR ≠ 1)'), less: L('Sol kuyruk (OR < 1)', 'Left-tailed (OR < 1)'), greater: L('Sağ kuyruk (OR > 1)', 'Right-tailed (OR > 1)') } as const;

  function resize(r: number, c: number) {
    r = Math.max(2, Math.min(8, r)); c = Math.max(2, Math.min(8, c));
    cells = Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => cells[i]?.[j] ?? ''));
    rowNames = Array.from({ length: r }, (_, i) => rowNames[i] ?? '');
    colNames = Array.from({ length: c }, (_, j) => colNames[j] ?? '');
    rows = r; cols = c;
  }

  const rowTotals = $derived(cells.map((row) => row.reduce((s, v) => s + (Number(v.replace(',', '.')) || 0), 0)));
  const colTotals = $derived(Array.from({ length: cols }, (_, j) => cells.reduce((s, row) => s + (Number(row[j]?.replace(',', '.')) || 0), 0)));
  const total = $derived(rowTotals.reduce((a, b) => a + b, 0));

  const isNum = (s: string) => /^-?\d+([.,]\d+)?$/.test(s.trim());
  function applyPaste() {
    const lines = pasteText.trim().split(/\r?\n/).filter((l) => l.trim());
    if (!lines.length) return;
    let grid = lines.map((l) => (/\t|;/.test(l) ? l.split(/\t|;/) : l.trim().split(/\s+/)).map((x) => x.trim()));
    const hasHeader = grid[0].some((x) => x !== '' && !isNum(x));
    let header: string[] = [];
    if (hasHeader) { header = grid[0]; grid = grid.slice(1); }
    const hasRowNames = grid.every((r) => !isNum(r[0]));
    const names = hasRowNames ? grid.map((r) => r[0]) : [];
    const body = hasRowNames ? grid.map((r) => r.slice(1)) : grid;
    if (hasRowNames && header.length === body[0].length + 1) header = header.slice(1);
    const r = body.length, c = Math.max(...body.map((x) => x.length));
    if (r < 2 || c < 2 || r > 8 || c > 8) { pasteMsg = L('Tablo 2 × 2 ile 8 × 8 arasında olmalı.', 'The table must be between 2 × 2 and 8 × 8.'); return; }
    if (fixed && (r !== fixed[0] || c !== fixed[1])) { pasteMsg = L(`Bu test için tablo ${fixed[0]} × ${fixed[1]} olmalı.`, `This test needs a ${fixed[0]} × ${fixed[1]} table.`); return; }
    rows = r; cols = c;
    cells = body.map((row) => Array.from({ length: c }, (_, j) => row[j] ?? ''));
    rowNames = Array.from({ length: r }, (_, i) => names[i] ?? '');
    colNames = Array.from({ length: c }, (_, j) => header[j] ?? '');
    pasteMsg = L(`${r} × ${c} tablo yüklendi.`, `${r} × ${c} table loaded.`);
  }

  function loadExample(i: number) {
    const ex = test.example![i];
    const inp = ex.input;
    rows = inp.table.length; cols = inp.table[0].length;
    cells = inp.table.map((r: number[]) => r.map(String));
    rowNames = [...(inp.rowNames ?? Array(rows).fill(''))];
    colNames = [...(inp.colNames ?? Array(cols).fill(''))];
    rowVar = inp.labels?.rowVar ?? ''; colVar = inp.labels?.colVar ?? '';
    design = inp.design ?? 'independence';
    alternative = inp.alternative ?? 'two.sided'; alpha = inp.alpha; correct = inp.correct;
    story = ex.story;
    solve();
  }

  function solve() {
    const table = cells.map((row) => row.map((v) => (v.trim() === '' ? NaN : Number(v.replace(',', '.')))));
    if (table.flat().some((v) => Number.isNaN(v))) { error = L('Tablodaki tüm hücreleri doldurun (boş hücreye 0 yazın).', 'Fill in every cell of the table (write 0 for an empty cell).'); solution = null; return; }
    ({ solution, error } = runSolve(test, {
      table, rowNames, colNames, alpha, correct, alternative, design, method, labels: { rowVar, colVar },
    }));
  }

  $effect(() => {
    if (fixed && (rows !== fixed[0] || cols !== fixed[1])) resize(fixed[0], fixed[1]);
  });
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'crosstab') return;
    const R = r.table.length, C = r.table[0]?.length ?? 0;
    if (R < 2 || C < 2) return L('Her iki değişkende de en az iki kategori olmalı.', 'Both variables need at least two categories.');
    if (R > 8 || C > 8) return L('Tablo en fazla 8 × 8 olabilir.', 'The table can be at most 8 × 8.');
    if (fixed && (R !== fixed[0] || C !== fixed[1])) return L(`Bu test ${fixed[0]} × ${fixed[1]} tablo gerektirir; dosyadan ${R} × ${C} tablo çıktı.`, `This test needs a ${fixed[0]} × ${fixed[1]} table; the file gave a ${R} × ${C} table.`);
    rows = R; cols = C;
    cells = r.table.map((row) => row.map(String));
    rowNames = [...r.rowNames]; colNames = [...r.colNames];
    rowVar = r.rowVar; colVar = r.colVar;
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  {#if ctl.design}
    <div class="seg">
      <button type="button" class:on={design === 'independence'} onclick={() => (design = 'independence')}>{L("Bağımsızlık", "Independence")}</button>
      <button type="button" class:on={design === 'homogeneity'} onclick={() => (design = 'homogeneity')}>{L("Homojenlik", "Homogeneity")}</button>
    </div>
    <p class="hint">
      {design === 'independence'
        ? L('Tek örneklemde iki kategorik değişken birlikte gözlendi: değişkenler bağımsız mı?', 'Two categorical variables observed together in one sample: are they independent?')
        : L('Satırlar ayrı ayrı örneklenen gruplar: grupların kategorilere dağılımı aynı mı?', 'Rows are separately sampled groups: do the groups have the same distribution over the categories?')}
    </p>
  {/if}

  <div class="grid2">
    <label><span>{L("Satır değişkeni", "Row variable")}</span><input bind:value={rowVar} placeholder={design === 'homogeneity' ? L('ör. Fakülte (gruplar)', 'e.g. Faculty (groups)') : L('ör. Kurs', 'e.g. Course')} /></label>
    <label><span>{L("Sütun değişkeni", "Column variable")}</span><input bind:value={colVar} placeholder={L("ör. Sınav sonucu", "e.g. Exam result")} /></label>
  </div>

  {#if !fixed}
    <div class="dims">
      <span>{L("Satır", "Rows")} <button type="button" class="mini" onclick={() => resize(rows - 1, cols)}>−</button> <b>{rows}</b> <button type="button" class="mini" onclick={() => resize(rows + 1, cols)}>+</button></span>
      <span>{L("Sütun", "Columns")} <button type="button" class="mini" onclick={() => resize(rows, cols - 1)}>−</button> <b>{cols}</b> <button type="button" class="mini" onclick={() => resize(rows, cols + 1)}>+</button></span>
    </div>
  {:else}
    <p class="hint">{L("Bu test", "This test uses a")} {fixed[0]} × {fixed[1]} {L("tablo kullanır.", "table.")}</p>
  {/if}

  <div class="grid-wrap">
    <table class="ct">
      <thead>
        <tr>
          <th class="corner">{rowVar || L('Satır', 'Row')} \ {colVar || L('Sütun', 'Column')}</th>
          {#each colNames as _, j}
            <th><input class="name" bind:value={colNames[j]} placeholder={L(`Sütun ${j + 1}`, `Column ${j + 1}`)} aria-label={L(`${j + 1}. sütun adı`, `Name of column ${j + 1}`)} /></th>
          {/each}
          <th class="tot">{L("Toplam", "Total")}</th>
        </tr>
      </thead>
      <tbody>
        {#each cells as row, i}
          <tr>
            <th><input class="name" bind:value={rowNames[i]} placeholder={L(`Satır ${i + 1}`, `Row ${i + 1}`)} aria-label={L(`${i + 1}. satır adı`, `Name of row ${i + 1}`)} /></th>
            {#each row as _, j}
              <td><input class="cell" inputmode="numeric" bind:value={cells[i][j]} aria-label={L(`Hücre ${i + 1}, ${j + 1}`, `Cell ${i + 1}, ${j + 1}`)} /></td>
            {/each}
            <td class="tot">{rowTotals[i]}</td>
          </tr>
        {/each}
        <tr class="totrow">
          <th>{L("Toplam", "Total")}</th>
          {#each colTotals as v}<td class="tot">{v}</td>{/each}
          <td class="tot"><b>{total}</b></td>
        </tr>
      </tbody>
    </table>
  </div>

  <details class="paste">
    <summary>{L("Excel / Google Sheets'ten yapıştır", "Paste from Excel / Google Sheets")}</summary>
    <p class="hint">{L("Tabloyu (isteğe bağlı başlık satırı ve satır adlarıyla) kopyalayıp buraya yapıştırın.", "Copy the table (optionally with a header row and row names) and paste it here.")}</p>
    <textarea rows="4" bind:value={pasteText} placeholder={L('\tGeçti\tKaldı\nKatıldı\t30\t10\nKatılmadı\t20\t25', '\tPassed\tFailed\nAttended\t30\t10\nDid not attend\t20\t25')}></textarea>
    <div class="pasterow"><button type="button" class="chip" onclick={applyPaste}>{L("Tabloya aktar", "Fill table")}</button> <span class="muted">{pasteMsg}</span></div>
  </details>

  <CsvImport need={'crosstab'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .seg { display: inline-flex; background: #f1f5f9; border-radius: 10px; padding: 3px; justify-self: start; }
  .seg button { border: 0; background: transparent; padding: 7px 14px; border-radius: 8px; font: inherit; cursor: pointer; color: var(--muted); }
  .seg button.on { background: #fff; color: var(--ink); font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  .dims { display: flex; gap: 18px; flex-wrap: wrap; font-size: 0.9rem; align-items: center; }
  .mini { width: 32px; height: 32px; border-radius: 8px; border: 1px solid #c7d2fe; background: #fff; font: inherit; cursor: pointer; }
  .grid-wrap { overflow-x: auto; }
  .ct { border-collapse: separate; border-spacing: 4px; }
  .ct th, .ct td { padding: 0; text-align: center; }
  .corner { font-size: 0.75rem; color: var(--muted); font-weight: 500; min-width: 90px; text-align: left; }
  .name { min-width: 92px; font-weight: 600; font-size: 14px; padding: 6px 8px; background: #f8fafc; }
  .cell { width: 78px; text-align: center; font-variant-numeric: tabular-nums; }
  .tot { color: var(--muted); font-variant-numeric: tabular-nums; min-width: 56px; font-size: 0.9rem; }
  .totrow th { font-size: 0.85rem; color: var(--muted); text-align: left; padding-left: 6px; }
  @media (max-width: 600px) { .cell { width: 60px; } .name { min-width: 72px; } }
  .paste summary { cursor: pointer; font-size: 0.9rem; color: #4338ca; }
  .paste textarea { margin-top: 6px; }
  .pasterow { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 0.85rem; }
</style>
