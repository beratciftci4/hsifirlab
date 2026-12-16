# H₀ Lab

**Hangi istatistiksel testi kullanacağını bul, testi öğren, kendi verinle sınav formatında adım adım çöz.**

İstatistik bölümü öğrencileri ve istatistik dersi alan diğer bölüm öğrencileri için Türkçe, tamamen tarayıcıda çalışan bir öğrenme aracı. Fikir, ESTÜ İST311 *Parametrik Olmayan İstatistiksel Teknikler* dersinden çıktı.

🔗 **Canlı:** https://beratciftci4.github.io/hsifirlab/

## Modüller

| Modül | Durum |
|---|---|
| 🧭 **Hangi test?** sihirbazı: soru-cevapla test önerisi, gerekçesi ve parametrik alternatifi | ✅ |
| 📚 **Test kütüphanesi**: varsayımlar, formüller, H₀/H₁ kalıpları, sık yapılan hatalar | ✅ |
| 🧮 **Hesaplayıcı**: 6 aşamalı çözüm, p-değeri, kritik değer, ret bölgesi grafiği, R kodu, yazdır / PDF | ✅ |
| ✏️ **Alıştırma**: 17 soru türü; karışık modda önce testi seç, sonra istatistiği hesapla ve karar ver; anında geri bildirim ve adım adım çözüm | ✅ |
| 📋 **Kritik değer tabloları**: Φ(z), t, χ², F, Tukey q, binom, Wilcoxon T, Mann-Whitney U, Spearman, Kendall, KS, diziler; yazdırılabilir | ✅ |
| 🌐 **Türkçe / English**: üst menüdeki TR/EN düğmesiyle tüm arayüz, bilgi kartları ve çözümler İngilizceye geçer (varsayılan Türkçe; `?lang=en` bağlantısı da çalışır) | ✅ |

### 6 aşamalı çözüm formatı
1. Hipotezler (sözel + sembolik)
2. İstatistiksel test ve seçilme gerekçesi
3. Anlamlılık düzeyi ve n
4. Örnekleme dağılımı
5. Ret bölgesi ve kritik değer
6. İşlem adımları (ara hesaplar görünür), karar ve bağlama dönük yorum

## Testler

| Tasarım | Testler |
|---|---|
| Tek örneklem | Binom, ki-kare uyum, Kolmogorov-Smirnov, diziler (runs), işaret, Wilcoxon işaret sıralaması |
| Bağımlı iki örneklem | İşaret, Wilcoxon işaret sıralaması, McNemar |
| Bağımsız iki örneklem | Mann-Whitney U, medyan, iki örneklem KS, ki-kare (2 × 2, Yates), Fisher kesin, iki oran z testi |
| k bağımsız örneklem | Kruskal-Wallis + Dunn, medyan, ki-kare r × c |
| k bağımlı örneklem | Friedman + Nemenyi, Cochran Q + ikili McNemar |
| İlişki | Spearman, Kendall τ, kontenjans C / Cramér V |
| Parametrik | Tek örneklem / eşleştirilmiş t ve z, bağımsız t (Student, Welch), F (iki varyans), tek ve iki yönlü ANOVA (+ Tukey HSD, etkileşim grafiği), Pearson, basit doğrusal regresyon |
| Varsayımlar | Shapiro-Wilk (normallik), Levene (varyans eşitliği); t, ANOVA ve Pearson çözümlerinde otomatik kontrol |

## Veri girişi

Elle yazma, Excel/Sheets'ten yapıştırma ve **dosyadan yükleme: .xlsx, .ods, .csv, .tsv** (çok sayfalı dosyalarda sayfa seçimi; CSV'de ayraç ve ondalık virgül otomatik tanınır; uzun formattaki değer + grup sütunu gruplara, iki kategorik sütun çapraz tabloya çevrilir).

## Doğruluk

- Kritik değerler sabit tablolardan değil, **kesin dağılımdan** hesaplanır. Kural, ders kitabı tablolarıyla (Siegel & Castellan, Conover) aynıdır: **P(T ≤ T_tablo) ≤ α** koşulunu sağlayan en büyük değer.
- Küçük örneklemde kesin dağılımlar: işaret, Wilcoxon, Mann-Whitney, Fisher, Spearman, Kendall, KS, diziler, **Kruskal-Wallis** (k = 3, nⱼ ≤ 5) ve **Friedman** (k = 3, b ≤ 9; k = 4, b ≤ 4).
- Her test, R (`wilcox.test` vb.) ve SciPy ile üretilmiş referans değerlere karşı otomatik test edilir (`fixtures/`). Testler geçmezse site yayınlanmaz.
- R ile kendin doğrulamak için: `Rscript scripts/generate-fixtures.R`
- Son doğrulama (R 4.3.3, Aralık 2026): 132 karşılaştırmanın tamamı R ile 10⁻⁶ hassasiyetle aynı.

## Diğer

- Testler sayfasında arama (Türkçe karakterlere duyarsız)
- Çevrimdışı çalışma: site bir kez açıldıktan sonra internet olmadan da kullanılabilir; telefona uygulama olarak eklenebilir
- Yazdır / PDF: yalnızca soru ve 6 aşamalı çözüm

## Teknoloji

Svelte 5 · Vite · TypeScript · jStat · KaTeX · Vitest · GitHub Pages. Sunucu yok, ücretli servis yok.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # referans testleri
npm run build
```

## Klasör yapısı

```
src/
├─ core/            # framework'ten bağımsız hesap motoru (dağılımlar, sıralama, biçimlendirme)
├─ tests/<test-id>/ # her test ayrı modül: meta.ts, compute.ts, index.ts, compute.test.ts
├─ tests/_shared/    # aynı formu kullanan testlerin ortak parçaları
├─ tests/registry.ts
├─ wizard/tree.ts   # "Hangi test?" karar ağacı
├─ components/      # SolutionView, DistChart, Tex, hesaplayıcı formları
└─ pages/
fixtures/           # R/SciPy referans sonuçları
scripts/            # R doğrulama scripti
```

**Yeni test eklemek:** `src/tests/<id>/` klasörünü oluştur, `registry.ts`'e bir satır ekle.
