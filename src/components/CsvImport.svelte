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
      book = null; err = (ex as Error).message || 'Dosya okunamadı.';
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
      if (a === b) { err = 'İki farklı sütun seçin.'; return; }
      const rows = completeRows(data, [a, b]);
      r = { kind: 'pair', x: rows.map((p) => p[0]), y: rows.map((p) => p[1]), xName: H[a], yName: H[b] };
    } else if (need === 'groups') {
      if (format === 'long') {
        if (a === b) { err = 'Değer ve grup sütunu farklı olmalı.'; return; }
        r = { kind: 'groups', groups: groupBy(data, a, b), variable: H[a] };
      } else {
        if (picked.length < 2) { err = 'En az iki sütun seçin.'; return; }
        r = { kind: 'groups', groups: picked.map((i) => ({ name: H[i], values: numericColumn(data!, i) })), variable: '' };
      }
    } else if (need === 'multi') {
      if (picked.length < 2) { err = 'En az iki sütun seçin.'; return; }
      r = { kind: 'multi', data: completeRows(data, picked), names: picked.map((i) => H[i]) };
    } else if (need === 'crosstab') {
      if (a === b) { err = 'İki farklı sütun seçin.'; return; }
      r = { kind: 'crosstab', ...crosstab(data, a, b), rowVar: H[a], colVar: H[b] };
    } else if (need === 'categorical') r = { kind: 'categorical', counts: frequencies(data, a), name: H[a] };
    else r = { kind: 'sequence', raw: rawColumn(data, a), name: H[a] };
    const out = onload(r);
    if (typeof out === 'string') err = out; else msg = 'Veri forma aktarıldı.';
  }
</script>

<details class="csv">
  <summary>Dosyadan yükle (Excel, CSV, ODS)</summary>
  <div class="body">
    <input type="file" accept={ACCEPT} onchange={onFile} aria-label="Veri dosyası seç" />
    <p class="hint">Desteklenen biçimler: .xlsx, .ods, .csv, .tsv. İlk satır başlık olabilir; CSV'de ayraç (; , sekme) ve ondalık virgül otomatik tanınır.</p>
    {#if loading}<p class="muted">Dosya okunuyor…</p>{/if}

    {#if data}
      {#if book && book.sheets.length > 1}
        <label><span>Sayfa</span>
          <select bind:value={sheet} onchange={() => queueMicrotask(setDefaults)}>{#each book.sheets as sh, i}<option value={i}>{sh.name}</option>{/each}</select>
        </label>
      {/if}
      <p class="ok">{fileName}{book && book.sheets.length > 1 ? ` · ${book.sheets[sheet].name}` : ''}: {data.rows.length} satır, {data.headers.length} sütun</p>

      {#if need === 'one' || need === 'categorical' || need === 'sequence'}
        <label><span>Sütun</span>
          <select bind:value={a}>{#each (need === 'one' ? numCols : cols) as c}<option value={c.index}>{c.name}</option>{/each}</select>
        </label>
      {:else if need === 'pair'}
        <div class="two">
          <label><span>1. sütun (X)</span><select bind:value={a}>{#each numCols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
          <label><span>2. sütun (Y)</span><select bind:value={b}>{#each numCols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
        </div>
      {:else if need === 'crosstab'}
        <div class="two">
          <label><span>Satır değişkeni</span><select bind:value={a}>{#each cols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
          <label><span>Sütun değişkeni</span><select bind:value={b}>{#each cols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
        </div>
        <p class="hint">Her satır bir gözlemdir; iki kategorik sütundan çapraz tablo kurulur.</p>
      {:else if need === 'groups'}
        <div class="fmt">
          <label class="r"><input type="radio" bind:group={format} value="long" /> Değer sütunu + grup sütunu</label>
          <label class="r"><input type="radio" bind:group={format} value="wide" /> Her grup ayrı sütunda</label>
        </div>
        {#if format === 'long'}
          <div class="two">
            <label><span>Değer sütunu</span><select bind:value={a}>{#each numCols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
            <label><span>Grup sütunu</span><select bind:value={b}>{#each cols as c}<option value={c.index}>{c.name}</option>{/each}</select></label>
          </div>
        {/if}
      {/if}

      {#if (need === 'groups' && format === 'wide') || need === 'multi'}
        <div class="picks">
          {#each numCols as c}
            <label class="r"><input type="checkbox" checked={picked.includes(c.index)} onchange={() => toggle(c.index)} /> {c.name} <small class="muted">({c.count})</small></label>
          {/each}
        </div>
        {#if need === 'multi'}<p class="hint">Seçilen sütunlar koşullar, satırlar bloklardır; eksik hücreli satırlar atlanır.</p>{/if}
      {/if}

      <div class="act"><button type="button" class="chip" onclick={apply}>Forma aktar</button>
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
