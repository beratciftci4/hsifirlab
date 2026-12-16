<script lang="ts">
  import { L } from '../i18n';
  // Tüm hesaplayıcıların ortak seçenek satırı: H₁, α, yöntem, süreklilik düzeltmesi.
  // Hangilerinin görüneceğini test meta.controls belirler.
  import type { Alternative, TestMeta } from '../core/types';

  let {
    meta,
    alternative = $bindable('two.sided'),
    alpha = $bindable(0.05),
    method = $bindable('auto'),
    correct = $bindable(true),
    altLabels,
  }: {
    meta: TestMeta;
    alternative?: Alternative;
    alpha?: number;
    method?: string;
    correct?: boolean;
    altLabels: Record<Alternative, string>;
  } = $props();

  const c = $derived(meta.controls ?? {});
  const labels = $derived(c.altLabels ?? altLabels);
  const showAlt = $derived(c.alternative !== false);
  const methods = $derived(
    c.methods ?? [
      { value: 'auto', label: L('Otomatik (küçük n ⇒ kesin/tablo)', 'Automatic (small n ⇒ exact/table)') },
      { value: 'exact', label: L('Kesin dağılım (tablo)', 'Exact distribution (table)') },
      { value: 'normal', label: L('Normal yaklaşım (z)', 'Normal approximation (z)') },
    ],
  );
  // seçili yöntem bu testin seçenekleri arasında yoksa ilkini seç
  $effect(() => {
    if (methods.length && !methods.some((m) => m.value === method)) method = methods[0].value;
  });
  const correctLabel = $derived(c.correct === undefined ? L('Normal yaklaşımda süreklilik düzeltmesi (R varsayılanı)', 'Continuity correction for the normal approximation (R default)') : c.correct);
</script>

<div class="row">
  {#if showAlt}
    <label><span>{L("Alternatif hipotez (H₁)", "Alternative hypothesis (H₁)")}</span>
      <select bind:value={alternative}>
        <option value="two.sided">{labels['two.sided']}</option>
        <option value="less">{labels.less}</option>
        <option value="greater">{labels.greater}</option>
      </select>
    </label>
  {/if}
  <label><span>{L("Anlamlılık düzeyi (α)", "Significance level (α)")}</span>
    <select bind:value={alpha}>
      <option value={0.01}>{L('0,01', '0.01')}</option><option value={0.05}>{L('0,05', '0.05')}</option><option value={0.1}>{L('0,10', '0.10')}</option>
    </select>
  </label>
  {#if methods.length > 1}
    <label><span>{L("Yöntem", "Method")}</span>
      <select bind:value={method}>
        {#each methods as m}<option value={m.value}>{m.label}</option>{/each}
      </select>
    </label>
  {/if}
</div>
{#if correctLabel}
  <label class="check"><input type="checkbox" bind:checked={correct} /> {correctLabel}</label>
{/if}

<style>
  label:not(.check) { display: grid; gap: 4px; font-size: 0.9rem; }
  label > span { font-weight: 600; }
  .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
  .check { display: flex; gap: 8px; align-items: center; font-weight: 400; font-size: 0.9rem; cursor: pointer; }
</style>
