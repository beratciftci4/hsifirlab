<script lang="ts">
  // Tek örneklem / bağımlı iki örneklem testleri için ortak form
  // (Wilcoxon, ileride işaret testi). Test modülünün compute fonksiyonunu çağırır.
  import type { TestModule, Solution, Alternative } from '../core/types';
  import { InputError } from '../core/types';
  import { parseNumbers, parseNumber } from '../core/utils/parse';
  import SolutionView from './SolutionView.svelte';

  let { test, initialMode = 'one' }: { test: TestModule; initialMode?: 'one' | 'paired' } = $props();

  // svelte-ignore state_referenced_locally
  let mode = $state<'one' | 'paired'>(initialMode);
  let xText = $state('');
  let yText = $state('');
  let m0Text = $state('0');
  let alternative = $state<Alternative>('two.sided');
  let alpha = $state(0.05);
  let method = $state<'auto' | 'exact' | 'normal'>('auto');
  let correct = $state(true);
  let variable = $state('');
  let unit = $state('');
  let xName = $state('');
  let yName = $state('');
  let story = $state('');

  let solution = $state<Solution | null>(null);
  let error = $state('');

  const xCount = $derived(safeCount(xText));
  const yCount = $derived(safeCount(yText));
  function safeCount(t: string) {
    try { return parseNumbers(t).length; } catch { return NaN; }
  }

  const ref = $derived(mode === 'paired' ? '0' : m0Text || 'M₀');
  const altOptions = $derived([
    { v: 'two.sided', l: `Çift yönlü (≠ ${ref})` },
    { v: 'less', l: `Sol kuyruk (< ${ref})` },
    { v: 'greater', l: `Sağ kuyruk (> ${ref})` },
  ]);

  function loadExample(i: number) {
    const ex = test.example![i];
    const inp = ex.input;
    mode = inp.mode;
    xText = inp.x.join('  ').replaceAll('.', ',');
    yText = (inp.y ?? []).join('  ').replaceAll('.', ',');
    m0Text = String(inp.m0 ?? 0).replace('.', ',');
    alternative = inp.alternative;
    alpha = inp.alpha;
    method = inp.method;
    correct = inp.correct;
    variable = inp.labels?.variable ?? '';
    unit = inp.labels?.unit ?? '';
    xName = inp.labels?.x ?? '';
    yName = inp.labels?.y ?? '';
    story = ex.story;
    solve();
  }

  function solve() {
    error = '';
    try {
      const x = parseNumbers(xText, mode === 'paired' ? (xName || 'X') : 'Veri');
      const y = mode === 'paired' ? parseNumbers(yText, yName || 'Y') : undefined;
      const m0 = mode === 'one' ? parseNumber(m0Text, 'M₀') : 0;
      solution = test.compute({
        mode, x, y, m0, alternative, alpha, method, correct,
        labels: { variable, unit, x: xName, y: yName },
      });
      requestAnimationFrame(() => document.getElementById('cozum')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (e) {
      solution = null;
      error = e instanceof InputError ? e.message : 'Beklenmeyen bir hata oluştu: ' + (e as Error).message;
    }
  }
</script>

{#if test.example?.length}
  <div class="examples">
    <span class="muted">Örnek veri:</span>
    {#each test.example as ex, i}
      <button class="chip" onclick={() => loadExample(i)}>{ex.label}</button>
    {/each}
  </div>
{/if}
{#if story}<p class="story">{story}</p>{/if}

<form class="card form" onsubmit={(e) => { e.preventDefault(); solve(); }}>
  <div class="seg" role="tablist">
    <button type="button" class:on={mode === 'one'} onclick={() => (mode = 'one')}>Tek örneklem</button>
    <button type="button" class:on={mode === 'paired'} onclick={() => (mode = 'paired')}>Bağımlı iki örneklem</button>
  </div>

  {#if mode === 'one'}
    <label class="full">
      <span>Veri <small class="muted">({isNaN(xCount) ? 'hatalı değer var' : xCount + ' değer'}) · boşluk, satır ya da ; ile ayır; ondalık için virgül veya nokta</small></span>
      <textarea rows="3" bind:value={xText} placeholder="12,5  9,8  14,2  11  15,6 …"></textarea>
    </label>
    <div class="row">
      <label><span>Test edilen medyan (M₀)</span><input inputmode="decimal" bind:value={m0Text} /></label>
      <label><span>Değişken adı <small class="muted">(yorum için)</small></span><input bind:value={variable} placeholder="ör. bekleme süresi" /></label>
      <label><span>Birim</span><input bind:value={unit} placeholder="ör. dk" /></label>
    </div>
  {:else}
    <div class="row two">
      <label>
        <span>1. ölçüm (X) <small class="muted">({isNaN(xCount) ? 'hata' : xCount})</small></span>
        <input class="name" bind:value={xName} placeholder="Ad: ör. Sonra" />
        <textarea rows="3" bind:value={xText} placeholder="68  54  79 …"></textarea>
      </label>
      <label>
        <span>2. ölçüm (Y) <small class="muted">({isNaN(yCount) ? 'hata' : yCount})</small></span>
        <input class="name" bind:value={yName} placeholder="Ad: ör. Önce" />
        <textarea rows="3" bind:value={yText} placeholder="62  55  71 …"></textarea>
      </label>
    </div>
    <p class="muted small">Fark d = X − Y olarak hesaplanır. Değerler aynı sırayla (aynı birime ait) girilmelidir.</p>
  {/if}

  <div class="row">
    <label><span>Alternatif hipotez (H₁)</span>
      <select bind:value={alternative}>
        {#each altOptions as o}<option value={o.v}>{o.l}</option>{/each}
      </select>
    </label>
    <label><span>Anlamlılık düzeyi (α)</span>
      <select bind:value={alpha}>
        <option value={0.01}>0,01</option><option value={0.05}>0,05</option><option value={0.1}>0,10</option>
      </select>
    </label>
    <label><span>Yöntem</span>
      <select bind:value={method}>
        <option value="auto">Otomatik (n ≤ 25 kesin/tablo)</option>
        <option value="exact">Kesin dağılım (tablo)</option>
        <option value="normal">Normal yaklaşım (z)</option>
      </select>
    </label>
  </div>
  <label class="check"><input type="checkbox" bind:checked={correct} /> Normal yaklaşımda süreklilik düzeltmesi (R varsayılanı)</label>

  {#if error}<div class="callout err">{error}</div>{/if}
  <button class="primary" type="submit">Adım adım çöz</button>
</form>

{#if solution}
  <div id="cozum" class="solution"><SolutionView s={solution} /></div>
{/if}

<style>
  .examples { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px; }
  .story { background: #eef2ff; border-radius: 10px; padding: 8px 12px; margin: 0 0 10px; font-size: 0.92rem; }
  .form { display: grid; gap: 12px; }
  .seg { display: inline-flex; background: #f1f5f9; border-radius: 10px; padding: 3px; justify-self: start; }
  .seg button { border: 0; background: transparent; padding: 7px 14px; border-radius: 8px; font: inherit; cursor: pointer; color: var(--muted); }
  .seg button.on { background: #fff; color: var(--ink); font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  label { display: grid; gap: 4px; font-size: 0.9rem; }
  label > span { font-weight: 600; }
  .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .row.two { grid-template-columns: 1fr 1fr; }
  @media (max-width: 640px) { .row, .row.two { grid-template-columns: 1fr; } }
  .name { margin-bottom: 2px; }
  .check { display: flex; gap: 8px; align-items: center; font-weight: 400; }
  .small { font-size: 0.82rem; margin: -4px 0 0; }
  .solution { margin-top: 16px; scroll-margin-top: 70px; }
</style>
