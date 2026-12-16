<script lang="ts">
  import { L } from '../i18n';
  import { tree, START, type Question, type Result } from '../wizard/tree';
  import { getTest } from '../tests/registry';

  // Seçim geçmişi: her adımda bulunulan soru ve seçilen şık
  let history = $state<{ id: string; choice: number }[]>([]);

  const currentId = $derived.by(() => {
    const h = history.at(-1);
    return h ? (tree[h.id] as Question).options[h.choice].next : START;
  });
  const node = $derived(tree[currentId]);
  const stepNo = $derived(history.length + 1);

  function choose(i: number) {
    history.push({ id: currentId, choice: i });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function backTo(k: number) {
    history = history.slice(0, k);
  }
  function restart() {
    history = [];
  }

  function testLink(r: Result) {
    return `#/test/${r.testId}${r.mode ? `?mode=${r.mode}` : ''}`;
  }
</script>

<h1>{L("Hangi test?", "Which test?")}</h1>
<p class="muted lead">{L("Birkaç soruyu yanıtla; uygun testi, seçilme nedenini ve parametrik karşılığını gösterelim.", "Answer a few questions; we will show the right test, why it fits and its parametric counterpart.")}</p>

{#if history.length}
  <ol class="trail">
    {#each history as h, k}
      {@const q = tree[h.id] as Question}
      <li>
        <button onclick={() => backTo(k)} title={L("Bu adıma dön", "Go back to this step")}>
          <span class="tstep">{q.step}</span>
          <span class="tval">{q.options[h.choice].label}</span>
        </button>
      </li>
    {/each}
  </ol>
{/if}

{#if node.kind === 'q'}
  <section class="card qcard">
    <div class="qhead"><span class="badge">{L("Adım", "Step")} {stepNo}</span> <span class="muted">{node.step}</span></div>
    <h2>{node.question}</h2>
    {#if node.help}<p class="help">{node.help}</p>{/if}
    <div class="opts">
      {#each node.options as o, i}
        <button class="opt" onclick={() => choose(i)}>
          <b>{o.label}</b>
          {#if o.hint}<span>{o.hint}</span>{/if}
        </button>
      {/each}
    </div>
  </section>
  {#if history.length}
    <button class="ghostlink" onclick={() => backTo(history.length - 1)}>{L("← Önceki soru", "← Previous question")}</button>
  {/if}
{:else}
  {@const ready = node.testId && getTest(node.testId)}
  <section class="card result">
    <span class="badge ok">{L("Önerilen test", "Recommended test")}</span>
    <h2>{node.test}</h2>
    <p>{node.reason}</p>

    {#if node.parametric}
      <p class="param"><b>{L("Parametrik karşılığı:", "Parametric counterpart:")}</b> {node.parametric}</p>
    {/if}
    {#if node.alternatives?.length}
      <div class="alts"><b>{L("Ayrıca düşünülebilir:", "Also consider:")}</b>
        <ul>{#each node.alternatives as a}<li>{a}</li>{/each}</ul>
      </div>
    {/if}
    {#if node.note}<div class="callout warn">{node.note}</div>{/if}

    <div class="actions">
      {#if ready}
        <a class="btn primary" href={testLink(node)}>{L("Hesaplayıcıda aç →", "Open in calculator →")}</a>
        <a class="btn" href="#/test/{node.testId}?tab=info">{L("Bilgi kartı", "Info card")}</a>
      {:else}
        <span class="soon">{L("Bu test için hesaplayıcı yakında eklenecek.", "The calculator for this test is coming soon.")}</span>
      {/if}
      <button class="btn" onclick={restart}>{L("Baştan başla", "Start over")}</button>
    </div>
  </section>
  <button class="ghostlink" onclick={() => backTo(history.length - 1)}>{L("← Son seçimi değiştir", "← Change last answer")}</button>
{/if}

<style>
  .lead { margin-top: -6px; }
  .trail { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 6px; }
  .trail button { border: 1px solid #c7d2fe; background: #eef2ff; border-radius: 10px; padding: 4px 10px; font: inherit; cursor: pointer; text-align: left; display: grid; }
  .trail button:hover { background: #e0e7ff; }
  .tstep { font-size: 0.7rem; color: #6366f1; font-weight: 600; }
  .tval { font-size: 0.85rem; color: #1e1b4b; }
  .qcard h2, .result h2 { font-size: 1.3rem; margin: 6px 0 8px; line-height: 1.3; }
  .qhead { display: flex; gap: 8px; align-items: center; font-size: 0.85rem; }
  .badge { background: #1e1b4b; color: #fff; border-radius: 999px; padding: 2px 10px; font-size: 0.75rem; font-weight: 600; }
  .badge.ok { background: #059669; }
  .help { background: #f8fafc; border-radius: 10px; padding: 8px 12px; font-size: 0.9rem; color: #334155; margin: 0 0 12px; }
  .opts { display: grid; gap: 8px; }
  .opt {
    text-align: left; font: inherit; cursor: pointer; background: #fff; border: 1.5px solid var(--line);
    border-radius: 12px; padding: 12px 14px; display: grid; gap: 2px; min-height: 48px; transition: border-color .12s, background .12s;
  }
  .opt:hover, .opt:focus-visible { border-color: #6366f1; background: #f5f7ff; outline: none; }
  .opt span { font-size: 0.86rem; color: var(--muted); }
  .result { border-left: 6px solid #059669; }
  .param { background: #f0fdfa; border-radius: 10px; padding: 8px 12px; }
  .alts ul { margin: 4px 0 0; padding-left: 20px; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; align-items: center; }
  .soon { font-size: 0.9rem; color: var(--muted); background: #f1f5f9; padding: 8px 12px; border-radius: 10px; }
  .ghostlink { border: 0; background: none; color: var(--muted); font: inherit; cursor: pointer; margin-top: 10px; padding: 6px 0; }
  .ghostlink:hover { color: #312e81; }
</style>
