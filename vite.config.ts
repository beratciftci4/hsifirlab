import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [svelte()],
  // Göreli yol: GitHub Pages'te repo adı ne olursa olsun çalışır
  base: './',
  test: { include: ['src/**/*.test.ts'] },
})
