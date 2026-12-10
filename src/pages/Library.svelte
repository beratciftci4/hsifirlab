<script lang="ts">
  import { registry, planned, designLabels } from '../tests/registry';
  import type { Design } from '../core/types';

  const designs = Object.keys(designLabels) as Design[];
  const groups = designs.map((d) => ({
    design: d,
    ready: registry.filter((t) => t.meta.designs.includes(d)),
    soon: planned.filter((p) => p.design === d && !p.parametric),
  }));
  const parametric = planned.filter((p) => p.parametric);
</script>

<h1>Test kütüphanesi</h1>
<p class="muted">Her test kartında amaç, varsayımlar, formüller, hipotez kalıpları ve tuzaklar yer alır.</p>

{#each groups as g}
  <section>
    <h2>{designLabels[g.design]}</h2>
    <div class="list">
      {#each g.ready as t}
        <a class="item ready" href="#/test/{t.meta.id}">
          <b>{t.meta.name}</b>
          <span>{t.meta.purpose}</span>
        </a>
      {/each}
      {#each g.soon as p}
        <div class="item soon"><b>{p.name}</b><span class="badge">yakında</span></div>
      {/each}
    </div>
  </section>
{/each}

<section>
  <h2>Parametrik testler <small class="muted">(sonraki aşama)</small></h2>
  <div class="list">
    {#each parametric as p}<div class="item soon"><b>{p.name}</b><span class="badge">yakında</span></div>{/each}
  </div>
</section>

<style>
  h1 { margin-bottom: 4px; }
  h2 { font-size: 1.05rem; margin: 22px 0 8px; color: #312e81; }
  .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
  .item { border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; background: var(--card); display: grid; gap: 4px; }
  .item.ready { text-decoration: none; color: inherit; border-left: 4px solid #4f46e5; }
  .item.ready:hover { box-shadow: 0 4px 14px rgba(30, 27, 75, .08); }
  .item.ready span { font-size: 0.85rem; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .item.soon { opacity: .6; display: flex; justify-content: space-between; align-items: center; }
  .badge { font-size: 0.72rem; background: #f1f5f9; padding: 2px 8px; border-radius: 999px; }
</style>
