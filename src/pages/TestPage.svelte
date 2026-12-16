<script lang="ts">
  import { L } from '../i18n';
  import { getTest, designLabels } from '../tests/registry';
  import TestInfo from '../components/TestInfo.svelte';
  import OneOrPairedCalculator from '../components/OneOrPairedCalculator.svelte';
  import TwoSamplesCalculator from '../components/TwoSamplesCalculator.svelte';
  import KSamplesCalculator from '../components/KSamplesCalculator.svelte';
  import ContingencyCalculator from '../components/ContingencyCalculator.svelte';
  import BivariateCalculator from '../components/BivariateCalculator.svelte';
  import ProportionCalculator from '../components/ProportionCalculator.svelte';
  import GofCalculator from '../components/GofCalculator.svelte';
  import BlocksCalculator from '../components/BlocksCalculator.svelte';
  import SequenceCalculator from '../components/SequenceCalculator.svelte';
  import DistributionCalculator from '../components/DistributionCalculator.svelte';
  import TwoProportionsCalculator from '../components/TwoProportionsCalculator.svelte';
  import TwoWayCalculator from '../components/TwoWayCalculator.svelte';

  let { id, mode, tab: initialTab }: { id: string; mode?: string; tab?: string } = $props();
  const test = $derived(getTest(id));
  // svelte-ignore state_referenced_locally
  let tab = $state<'calc' | 'info'>(initialTab === 'info' ? 'info' : 'calc');
</script>

{#if !test}
  <p>{L("Bu test bulunamadı.", "Test not found.")} <a href="#/kutuphane">{L("Kütüphaneye dön", "Back to the library")}</a></p>
{:else}
  <header class="th">
    <a class="back" href="#/kutuphane">{L("← Testler", "← Tests")}</a>
    <h1>{test.meta.name}</h1>
    <div class="tags">
      {#each test.meta.designs as d}<span class="tag">{designLabels[d]}</span>{/each}
      {#if test.meta.parametric}<span class="tag par">{L("Parametrik", "Parametric")}</span>{/if}
      {#if test.meta.parametricAlternative}<span class="tag alt">{L("Parametrik karşılığı:", "Parametric counterpart:")} {test.meta.parametricAlternative}</span>{/if}
      {#if test.meta.nonparametricAlternative}<span class="tag alt">{L("Parametrik olmayan karşılığı:", "Nonparametric counterpart:")} {test.meta.nonparametricAlternative}</span>{/if}
    </div>
  </header>

  <div class="tabs">
    <button class:on={tab === 'calc'} onclick={() => (tab = 'calc')}>{L("🧮 Hesapla", "🧮 Calculate")}</button>
    <button class:on={tab === 'info'} onclick={() => (tab = 'info')}>{L("📘 Bilgi kartı", "📘 Info card")}</button>
  </div>

  {#if tab === 'info'}
    <TestInfo meta={test.meta} />
  {:else if test.meta.inputType === 'oneOrPaired'}
    <OneOrPairedCalculator {test} initialMode={mode === 'paired' ? 'paired' : 'one'} />
  {:else if test.meta.inputType === 'twoSamples'}
    <TwoSamplesCalculator {test} />
  {:else if test.meta.inputType === 'kSamples'}
    <KSamplesCalculator {test} />
  {:else if test.meta.inputType === 'contingency'}
    <ContingencyCalculator {test} />
  {:else if test.meta.inputType === 'bivariate'}
    <BivariateCalculator {test} />
  {:else if test.meta.inputType === 'proportion'}
    <ProportionCalculator {test} />
  {:else if test.meta.inputType === 'gof'}
    <GofCalculator {test} />
  {:else if test.meta.inputType === 'blocks'}
    <BlocksCalculator {test} />
  {:else if test.meta.inputType === 'sequence'}
    <SequenceCalculator {test} />
  {:else if test.meta.inputType === 'twoWay'}
    <TwoWayCalculator {test} />
  {:else if test.meta.inputType === 'twoProportions'}
    <TwoProportionsCalculator {test} />
  {:else if test.meta.inputType === 'distribution'}
    <DistributionCalculator {test} />
  {:else}
    <p class="muted">{L("Bu test için hesaplayıcı henüz hazır değil.", "The calculator for this test is not ready yet.")}</p>
  {/if}
{/if}

<style>
  .th { margin-bottom: 10px; }
  .back { font-size: 0.88rem; color: var(--muted); text-decoration: none; }
  h1 { margin: 4px 0 8px; font-size: 1.6rem; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag { font-size: 0.78rem; background: #eef2ff; color: #3730a3; padding: 3px 10px; border-radius: 999px; }
  .tag.par { background: #fef3c7; color: #92400e; }
  .tag.alt { background: #f0fdfa; color: #0f766e; }
  .tabs { display: flex; gap: 6px; border-bottom: 1px solid var(--line); margin: 14px 0; }
  .tabs button { border: 0; background: none; font: inherit; padding: 8px 12px; cursor: pointer; color: var(--muted); border-bottom: 3px solid transparent; margin-bottom: -1px; }
  .tabs button.on { color: #312e81; font-weight: 600; border-bottom-color: #4f46e5; }
</style>
