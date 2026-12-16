<script lang="ts">
  import { TABLES } from '../tables/tables';

  let { initial = '' }: { initial?: string } = $props();

  let id = $state('z');
  $effect(() => { if (TABLES.some((t) => t.id === initial)) id = initial; });
  const def = $derived(TABLES.find((t) => t.id === id)!);
  let opt = $state('');
  $effect(() => {
    const d = def;
    if (d.option && !d.option.values.some((v) => v.value === opt)) opt = d.option.default;
  });
  const table = $derived.by(() => def.build(def.option ? (def.option.values.some((v) => v.value === opt) ? opt : def.option.default) : ''));
  const groups = $derived([...new Set(TABLES.map((t) => t.group))]);

  let hoverR = $state(-1), hoverC = $state(-1);

  function pick(newId: string) {
    id = newId;
    try { history.replaceState(null, '', `#/tablolar?t=${newId}`); } catch {}
  }
</script>

<header class="ph no-print">
  <h1>Kritik değer tabloları</h1>
  <p class="muted">Ders kitabı kuralıyla, uygulamanın kendi hesaplarından üretilir. Kesikli testlerde kural: P(T ≤ c) ≤ α koşulunu sağlayan en büyük c.</p>
</header>

<section class="card controls no-print">
  <label class="sel">
    <span>Tablo</span>
    <select value={id} onchange={(e) => pick((e.currentTarget as HTMLSelectElement).value)}>
      {#each groups as g}
        <optgroup label={g}>
          {#each TABLES.filter((t) => t.group === g) as t}<option value={t.id}>{t.name}</option>{/each}
        </optgroup>
      {/each}
    </select>
  </label>
  {#if def.option}
    <label class="sel small">
      <span>{def.option.label}</span>
      <select bind:value={opt}>
        {#each def.option.values as v}<option value={v.value}>{v.label}</option>{/each}
      </select>
    </label>
  {/if}
  <button onclick={() => window.print()}>Yazdır / PDF</button>
</section>

<section class="card tcard">
  <h2>{table.title}</h2>
  <p class="note">{table.note}</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="scroll" role="region" aria-label={table.title} tabindex="0">
    <table onmouseleave={() => { hoverR = -1; hoverC = -1; }}>
      <thead>
        <tr>
          <th class="corner">{table.corner}</th>
          {#each table.cols as c, j}<th class:hc={hoverC === j}>{c}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each table.rows as r, i}
          <tr class:alt={Math.floor(i / 5) % 2 === 1}>
            <th class:hr={hoverR === i}>{r.head}</th>
            {#each r.cells as c, j}
              <td class:hr={hoverR === i} class:hc={hoverC === j} class:dash={c === '—'}
                onmouseenter={() => { hoverR = i; hoverC = j; }}>{c}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  .ph h1 { margin: 12px 0 4px; }
  .ph p { margin: 0 0 12px; }
  .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
  .sel { display: flex; flex-direction: column; gap: 4px; flex: 1 1 240px; min-width: 0; }
  .sel.small { flex: 0 1 200px; }
  .sel span { font-size: 0.8rem; color: var(--muted); }
  select { font: inherit; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; min-width: 0; }
  button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; }
  .tcard { margin-top: 12px; }
  h2 { font-size: 1.05rem; margin: 0 0 4px; }
  .note { font-size: 0.85rem; color: var(--muted); margin: 0 0 10px; }
  .scroll { overflow: auto; max-height: 75vh; border: 1px solid #e2e8f0; border-radius: 8px; }
  table { border-collapse: separate; border-spacing: 0; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
  th, td { padding: 4px 8px; text-align: right; white-space: nowrap; border-bottom: 1px solid #f1f5f9; }
  thead th { position: sticky; top: 0; background: #eef2ff; z-index: 2; font-weight: 700; border-bottom: 1px solid #c7d2fe; }
  tbody th { position: sticky; left: 0; background: #f8fafc; z-index: 1; font-weight: 700; border-right: 1px solid #e2e8f0; }
  thead th.corner { left: 0; z-index: 3; text-align: left; }
  tr.alt td { background: #fafafa; }
  td.hr, td.hc { background: #eef2ff !important; }
  td.hr.hc { background: #c7d2fe !important; font-weight: 700; }
  th.hr, th.hc { color: #4f46e5; }
  td.dash { color: #94a3b8; text-align: center; }
  @media print {
    .scroll { max-height: none; overflow: visible; border: none; }
    table { font-size: 8.5pt; }
    th, td { padding: 1px 4px; }
    thead th, tbody th { position: static; }
    td.hr, td.hc { background: transparent !important; font-weight: 400; }
  }
</style>
