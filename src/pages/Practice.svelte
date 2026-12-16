<script lang="ts">
  import { L } from '../i18n';
  import { generators, PRACTICE_IDS, compatible, type Exercise } from '../practice/generators';
  import { getTest } from '../tests/registry';
  import SolutionView from '../components/SolutionView.svelte';
  import { fmt } from '../core/utils/format';
  import { parseNumber } from '../core/utils/parse';
  import type { Solution } from '../core/types';

  const KEY = 'hsifir-practice-score';
  function loadScore() {
    try { const v = JSON.parse(localStorage.getItem(KEY) ?? ''); if (v && typeof v.right === 'number') return v; } catch {}
    return { right: 0, total: 0 };
  }
  let score = $state<{ right: number; total: number }>(loadScore());
  function saveScore() { try { localStorage.setItem(KEY, JSON.stringify(score)); } catch {} }

  let choice = $state<string>('mix');
  let ex = $state<Exercise | null>(null);
  let key = $state('');
  let sol = $state<Solution | null>(null);
  let options = $state<string[]>([]);
  let pickedTest = $state<string | null>(null);
  let statText = $state('');
  let decision = $state<'reject' | 'fail' | null>(null);
  let checked = $state(false);
  let showSolution = $state(false);
  let error = $state('');
  let result = $state<{ test: boolean | null; stat: boolean; dec: boolean } | null>(null);

  const isMix = $derived(choice === 'mix');
  const testOk = $derived(!isMix || pickedTest !== null);

  function shuffle<T>(a: T[]) { return a.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]); }

  function next() {
    const id = choice === 'mix' ? PRACTICE_IDS[Math.floor(Math.random() * PRACTICE_IDS.length)] : choice;
    for (let k = 0; k < 10; k++) {
      try {
        const e = generators[id].make();
        sol = getTest(e.testId)!.compute(e.input);
        ex = e;
        key = id;
        break;
      } catch { /* nadiren geçersiz veri: yeniden üret */ }
    }
    options = shuffle([id, ...shuffle(PRACTICE_IDS.filter((x) => x !== id && compatible(x, id))).slice(0, 3)]);
    pickedTest = null; statText = ''; decision = null; checked = false; showSolution = false; error = ''; result = null;
  }

  function check() {
    if (!ex || !sol) return;
    error = '';
    let v: number;
    try { v = parseNumber(statText, sol.statistic.name); } catch (e) { error = (e as Error).message; return; }
    if (!decision) { error = L('Kararını seç.', 'Choose your decision.'); return; }
    const truth = sol.statistic.value;
    const tol = Math.max(0.01, Math.abs(truth) * 0.01);
    const statOk = Math.abs(v - truth) <= tol || (Math.abs(truth) > 1e9 && Math.abs(v) > 1e3 && Math.sign(v) === Math.sign(truth));
    const decOk = decision === sol.decision;
    const tOk = isMix ? pickedTest === key : null;
    result = { test: tOk, stat: statOk, dec: decOk };
    score.total += 1;
    if (statOk && decOk && tOk !== false) score.right += 1;
    saveScore();
    checked = true;
  }

  function resetScore() { score = { right: 0, total: 0 }; saveScore(); }
  const titleOf = (id: string) => generators[id]?.title ?? id;
</script>

<header class="ph">
  <h1>{L("Alıştırma", "Practice")}</h1>
  <p class="muted">{L("Rastgele bir soru çöz: test istatistiğini hesapla, kararını ver, sonra adım adım çözümle karşılaştır.", "Solve a random question: compute the test statistic, make your decision, then compare with the step-by-step solution.")}</p>
</header>

