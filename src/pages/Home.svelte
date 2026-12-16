<script lang="ts">
  import { L } from '../i18n';
</script>

<section class="hero">
  <h1>H<sub>0</sub> Lab</h1>
  <p class="lead">{L("Doğru testi seç, testi öğren, kendi verinle sınav formatında adım adım çöz.", "Choose the right test, learn it, and solve it step by step with your own data in exam format.")}</p>
</section>

<div class="grid">
  <a class="card mod" href="#/sihirbaz">
    <h2>{L("Hangi test?", "Which test?")}</h2>
    <p>{L("Birkaç soruyu yanıtla, uygun testi ve nedenini gör.", "Answer a few questions and see the right test and why.")}</p>
  </a>
  <a class="card mod" href="#/kutuphane">
    <h2>{L("Testler", "Tests")}</h2>
    <p>{L("Her test için hesaplayıcı ve bilgi kartı: varsayımlar, formüller, hipotezler, sık yapılan hatalar.", "A calculator and an info card for every test: assumptions, formulas, hypotheses, common mistakes.")}</p>
  </a>
  <a class="card mod" href="#/alistirma">
    <h2>{L("Alıştırma", "Practice")}</h2>
    <p>{L("Rastgele sorularla testi seçmeyi, istatistiği hesaplamayı ve karar vermeyi çalış.", "Practise choosing the test, computing the statistic and making the decision with random questions.")}</p>
  </a>
</div>

<section class="how card">
  <h2>{L("Çözüm formatı", "Solution format")}</h2>
  <ol>
    <li>{L("Hipotezler", "Hypotheses")}</li>
    <li>{L("Test ve seçilme gerekçesi", "Test and justification")}</li>
    <li>{L("Anlamlılık düzeyi ve n", "Significance level and n")}</li>
    <li>{L("Örnekleme dağılımı", "Sampling distribution")}</li>
    <li>{L("Ret bölgesi ve kritik değer", "Rejection region and critical value")}</li>
    <li>{L("İşlemler, karar ve yorum", "Calculations, decision and interpretation")}</li>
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
