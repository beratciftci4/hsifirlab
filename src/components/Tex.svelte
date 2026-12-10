<script lang="ts">
  import katex from 'katex';

  let { src, display = false }: { src: string; display?: boolean } = $props();

  // Çok satırlı ifadeler (\\) ortalanmış bir ortamda gösterilir.
  const html = $derived.by(() => {
    const body = src.includes('\\\\') ? `\\begin{gathered}${src}\\end{gathered}` : src;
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