<section class="card controls">
  <label class="sel">
    <span>{L("Test", "Test")}</span>
    <select bind:value={choice} onchange={() => (ex = null)}>
      <option value="mix">{L("Karışık (önce testi sen seç)", "Mixed (you choose the test first)")}</option>
      {#each PRACTICE_IDS as id}<option value={id}>{titleOf(id)}</option>{/each}
    </select>
  </label>
  <button class="primary" onclick={next}>{ex ? L('Yeni soru', 'New question') : L('Soru üret', 'Generate question')}</button>
  <span class="score" title={L("Bu tarayıcıdaki doğru / toplam", "Correct / total in this browser")}>{L("Skor:", "Score:")} <b>{score.right}</b> / {score.total}
    {#if score.total}<button class="link" onclick={resetScore}>{L("sıfırla", "reset")}</button>{/if}</span>
</section>

{#if ex && sol}
  <section class="card q">
    {#if !isMix}<p class="tname">{titleOf(key)}</p>{/if}
    <p class="story">{ex.story}</p>

    {#if ex.table}
      <div class="table-wrap">
        <table>
          <thead><tr><th></th>{#each ex.table.cols as c}<th>{c}</th>{/each}</tr></thead>
          <tbody>{#each ex.table.rows as r, i}<tr><th>{r}</th>{#each ex.table.cells[i] as c}<td>{c}</td>{/each}</tr>{/each}</tbody>
        </table>
      </div>
    {/if}
    {#if ex.data.length}
      <div class="table-wrap">
        <table class="data">
          <tbody>
            {#each ex.data as d}
              <tr><th>{d.label}</th>{#each d.values as v}<td>{typeof v === 'number' ? fmt(v) : v}</td>{/each}</tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}

    {#if isMix}
      <div class="block">
        <h3>{L("1. Hangi test uygun?", "1. Which test is appropriate?")}</h3>
        <div class="opts">
          {#each options as o}
            <button class="opt" class:on={pickedTest === o}
              class:good={pickedTest !== null && o === key} class:bad={pickedTest === o && o !== key}
              disabled={pickedTest !== null} onclick={() => (pickedTest = o)}>{titleOf(o)}</button>
          {/each}
        </div>
      </div>
    {/if}

    {#if testOk}
      {#if isMix && pickedTest !== key}<p class="err">{L("Doğru test:", "Correct test:")} {titleOf(key)}{L(". Bu testle devam et.", ". Continue with this test.")}</p>{/if}
      {#if ex.how}<p class="how"><b>{L("Yöntem:", "Method:")}</b> {ex.how}</p>{/if}
      {#if ex.hint}<p class="muted small">{L("İpucu:", "Hint:")} {ex.hint}</p>{/if}
      <div class="block">
        <h3>{isMix ? '2. ' : ''}{L("Test istatistiği ve karar", "Test statistic and decision")}</h3>
        <div class="answer">
          <label class="stat"><span>{sol.statistic.name} =</span>
            <input inputmode="decimal" placeholder={L("ör. 2,45", "e.g. 2.45")} bind:value={statText} disabled={checked}
              onkeydown={(e) => e.key === 'Enter' && !checked && check()} /></label>
          <div class="dec">
            <label class="check"><input type="radio" name="dec" value="reject" bind:group={decision} disabled={checked} /> {L("H₀ reddedilir", "Reject H₀")}</label>
            <label class="check"><input type="radio" name="dec" value="fail" bind:group={decision} disabled={checked} /> {L("H₀ reddedilemez", "Fail to reject H₀")}</label>
          </div>
          {#if !checked}<button class="primary" onclick={check}>{L("Kontrol et", "Check")}</button>{/if}
        </div>
        <p class="muted small">{L("Ondalık için virgül ya da nokta kullanabilirsin; 2 basamak yeterli.", "You can use a dot or a comma as the decimal separator; 2 decimals are enough.")}</p>
        {#if error}<p class="err">{error}</p>{/if}
      </div>
    {/if}

    {#if checked && result}
      <div class="fb" class:allok={result.stat && result.dec && result.test !== false}>
        {#if result.test !== null}<p>{result.test ? '✅' : '❌'} {L("Test:", "Test:")} {result.test ? L('doğru', 'correct') : L(`doğrusu ${titleOf(key)}`, `the correct one is ${titleOf(key)}`)}</p>{/if}
        <p>{result.stat ? '✅' : '❌'} {sol.statistic.name} = {fmt(sol.statistic.value, 4)}</p>
        <p>{result.dec ? '✅' : '❌'} {L("Karar: H₀", "Decision: H₀")} {sol.decision === 'reject' ? L('reddedilir', 'rejected') : L('reddedilemez', 'not rejected')}</p>
        <div class="fbbtn">
          <button onclick={() => (showSolution = !showSolution)}>{showSolution ? L('Çözümü gizle', 'Hide solution') : L('Adım adım çözümü göster', 'Show step-by-step solution')}</button>
          <button class="primary" onclick={next}>{L("Yeni soru", "New question")}</button>
        </div>
      </div>
    {/if}
  </section>

  {#if showSolution}<SolutionView s={sol} />{/if}
{/if}

<style>
  .ph h1 { margin: 12px 0 4px; }
  .ph p { margin: 0 0 12px; }
  .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; }
  .sel { display: flex; flex-direction: column; gap: 4px; flex: 1 1 220px; min-width: 0; }
  .sel span { font-size: 0.8rem; color: var(--muted); }
  select, input { font: inherit; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; min-width: 0; }
  button { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; cursor: pointer; }
  button.primary { background: #4f46e5; border-color: #4f46e5; color: #fff; font-weight: 600; }
  button.link { border: none; background: none; color: #4f46e5; padding: 0 4px; text-decoration: underline; }
  .score { margin-left: auto; font-size: 0.9rem; }
  .q { margin-top: 12px; }
  .tname { font-weight: 700; color: #4f46e5; margin: 0 0 4px; }
  .story { margin: 0 0 10px; line-height: 1.5; }
  .table-wrap { overflow-x: auto; margin: 6px 0; }
  table { border-collapse: collapse; font-size: 0.9rem; }
  th, td { border: 1px solid #e2e8f0; padding: 4px 8px; text-align: center; white-space: nowrap; }
  th { background: #f8fafc; text-align: left; }
  .block { margin-top: 14px; }
  .block h3 { font-size: 1rem; margin: 0 0 8px; }
  .opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; }
  .opt { text-align: left; }
  .opt.on { border-color: #4f46e5; background: #eef2ff; }
  .opt.good { border-color: #059669; background: #ecfdf5; }
  .opt.bad { border-color: #e11d48; background: #fff1f2; }
  .answer { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .stat { display: flex; align-items: center; gap: 6px; font-weight: 600; }
  .stat input { width: 120px; }
  .dec { display: flex; gap: 14px; flex-wrap: wrap; }
  .check { display: flex; gap: 6px; align-items: center; white-space: nowrap; }
  .small { font-size: 0.8rem; }
  .how { margin: 12px 0 0; padding: 6px 10px; background: #eef2ff; border-radius: 8px; font-size: 0.9rem; }
  .err { color: #e11d48; margin: 6px 0 0; }
  .fb { margin-top: 14px; padding: 10px 14px; border-radius: 10px; background: #fff1f2; border: 1px solid #fecdd3; }
  .fb.allok { background: #ecfdf5; border-color: #a7f3d0; }
  .fb p { margin: 4px 0; }
  .fbbtn { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
</style>
