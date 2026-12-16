<script lang="ts" module>
  export type CsvNeed = 'one' | 'pair' | 'groups' | 'multi' | 'crosstab' | 'categorical' | 'sequence';
  export type CsvResult =
    | { kind: 'one'; values: number[]; name: string }
    | { kind: 'pair'; x: number[]; y: number[]; xName: string; yName: string }
    | { kind: 'groups'; groups: { name: string; values: number[] }[]; variable: string }
    | { kind: 'multi'; data: number[][]; names: string[] }
    | { kind: 'crosstab'; table: number[][]; rowNames: string[]; colNames: string[]; rowVar: string; colVar: string }
    | { kind: 'categorical'; counts: { name: string; count: number }[]; name: string }
    | { kind: 'sequence'; raw: string[]; name: string };
</script>

<script lang="ts">
  import { L } from '../i18n';
  // Hesaplayıcılar için CSV yükleme: dosyayı okur, sütun seçtirir, veriyi forma aktarır.
  import { columns, numericColumn, completeRows, groupBy, crosstab, frequencies, rawColumn, type CsvData } from '../core/utils/csv';
  import { readFile, ACCEPT, type Workbook } from '../core/utils/spreadsheet';

  let { need, onload }: { need: CsvNeed; onload: (r: CsvResult) => string | void } = $props();

  let book = $state<Workbook | null>(null);
  let sheet = $state(0);
  let loading = $state(false);
  const data = $derived<CsvData | null>(book ? book.sheets[sheet]?.data ?? null : null);
  let fileName = $state('');
  let msg = $state(''), err = $state('');
  let a = $state(0), b = $state(1);
  let format = $state<'wide' | 'long'>('long');
  let picked = $state<number[]>([]);

  const cols = $derived(data ? columns(data) : []);
  const numCols = $derived(cols.filter((c) => c.numeric));
  const textCols = $derived(cols.filter((c) => !c.numeric));

  async function onFile(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    err = ''; msg = '';
    if (!f) return;
    loading = true;
    try {
      book = await readFile(f);
      sheet = 0;
      fileName = f.name;
      setDefaults();
    } catch (ex) {
      book = null; err = (ex as Error).message || L('Dosya okunamadı.', 'Could not read the file.');
    } finally {
      loading = false;
    }
  }

  function setDefaults() {
    if (!data) return;
    const nc = columns(data).filter((c) => c.numeric), tc = columns(data).filter((c) => !c.numeric);
    if (need === 'crosstab') { a = tc[0]?.index ?? 0; b = tc[1]?.index ?? 1; }
    else if (need === 'categorical' || need === 'sequence') a = (tc[0] ?? nc[0])?.index ?? 0;
    else if (need === 'groups') {
      format = tc.length && nc.length ? 'long' : 'wide';
      a = nc[0]?.index ?? 0; b = tc[0]?.index ?? 0;
      picked = nc.map((c) => c.index);
    } else if (need === 'multi') picked = nc.map((c) => c.index);
    else { a = nc[0]?.index ?? 0; b = nc[1]?.index ?? nc[0]?.index ?? 0; }
  }

  function toggle(i: number) {
    picked = picked.includes(i) ? picked.filter((p) => p !== i) : [...picked, i].sort((x, y) => x - y);
  }

  function apply() {
    if (!data) return;
    err = ''; msg = '';
    const H = data.headers;
    let r: CsvResult;
    if (need === 'one') r = { kind: 'one', values: numericColumn(data, a), name: H[a] };
    else if (need === 'pair') {
      if (a === b) { err = L('İki farklı sütun seçin.', 'Choose two different columns.'); return; }
      const rows = completeRows(data, [a, b]);
      r = { kind: 'pair', x: rows.map((p) => p[0]), y: rows.map((p) => p[1]), xName: H[a], yName: H[b] };
    } else if (need === 'groups') {
      if (format === 'long') {
        if (a === b) { err = L('Değer ve grup sütunu farklı olmalı.', 'The value and group columns must be different.'); return; }
        r = { kind: 'groups', groups: groupBy(data, a, b), variable: H[a] };
      } else {
        if (picked.length < 2) { err = L('En az iki sütun seçin.', 'Choose at least two columns.'); return; }
        r = { kind: 'groups', groups: picked.map((i) => ({ name: H[i], values: numericColumn(data!, i) })), variable: '' };
      }
    } else if (need === 'multi') {
      if (picked.length < 2) { err = L('En az iki sütun seçin.', 'Choose at least two columns.'); return; }
      r = { kind: 'multi', data: completeRows(data, picked), names: picked.map((i) => H[i]) };
    } else if (need === 'crosstab') {
      if (a === b) { err = L('İki farklı sütun seçin.', 'Choose two different columns.'); return; }
      r = { kind: 'crosstab', ...crosstab(data, a, b), rowVar: H[a], colVar: H[b] };
    } else if (need === 'categorical') r = { kind: 'categorical', counts: frequencies(data, a), name: H[a] };
    else r = { kind: 'sequence', raw: rawColumn(data, a), name: H[a] };
    const out = onload(r);
    if (typeof out === 'string') err = out; else msg = L('Veri forma aktarıldı.', 'Data moved into the form.');
  }
