<script lang="ts">
  import { registry } from '../tests/registry';
</script>

<section class="hero">
  <h1>H<sub>0</sub> Lab</h1>
  <p class="lead">Hangi testi kullanacağını bul, testi öğren, kendi verinle sınav formatında adım adım çöz.</p>
  <div class="cta">
    <a class="btn primary" href="#/sihirbaz">Hangi test?</a>
    <a class="btn" href="#/kutuphane">Test kütüphanesi</a>
  </div>
</section>

<div class="grid">
  <a class="card mod" href="#/sihirbaz">
    <span class="ico">🧭</span>
    <h2>Hangi test? sihirbazı</h2>
    <p>Örneklem sayısı, bağımlılık, ölçek ve n'e göre birkaç soruyla doğru testi önerir, nedenini açıklar.</p>
  </a>
  <a class="card mod" href="#/kutuphane">
    <span class="ico">📚</span>
    <h2>Test kütüphanesi</h2>
    <p>Varsayımlar, formüller, H₀/H₁ kalıpları, küçük/büyük örneklem sınırları ve sık yapılan hatalar.</p>
  </a>
  <a class="card mod" href="#/test/{registry[0].meta.id}">
    <span class="ico">🧮</span>
    <h2>Hesaplayıcı</h2>
    <p>Verini gir; hipotezlerden yoruma kadar 6 aşamalı çözüm, p-değeri, kritik değer, grafik ve R kodu.</p>
  </a>
</div>

<p class="muted note">Şu an hazır olan testler: {registry.map((t) => t.meta.shortName).join(', ')}. Diğerleri sırayla ekleniyor.</p>

<style>
  .hero { text-align: center; padding: 28px 0 20px; }
  h1 { font-family: Georgia, 'Times New Roman', serif; font-size: 3rem; margin: 0; color: #1e1b4b; }
  h1 sub { font-size: 0.55em; color: #6366f1; }
  .lead { font-size: 1.1rem; color: var(--muted); max-width: 560px; margin: 8px auto 18px; }
  .cta { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 16px; }
  @media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
  .mod { text-decoration: none; color: inherit; transition: transform .15s, box-shadow .15s; }
  .mod:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(30, 27, 75, .08); }
  .ico { font-size: 1.6rem; }
  .mod h2 { font-size: 1.1rem; margin: 6px 0; }
  .mod p { margin: 0; color: var(--muted); font-size: 0.93rem; }
  .note { text-align: center; margin-top: 20px; font-size: 0.9rem; }
</style>
