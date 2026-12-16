import { mount } from 'svelte'
import 'katex/dist/katex.min.css'
import './app.css'
import App from './App.svelte'
import { LANG, EN } from './i18n'

document.documentElement.lang = LANG
if (EN) document.title = 'H₀ Lab · Statistical Tests'

const app = mount(App, {
  target: document.getElementById('app')!,
})

// Çevrimdışı çalışma (yalnızca yayındaki sitede; önizleme çerçevelerinde atlanır)
try {
  if ('serviceWorker' in navigator && window.self === window.top && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
  }
} catch { /* önemsiz */ }

export default app
