<script lang="ts">
  import { L } from '../i18n';
  // Hesaplayıcı iskeleti: örnek veri düğmeleri, hikâye, form çerçevesi, hata ve çözüm.
  // Her giriş formu kendi alanlarını children ile verir.
  import type { Snippet } from 'svelte';
  import type { Solution, TestModule } from '../core/types';
  import SolutionView from './SolutionView.svelte';

  let {
    test,
    story,
    error,
    solution,
    onexample,
    onsolve,
    children,
  }: {
    test: TestModule;
    story: string;
    error: string;
    solution: Solution | null;
    onexample: (i: number) => void;
    onsolve: () => void;
    children: Snippet;
  } = $props();
</script>

{#if test.example?.length}
  <div class="examples">
    <span class="muted">{L("Örnek veri:", "Example data:")}</span>
    {#each test.example as ex, i}
      <button class="chip" onclick={() => onexample(i)}>{ex.label}</button>
    {/each}
  </div>
{/if}
{#if story}<p class="story">{story}</p>{/if}

<form class="card form" onsubmit={(e) => { e.preventDefault(); onsolve(); }}>
  {@render children()}
  {#if error}<div class="callout err">{error}</div>{/if}
  <button class="primary" type="submit">{L("Adım adım çöz", "Solve step by step")}</button>
</form>

{#if solution}
  <div id="cozum" class="solution"><SolutionView s={solution} /></div>
{/if}

<style>
  .examples { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px; }
  .story { background: #eef2ff; border-radius: 10px; padding: 8px 12px; margin: 0 0 10px; font-size: 0.92rem; }
  .form { display: grid; gap: 12px; }
  .form :global(label:not(.check)) { display: grid; gap: 4px; font-size: 0.9rem; }
  .form :global(label:not(.check) > span) { font-weight: 600; }
  .form :global(.grid2) { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .form :global(.grid3) { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  @media (max-width: 640px) { .form :global(.grid2), .form :global(.grid3) { grid-template-columns: 1fr; } }
  .form :global(.hint) { font-size: 0.82rem; color: var(--muted); margin: -4px 0 0; }
  .solution { margin-top: 16px; scroll-margin-top: 70px; }
</style>
