<script lang="ts">
  import { L, EN, setLang } from './i18n';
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
    { href: '#/sihirbaz', label: L('Hangi test?', 'Which test?'), match: '/sihirbaz' },
    { href: '#/kutuphane', label: L('Testler', 'Tests'), match: '/kutuphane' },
    { href: '#/alistirma', label: L('Alıştırma', 'Practice'), match: '/alistirma' },
    { href: '#/tablolar', label: L('Tablolar', 'Tables'), match: '/tablolar' },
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
    <button class="lang" onclick={() => setLang(EN ? 'tr' : 'en')} title={L('Switch to English', 'Türkçeye geç')} aria-label={L('Switch to English', 'Türkçeye geç')}>{EN ? 'TR' : 'EN'}</button>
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
  {L("H₀ Lab · İstatistiksel testleri seç, öğren, adım adım çöz.", "H₀ Lab · Choose, learn and solve statistical tests step by step.")}
</footer>

<style>
  .topbar { position: sticky; top: 0; z-index: 10; background: #1e1b4b; color: #fff; }
  .bar { display: flex; align-items: center; gap: 8px; height: 56px; }
  .bar nav { margin-left: auto; }
  .logo { color: #fff; text-decoration: none; white-space: nowrap; flex: none; font-family: Georgia, serif; font-weight: 700; font-size: 1.35rem; }
  .logo sub { color: #a5b4fc; }
  nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; min-width: 0; }
  nav a { color: #c7d2fe; text-decoration: none; padding: 6px 10px; border-radius: 8px; font-size: 0.95rem; }
  @media (max-width: 480px) { nav { gap: 0; } nav a { padding: 6px 6px; font-size: 0.82rem; white-space: nowrap; } }
  .lang { margin-left: 6px; background: transparent; border: 1px solid rgba(255,255,255,.35); color: #e0e7ff; border-radius: 8px; padding: 4px 8px; font: inherit; font-size: 0.8rem; font-weight: 700; cursor: pointer; flex: none; }
  .lang:hover { background: rgba(255,255,255,.12); }
  nav a.active, nav a:hover { background: rgba(255,255,255,.12); color: #fff; }
  main { padding-top: 18px; padding-bottom: 32px; min-height: 70vh; }
  .foot { font-size: 0.8rem; color: var(--muted); padding: 18px 16px 28px; border-top: 1px solid var(--line); }
</style>
