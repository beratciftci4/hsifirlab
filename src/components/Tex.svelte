<script lang="ts">
  import katex from 'katex';
  import { EN } from '../i18n';

  // İngilizcede Türkçe kısaltmalar: KT → SS, KO → MS, H (hata) → E, G (gruplar arası) → B, sd → df, SH → SE
  function enAbbr(s: string) {
    return s
      .replace(/K([TO])_(\{?)H\b/g, (_, t, b) => `${t === 'T' ? 'SS' : 'MS'}_${b}E`)
      .replace(/K([TO])_(\{?)G\b/g, (_, t, b) => `${t === 'T' ? 'SS' : 'MS'}_${b}B`)
      .replace(/KT/g, 'SS').replace(/KO/g, 'MS')
      .replace(/\bsd_/g, 'df_').replace(/\bsd\b/g, 'df')
      .replace(/\bSH\(/g, 'SE(').replace(/\{,\}/g, '.')
      .replace(/\\text\{ veya \}/g, '\\text{ or }');
  }

  let { src, display = false }: { src: string; display?: boolean } = $props();

  // Çok satırlı ifadeler (\\) ortalanmış bir ortamda gösterilir.
  const html = $derived.by(() => {
    const s0 = EN ? enAbbr(src) : src;
    const body = s0.includes('\\\\') ? `\\begin{gathered}${s0}\\end{gathered}` : s0;
    return katex.renderToString(body, { throwOnError: false, displayMode: display || src.includes('\\\\') });
  });
</script>

<span class="tex" class:block={display}>{@html html}</span>

<style>
  .tex.block {
    display: block;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 2px 0;
  }
</style>
