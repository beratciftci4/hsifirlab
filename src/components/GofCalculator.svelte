<script lang="ts">
  // Uyum iyiliği girişi: kategori, gözlenen frekans, (isteğe bağlı) beklenen oran.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import CalcShell from './CalcShell.svelte';
  import TestOptions from './TestOptions.svelte';
  import CsvImport, { type CsvResult } from './CsvImport.svelte';
  import { runSolve } from './calc-helpers';

  let { test }: { test: TestModule } = $props();

  let rows = $state([{ name: '', o: '', p: '' }, { name: '', o: '', p: '' }, { name: '', o: '', p: '' }]);
  let estimated = $state(0);
  let variable = $state('');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05), method = $state('auto'), correct = $state(true);
  let story = $state('');
  let solution = $state<Solution | null>(null);
  let error = $state('');
  const altLabels = { 'two.sided': '', less: '', greater: '' };
  const num = (s: string) => Number(s.trim().replace(',', '.'));

  function loadExample(i: number) {
    const ex = test.example![i], inp = ex.input;
    rows = inp.categories.map((c: { name?: string; observed: number; p?: number }) => ({ name: c.name ?? '', o: String(c.observed), p: c.p === undefined ? '' : String(c.p).replace('.', ',') }));
    estimated = inp.estimated ?? 0; variable = inp.labels?.variable ?? ''; alpha = inp.alpha;
    story = ex.story;
    solve();
  }

  function solve() {
    if (rows.some((r) => r.o.trim() === '' || Number.isNaN(num(r.o)))) { error = 'Her kategori için gözlenen frekansı girin.'; solution = null; return; }
    const anyP = rows.some((r) => r.p.trim() !== '');
    ({ solution, error } = runSolve(test, {
      categories: rows.map((r) => ({ name: r.name, observed: num(r.o), p: anyP ? (r.p.trim() === '' ? NaN : num(r.p)) : undefined })),
      estimated, alpha, labels: { variable },
    }));
  }
  function fromCsv(r: CsvResult): string | void {
    if (r.kind !== 'categorical') return;
    if (r.counts.length < 2) return 'En az iki kategori gerekir.';
    rows = r.counts.map((c) => ({ name: c.name, o: String(c.count), p: '' }));
    if (!variable) variable = r.name;
  }
</script>

<CalcShell {test} {story} {error} {solution} onexample={loadExample} onsolve={solve}>
  <div class="tbl">
    <div class="head"><span>Kategori</span><span>Gözlenen (O)</span><span>Beklenen oran <small class="muted">(boş = eşit)</small></span><span></span></div>
    {#each rows as r, i}
      <div class="r">
        <input bind:value={r.name} placeholder={`Kategori ${i + 1}`} aria-label="Kategori adı" />
        <input inputmode="numeric" bind:value={r.o} aria-label="Gözlenen frekans" />
        <input inputmode="decimal" bind:value={r.p} placeholder="ör. 0,25 ya da 9" aria-label="Beklenen oran" />
        <button type="button" class="x" onclick={() => rows.length > 2 && rows.splice(i, 1)} aria-label="Satırı sil">×</button>
      </div>
    {/each}
  </div>
  <button type="button" class="chip add" onclick={() => rows.push({ name: '', o: '', p: '' })}>+ Kategori ekle</button>
  <p class="hint">Oranlar toplamı 1 olmak zorunda değil: 9, 3, 3, 1 gibi oranlar da girilebilir.</p>
  <div class="grid2">
    <label><span>Değişken adı <small class="muted">(yorum için)</small></span><input bind:value={variable} placeholder="ör. zar sonucu" /></label>
    <label><span>Veriden tahmin edilen parametre sayısı (m)</span>
      <select bind:value={estimated}>
        <option value={0}>0 (oranlar önceden belli)</option>
        <option value={1}>1 (ör. Poisson λ, binom p)</option>
        <option value={2}>2 (ör. normal μ ve σ)</option>
      </select>
    </label>
  </div>
  <CsvImport need={'categorical'} onload={fromCsv} />
  <TestOptions meta={test.meta} {altLabels} bind:alternative bind:alpha bind:method bind:correct />
</CalcShell>

<style>
  .tbl { display: grid; gap: 6px; }
  .head, .r { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr) 36px; gap: 6px; align-items: center; }
  .head { font-size: 0.82rem; font-weight: 600; }
  .x { border: 0; background: transparent; font-size: 1.3rem; cursor: pointer; color: var(--muted); height: 36px; }
  .add { justify-self: start; }
</style>
