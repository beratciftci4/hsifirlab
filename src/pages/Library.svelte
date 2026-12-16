<script lang="ts">
  import { L } from '../i18n';
  import { registry, planned, designLabels } from '../tests/registry';
  import type { Design } from '../core/types';

  const designs = Object.keys(designLabels) as Design[];
  let q = $state('');
  // Türkçe büyük/küçük harf ve aksanlara duyarsız arama
  const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const hay = (t: (typeof registry)[number]) => norm([t.meta.name, t.meta.shortName, t.meta.purpose, t.meta.parametricAlternative ?? '', t.meta.nonparametricAlternative ?? ''].join(' '));
  const groups = $derived(designs
    .map((d) => ({ design: d, tests: registry.filter((t) => t.meta.designs.includes(d) && (!q.trim() || norm(q).split(/\s+/).every((w) => hay(t).includes(w)))) }))
    .filter((g) => g.tests.length));
  const soon = planned.map((p) => p.name);
</script>

<h1>{L("Testler", "Tests")}</h1>
<p class="muted lead">{L("Hangi testi seçeceğinden emin değilsen", "Not sure which test to choose? Use the")} <a href="#/sihirbaz">{L("Hangi test?", "Which test?")}</a> {L("sihirbazını kullan.", "wizard.")}</p>
<input class="search" type="search" bind:value={q} placeholder={L("Test ara: ör. medyan, korelasyon, eşleştirilmiş, ANOVA…", "Search tests: e.g. median, correlation, paired, ANOVA…")} aria-label={L("Test ara", "Search tests")} />
{#if !groups.length}<p class="muted">"{q}{L("\" için test bulunamadı.", "\": no matching test.")}</p>{/if}

{#each groups as g}
  <section>
    <h2>{designLabels[g.design]}</h2>
    <div class="list">
      {#each g.tests as t}
        <a class="item" class:par={t.meta.parametric} href="#/test/{t.meta.id}">
          <b>{t.meta.name}{#if t.meta.parametric} <span class="ptag">parametrik</span>{/if}</b>
          {#if t.meta.parametricAlternative}<span class="alt">{L("Parametrik karşılığı:", "Parametric counterpart:")} {t.meta.parametricAlternative}</span>{/if}
          {#if t.meta.nonparametricAlternative}<span class="alt">{L("Parametrik olmayan karşılığı:", "Nonparametric counterpart:")} {t.meta.nonparametricAlternative}</span>{/if}
        </a>
      {/each}
    </div>
  </section>
{/each}

{#if soon.length}
  <p class="soon">{L("Yakında:", "Coming soon:")} {soon.join(', ')}.</p>
{/if}


<style>
  h1 { margin-bottom: 4px; }
  .lead { margin-top: 0; }
  .search { max-width: 520px; margin: 6px 0 4px; }
  h2 { font-size: 1rem; margin: 22px 0 8px; color: #312e81; }
  .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 10px; }
  .item { border: 1px solid var(--line); border-left: 4px solid #4f46e5; border-radius: 12px; padding: 10px 14px; background: var(--card); display: grid; gap: 2px; text-decoration: none; color: inherit; min-height: 48px; }
  .item:hover { box-shadow: 0 4px 14px rgba(30, 27, 75, .08); }
  .ptag { font-size: 0.7rem; font-weight: 600; background: #fef3c7; color: #92400e; padding: 1px 7px; border-radius: 999px; vertical-align: middle; }
  .item.par { border-left-color: #d97706; }
  .alt { font-size: 0.82rem; color: var(--muted); }
  .soon { margin-top: 24px; font-size: 0.85rem; color: var(--muted); }
</style>