</script>

<details class="csv">
  <summary>{L("Dosyadan yükle (Excel, CSV, ODS)", "Load from file (Excel, CSV, ODS)")}</summary>
  <div class="body">
    <input type="file" accept={ACCEPT} onchange={onFile} aria-label={L("Veri dosyası seç", "Choose a data file")} />
    <p class="hint">{L("Desteklenen biçimler: .xlsx, .ods, .csv, .tsv. İlk satır başlık olabilir; CSV'de ayraç (; , sekme) ve ondalık virgül otomatik tanınır.", "Supported formats: .xlsx, .ods, .csv, .tsv. The first row may be a header; in CSV the delimiter (; , tab) and decimal comma are detected automatically.")}</p>
    {#if loading}<p class="muted">{L("Dosya okunuyor…", "Reading file…")}</p>{/if}

    {#if data}
      {#if book && book.sheets.length > 1}
        <label><span>{L("Sayfa", "Sheet")}</span>
          <select bind:value={sheet} onchange={() => queueMicrotask(setDefaults)}>{#each book.sheets as sh, i}<option value={i}>{sh.name}</option>{/each}</select>
        </label>
      {/if}
      <p class="ok">{fileName}{book && book.sheets.length > 1 ? ` · ${book.sheets[sheet].name}` : ''}: {data.rows.length} {L("satır,", "rows,")} {data.headers.length} {L("sütun", "columns")}</p>

      {#if need === 'one' || need === 'categorical' || need === 'sequence'}
        <label><span>{L("Sütun", "Column")}</span>
          <select bind:value={a}>{#each (need === 'one' ? numCols : cols) as c}<option value={c.index}>{c.name}</option>{/each}</select>
        </label>
      {:else if need === 'pair'}
        <div class="two">
          <label><span>{L("1. sütun (X)", "Column 1 (X)")}</span><select bind:value={a}>{#each numCols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
          <label><span>{L("2. sütun (Y)", "Column 2 (Y)")}</span><select bind:value={b}>{#each numCols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
        </div>
      {:else if need === 'crosstab'}
        <div class="two">
          <label><span>{L("Satır değişkeni", "Row variable")}</span><select bind:value={a}>{#each cols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
          <label><span>{L("Sütun değişkeni", "Column variable")}</span><select bind:value={b}>{#each cols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
        </div>
        <p class="hint">{L("Her satır bir gözlemdir; iki kategorik sütundan çapraz tablo kurulur.", "Each row is one observation; a contingency table is built from two categorical columns.")}</p>
      {:else if need === 'groups'}
        <div class="fmt">
          <label class="r"><input type="radio" bind:group={format} value="long" /> {L("Değer sütunu + grup sütunu", "Value column + group column")}</label>
          <label class="r"><input type="radio" bind:group={format} value="wide" /> {L("Her grup ayrı sütunda", "Each group in its own column")}</label>
        </div>
        {#if format === 'long'}
          <div class="two">
            <label><span>{L("Değer sütunu", "Value column")}</span><select bind:value={a}>{#each numCols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
            <label><span>{L("Grup sütunu", "Group column")}</span><select bind:value={b}>{#each cols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
          </div>
        {/if}
      {/if}

      {#if (need === 'groups' && format === 'wide') || need === 'multi'}
        <div class="picks">
          {#each numCols as c}
            <label class="r"><input type="checkbox" checked={picked.includes(c.index)} onchange={() => toggle(c.index)} /> {c.name} <small class="muted">({c.count})</small></label>
          {/each}
        </div>
        {#if need === 'multi'}<p class="hint">{L("Seçilen sütunlar koşullar, satırlar bloklardır; eksik hücreli satırlar atlanır.", "The chosen columns are the conditions and the rows are blocks; rows with missing cells are skipped.")}</p>{/if}
      {/if}

      <div class="act"><button type="button" class="chip" onclick={apply}>{L("Forma aktar", "Move into form")}</button>
        {#if msg}<span class="ok">{msg}</span>{/if}</div>
    {/if}
    {#if err}<p class="err">{err}</p>{/if}
  </div>
</details>

<style>
  .csv summary { cursor: pointer; font-size: 0.9rem; color: #4338ca; }
  .body { display: grid; gap: 8px; margin-top: 8px; padding: 10px; border: 1px dashed #c7d2fe; border-radius: 10px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  @media (max-width: 600px) { .two { grid-template-columns: 1fr; } }
  .fmt, .picks { display: flex; flex-wrap: wrap; gap: 6px 16px; }
  .r { display: flex !important; gap: 6px; align-items: center; font-weight: 400; font-size: 0.9rem; }
  .act { display: flex; gap: 10px; align-items: center; }
  .ok { color: #047857; font-size: 0.85rem; margin: 0; }
  .err { color: #b91c1c; font-size: 0.85rem; margin: 0; }
  input[type='file'] { padding: 6px; }
</style>
