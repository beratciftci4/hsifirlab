<script lang="ts">
  import { route } from './router.svelte';
  import Home from './pages/Home.svelte';
  import Library from './pages/Library.svelte';
  import TestPage from './pages/TestPage.svelte';
  import Wizard from './pages/Wizard.svelte';
  import Practice from './pages/Practice.svelte';
  import Tables from './pages/Tables.svelte';

  const testId = $derived(route.path.match(/^\/test\/([\w-]+)/)?.[1]);
  const query = $derived(new URLSearchParams(route.path.split('?')[1] ?? ''));
  const nav = [
    { href: '#/sihirbaz', label: 'Hangi test?', match: '/sihirbaz' },
    { href: '#/kutuphane', label: 'Testler', match: '/kutuphane' },
    { href: '#/alistirma', label: 'Alıştırma', match: '/alistirma' },
    { href: '#/tablolar', label: 'Tablolar', match: '/tablolar' },
  ];
</script>

<header class="topbar">
  <div class="wrap bar">
    <a class="logo" href="#/">H<sub>0</sub> Lab</a>
    <nav>
      {#each nav as n}
        <a href={n.href} class:active={route.path.startsWith(n.match) || (n.match === '/kutuphane' && !!testId)}>{n.label}</a>
      {/each}
    </nav>
  </div>
</header>

<main class="wrap">
  {#if testId}
    {#key route.path}<TestPage id={testId} mode={query.get('mode') ?? undefined} tab={query.get('tab') ?? undefined} />{/key}
  {:else if route.path.startsWith('/kutuphane')}
    <Library />
  {:else if route.path.startsWith('/sihirbaz')}
    <Wizard />
  {:else if route.path.startsWith('/alistirma')}
    <Practice />
  {:else if route.path.startsWith('/tablolar')}
    <Tables initial={query.get('t') ?? ''} />
  {:else}
    <Home />
  {/if}
</main>

<footer class="wrap foot">
  H₀ Lab · İstatistiksel testleri seç, öğren, adım adım çöz.
</footer>

<style>
  .topbar { position: sticky; top: 0; z-index: 10; background: #1e1b4b; color: #fff; }
  .bar { display: flex; align-items: center; justify-content: space-between; height: 56px; }
  .logo { color: #fff; text-decoration: none; font-family: Georgia, serif; font-weight: 700; font-size: 1.35rem; }
  .logo sub { color: #a5b4fc; }
  nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
  nav a { color: #c7d2fe; text-decoration: none; padding: 6px 10px; border-radius: 8px; font-size: 0.95rem; }
  @media (max-width: 480px) { nav { gap: 0; } nav a { padding: 6px 6px; font-size: 0.82rem; white-space: nowrap; } }
  nav a.active, nav a:hover { background: rgba(255,255,255,.12); color: #fff; }
  main { padding-top: 18px; padding-bottom: 32px; min-height: 70vh; }
  .foot { font-size: 0.8rem; color: var(--muted); padding: 18px 16px 28px; border-top: 1px solid var(--line); }
</style>
