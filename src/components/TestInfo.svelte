<script lang="ts">
  import { L } from '../i18n';
  import type { TestMeta } from '../core/types';
  import Tex from './Tex.svelte';

  let { meta }: { meta: TestMeta } = $props();
  const altLabels = { 'two.sided': L('Çift yönlü', 'Two-sided'), less: L('Sol kuyruk', 'Left-tailed'), greater: L('Sağ kuyruk', 'Right-tailed') } as const;
  // Testin kullandığı kritik değer tabloları (Tablolar sayfasına bağlantı)
  const TABLE_LINKS: Record<string, [string, string][]> = {
    binomial: [['binom', L('Binom', 'Binomial')], ['z', 'Φ(z)']], sign: [['binom', L('Binom (p = 0,5)', 'Binomial (p = 0.5)')], ['z', 'Φ(z)']],
    'wilcoxon-signed-rank': [['wilcoxon', 'Wilcoxon T'], ['z', 'Φ(z)']], 'mann-whitney': [['mann-whitney', 'Mann-Whitney U'], ['z', 'Φ(z)']],
    spearman: [['spearman', 'Spearman r_s'], ['t', 't']], kendall: [['kendall', 'Kendall τ'], ['z', 'Φ(z)']],
    'ks-one': [['ks-one', 'KS D'], ['ks-one-sided', 'KS D⁺']], runs: [['runs', L('Diziler r', 'Runs r')], ['z', 'Φ(z)']],
    'chi-square-gof': [['chisq', 'χ²']], 'chi-square-independence': [['chisq', 'χ²']], median: [['chisq', 'χ²']], mcnemar: [['chisq', 'χ²']],
    'kruskal-wallis': [['chisq', 'χ²']], friedman: [['chisq', 'χ²']], 'cochran-q': [['chisq', 'χ²']],
    't-one': [['t', 't'], ['z-crit', 'z']], 't-independent': [['t', 't']], 'f-test': [['f', 'F']], levene: [['f', 'F']],
    anova: [['f', 'F'], ['tukey', 'Tukey q']], 'anova-two': [['f', 'F']], pearson: [['t', 't']], regression: [['t', 't'], ['f', 'F']],
    'two-proportions': [['z', 'Φ(z)'], ['z-crit', 'z']],
  };
  const tables = $derived(TABLE_LINKS[meta.id] ?? []);
</script>

<div class="info">
  <p class="purpose">{meta.purpose}</p>
  {#if meta.parametricAlternative}
    <p class="alt"><b>{L("Parametrik karşılığı:", "Parametric counterpart:")}</b> {meta.parametricAlternative}</p>
  {/if}
  {#if meta.nonparametricAlternative}
    <p class="alt"><b>{L("Varsayımlar sağlanmazsa:", "If assumptions fail:")}</b> {meta.nonparametricAlternative}</p>
  {/if}

  <section class="card">
    <h3>{L("Varsayımlar", "Assumptions")}</h3>
    <ul>{#each meta.assumptions as a}<li>{a}</li>{/each}</ul>
  </section>

  <section class="card">
    <h3>{L("Örneklem büyüklüğü", "Sample size")}</h3>
    <p class="muted">{meta.sampleSize.rule}</p>
    <div class="ss">
      <div><b>{L("Küçük örneklem", "Small sample")}</b><p>{meta.sampleSize.small}</p></div>
      <div><b>{L("Büyük örneklem", "Large sample")}</b><p>{meta.sampleSize.large}</p></div>
    </div>
  </section>

  {#if tables.length}
    <p class="tlinks"><b>{L("Kritik değer tablosu:", "Critical value table:")}</b> {#each tables as [tid, label], i}{i ? ' · ' : ''}<a href="#/tablolar?t={tid}">{label}</a>{/each}</p>
  {/if}
  <section class="card">
    <h3>{L("Formüller", "Formulas")}</h3>
    {#each meta.formulas as f}
      <div class="formula">
        <span class="flabel">{f.label}</span>
        <Tex display src={f.tex} />
        {#if f.note}<small class="muted">{f.note}</small>{/if}
      </div>
    {/each}
  </section>

  <section class="card">
    <h3>{L("Hipotez kalıpları", "Hypothesis templates")}</h3>
    {#each Object.entries(meta.hypotheses) as [k, h]}
      <div class="hyp">
        {#if Object.keys(meta.hypotheses).length > 1}<span class="tag">{altLabels[k as keyof typeof altLabels]}</span>{/if}
        <Tex src={h!.symbolic} />
        <p>{h!.verbal}</p>
      </div>
    {/each}
    {#if meta.designs.includes('paired')}<p class="muted small">{L("Bağımlı örneklemde M yerine M", "For paired samples M is replaced by M")}<sub>D</sub> {L("(farkların medyanı) ve M₀ = 0 yazılır.", "(median of the differences) and M₀ = 0.")}</p>{/if}
  </section>

  <section>
    <h3 class="trap-title">{L("⚠ Sık yapılan hatalar", "⚠ Common mistakes")}</h3>
    {#each meta.pitfalls as p}<div class="callout trap">{p}</div>{/each}
  </section>

  <details class="card rnotes">
    <summary>{L("R'da bu test", "This test in R")}</summary>
    <ul>{#each meta.rNotes as r}<li>{r}</li>{/each}</ul>
  </details>
</div>

<style>
  .info { display: grid; gap: 12px; }
  .purpose { font-size: 1.05rem; margin: 0; }
  .alt { margin: 0; background: #f0fdfa; border-radius: 10px; padding: 8px 12px; }
  h3 { margin: 0 0 8px; font-size: 1rem; }
  ul { margin: 0; padding-left: 20px; display: grid; gap: 4px; }
  .ss { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .ss > div { background: #f8fafc; border-radius: 10px; padding: 8px 12px; }
  .ss p { margin: 4px 0 0; }
  @media (max-width: 560px) { .ss { grid-template-columns: 1fr; } }
  .formula { border-top: 1px solid var(--line); padding: 8px 0; }
  .formula:first-of-type { border-top: 0; }
  .flabel { font-weight: 600; font-size: 0.88rem; color: #4f46e5; }
  .hyp { border-top: 1px solid var(--line); padding: 8px 0; }
  .hyp p { margin: 4px 0 0; font-size: 0.92rem; }
  .tag { display: inline-block; background: #eef2ff; color: #4338ca; font-size: 0.75rem; font-weight: 600; padding: 2px 8px; border-radius: 999px; margin-right: 8px; }
  .trap-title { color: #b45309; }
  .small { font-size: 0.82rem; }
  .rnotes summary { cursor: pointer; font-weight: 600; }
  .rnotes ul { margin-top: 8px; }
  .tlinks { margin: 0; font-size: 0.92rem; }
  .tlinks a { color: #4f46e5; font-weight: 600; }
</style>
