<section class="hero">
  <h1>H<sub>0</sub> Lab</h1>
  <p class="lead">Doğru testi seç, testi öğren, kendi verinle sınav formatında adım adım çöz.</p>
</section>

<div class="grid">
  <a class="card mod" href="#/sihirbaz">
    <h2>Hangi test?</h2>
    <p>Birkaç soruyu yanıtla, uygun testi ve nedenini gör.</p>
  </a>
  <a class="card mod" href="#/kutuphane">
    <h2>Testler</h2>
    <p>Her test için hesaplayıcı ve bilgi kartı: varsayımlar, formüller, hipotezler, sık yapılan hatalar.</p>
  </a>
  <a class="card mod" href="#/alistirma">
    <h2>Alıştırma</h2>
    <p>Rastgele sorularla testi seçmeyi, istatistiği hesaplamayı ve karar vermeyi çalış.</p>
  </a>
</div>

<section class="how card">
  <h2>Çözüm formatı</h2>
  <ol>
    <li>Hipotezler</li>
    <li>Test ve seçilme gerekçesi</li>
    <li>Anlamlılık düzeyi ve n</li>
    <li>Örnekleme dağılımı</li>
    <li>Ret bölgesi ve kritik değer</li>
    <li>İşlemler, karar ve yorum</li>
  </ol>
</section>

<style>
  .hero { text-align: center; padding: 28px 0 18px; }
  h1 { font-family: Georgia, 'Times New Roman', serif; font-size: 3rem; margin: 0; color: #1e1b4b; }
  h1 sub { font-size: 0.55em; color: #6366f1; }
  .lead { font-size: 1.1rem; color: var(--muted); max-width: 520px; margin: 8px auto 0; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 16px; }
  @media (max-width: 760px) { .grid { grid-template-columns: 1fr; } }
  .mod { text-decoration: none; color: inherit; border-top: 4px solid #4f46e5; transition: transform .15s, box-shadow .15s; }
  .mod:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(30, 27, 75, .08); }
  .mod h2 { font-size: 1.2rem; margin: 0 0 6px; }
  .mod p { margin: 0; color: var(--muted); }
  .how { margin-top: 14px; }
  .how h2 { font-size: 1rem; margin: 0 0 6px; }
  .how ol { margin: 0; padding-left: 20px; display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 2px 18px; color: #334155; }
</style>
