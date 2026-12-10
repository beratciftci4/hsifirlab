// "Hangi test?" karar ağacı. Arayüz koduna dokunmadan buradan düzenlenir.
// Soru düğümü (q) şıklara, şıklar başka bir düğüme gider; sonuç düğümü (r) test önerir.

export interface Option {
  label: string;
  hint?: string;
  next: string;
}

export interface Question {
  kind: 'q';
  step: string;        // kısa adım etiketi (iz çubuğunda görünür)
  question: string;
  help?: string;
  options: Option[];
}

export interface Result {
  kind: 'r';
  test: string;            // önerilen test adı
  testId?: string;         // uygulamada hazırsa modül id'si
  mode?: 'one' | 'paired'; // hesaplayıcıyı bu tasarımla aç
  reason: string;
  parametric?: string;     // parametrik alternatif / karşılık
  alternatives?: string[]; // aynı durumda düşünülebilecek diğer testler
  note?: string;
}

export type Node = Question | Result;

const SCALE_HELP =
  'Nominal: yalnızca kategori (cinsiyet, evet/hayır). Sıralayıcı: sıralanabilir ama aralıklar eşit değil (memnuniyet 1–5, sıralama). Aralıklı/oranlı: ölçülen sayısal değer (puan, süre, ağırlık).';
const NORMAL_HELP =
  'Histogram/Q-Q grafiği ya da Shapiro-Wilk testiyle (p > 0,05) karar verilir; varyans eşitliği Levene testiyle kontrol edilir (ikisi de Testler sayfasında). n ≥ 30 ise merkezi limit teoremi sayesinde ortalamaya dayalı testler genellikle güvenlidir.';

export const START = 'start';

export const tree: Record<string, Node> = {
  start: {
    kind: 'q', step: 'Örneklem sayısı',
    question: 'Araştırma sorunda kaç örneklem (grup ya da ölçüm) var?',
    help: 'İki değişken arasındaki ilişkiyi (korelasyon, regresyon) inceliyorsan ya da bir parametrik testin varsayımlarını kontrol etmek istiyorsan son seçeneklerden birini seç.',
    options: [
      { label: 'Tek örneklem', hint: 'Bir grubu bir değere ya da dağılıma karşı test ediyorum', next: 'one-goal' },
      { label: 'İki örneklem', hint: 'İki grup ya da aynı birimlerde iki ölçüm', next: 'two-dep' },
      { label: 'k örneklem (3 veya daha fazla)', hint: 'Üç ve daha fazla grup ya da ölçüm', next: 'k-dep' },
      { label: 'İki değişken arası ilişki', hint: 'Korelasyon / regresyon / bağımlılık', next: 'assoc-scale' },
      { label: 'Varsayım kontrolü', hint: 'Normallik ya da varyans eşitliği', next: 'assume' },
    ],
  },

  // ---------------- VARSAYIMLAR ----------------
  assume: {
    kind: 'q', step: 'Varsayım', question: 'Hangi varsayımı kontrol etmek istiyorsun?',
    options: [
      { label: 'Normallik', hint: 'Veri (ya da farklar, artıklar) normal dağılıyor mu?', next: 'r-shapiro' },
      { label: 'Varyansların eşitliği', hint: 'İki ya da daha fazla bağımsız grup', next: 'r-levene' },
    ],
  },

  // ---------------- TEK ÖRNEKLEM ----------------
  'one-goal': {
    kind: 'q', step: 'Amaç',
    question: 'Tek örneklemde neyi test ediyorsun?',
    options: [
      { label: 'Merkez (medyan/ortalama) belirli bir değere eşit mi?', next: 'one-scale' },
      { label: 'İki kategorili bir değişkende oran belirli bir değere eşit mi?', hint: 'ör. başarı oranı %60 mı?', next: 'r-binom' },
      { label: 'Veri belirli bir dağılıma uyuyor mu?', hint: 'uyum iyiliği', next: 'one-fit' },
      { label: 'Gözlemlerin sırası rastgele mi?', hint: 'ör. +/− dizisi, zaman sırası', next: 'r-runs' },
    ],
  },
  'one-scale': {
    kind: 'q', step: 'Ölçek', question: 'Değişkenin ölçek düzeyi nedir?', help: SCALE_HELP,
    options: [
      { label: 'Sıralayıcı', next: 'r-sign-one' },
      { label: 'Aralıklı / oranlı', next: 'one-normal' },
    ],
  },
  'one-normal': {
    kind: 'q', step: 'Normallik', question: 'Veri normal dağılıyor mu?', help: NORMAL_HELP,
    options: [
      { label: 'Evet, normallik varsayılabilir', next: 'r-t-one' },
      { label: 'Hayır ama n ≥ 30', next: 'r-t-one-clt' },
      { label: 'Hayır; dağılım simetrik', hint: 'n küçük', next: 'r-wilcoxon-one' },
      { label: 'Hayır; dağılım çarpık ya da emin değilim', hint: 'n küçük', next: 'r-sign-one' },
    ],
  },
  'one-fit': {
    kind: 'q', step: 'Değişken türü', question: 'Uyumu test edilen değişken ne tür?',
    options: [
      { label: 'Kategorik ya da sınıflanmış (frekans tablosu)', next: 'r-chisq-gof' },
      { label: 'Sürekli; dağılım ve parametreleri tam belli', hint: 'ör. N(50, 10²)', next: 'r-ks-one' },
    ],
  },

  // ---------------- İKİ ÖRNEKLEM ----------------
  'two-dep': {
    kind: 'q', step: 'Bağımlılık', question: 'İki örneklem bağımlı mı, bağımsız mı?',
    help: 'Aynı birimler iki kez ölçüldüyse (önce/sonra) ya da birimler çiftler halinde eşleştirildiyse bağımlıdır. Farklı kişilerden oluşan iki grup bağımsızdır.',
    options: [
      { label: 'Bağımlı (eşleştirilmiş)', next: 'paired-scale' },
      { label: 'Bağımsız', next: 'ind2-scale' },
    ],
  },
  'paired-scale': {
    kind: 'q', step: 'Ölçek', question: 'Ölçümlerin ölçek düzeyi nedir?', help: SCALE_HELP,
    options: [
      { label: 'Nominal, iki kategorili', hint: 'ör. önce/sonra evet–hayır', next: 'r-mcnemar' },
      { label: 'Sıralayıcı', next: 'r-sign-paired' },
      { label: 'Aralıklı / oranlı', next: 'paired-normal' },
    ],
  },
  'paired-normal': {
    kind: 'q', step: 'Normallik', question: 'Farklar (d = X − Y) normal dağılıyor mu?', help: NORMAL_HELP,
    options: [
      { label: 'Evet, normallik varsayılabilir', next: 'r-t-paired' },
      { label: 'Hayır ama n ≥ 30', next: 'r-t-paired-clt' },
      { label: 'Hayır; farklar simetrik', next: 'r-wilcoxon-paired' },
      { label: 'Hayır; farklar çarpık ya da emin değilim', next: 'r-sign-paired' },
    ],
  },
  'ind2-scale': {
    kind: 'q', step: 'Ölçek', question: 'Bağımlı değişkenin ölçek düzeyi nedir?', help: SCALE_HELP,
    options: [
      { label: 'Nominal (kategorik)', hint: 'veri bir kontenjans tablosunda', next: 'ind2-expected' },
      { label: 'Sıralayıcı', next: 'ind2-goal' },
      { label: 'Aralıklı / oranlı', next: 'ind2-normal' },
    ],
  },
  'ind2-expected': {
    kind: 'q', step: 'n / beklenen frekans', question: 'Kontenjans tablosunda beklenen frekanslar ne durumda?',
    help: 'Beklenen frekans: E = (satır toplamı × sütun toplamı) / n.',
    options: [
      { label: 'Yeterli, iki kategori (başarı / başarısızlık) ve oranlar karşılaştırılıyor', hint: 'ör. iki grubun dönüşüm oranı; tek yönlü H₁ de kurulabilir', next: 'r-two-prop' },
      { label: 'Yeterli (genel tablo)', hint: 'hücrelerin en fazla %20\'si 5\'ten küçük ve hiçbiri 1\'den küçük değil', next: 'r-chisq-ind' },
      { label: '2×2 tablo ve bazı beklenen frekanslar < 5', hint: 'ya da n < 20', next: 'r-fisher' },
    ],
  },
  'ind2-goal': {
    kind: 'q', step: 'Karşılaştırma', question: 'İki grubun neyini karşılaştırıyorsun?',
    options: [
      { label: 'Konum: bir grup diğerinden büyük eğilimli mi?', next: 'r-mann-whitney' },
      { label: 'Yalnızca medyanlar', hint: 'aykırı değer çok, dağılım şekilleri farklı', next: 'r-median' },
      { label: 'Dağılımların tamamı (şekil, yayılım dahil)', next: 'r-ks-two' },
    ],
  },
  'ind2-normal': {
    kind: 'q', step: 'Normallik', question: 'İki grupta da normallik varsayılabiliyor mu?', help: NORMAL_HELP,
    options: [
      { label: 'Evet', next: 'r-t-ind' },
      { label: 'Hayır ama iki grupta da n ≥ 30', next: 'r-t-ind-clt' },
      { label: 'Hayır', hint: 'n küçük', next: 'r-mann-whitney' },
    ],
  },

  // ---------------- k ÖRNEKLEM ----------------
  'k-dep': {
    kind: 'q', step: 'Bağımlılık', question: 'k örneklem bağımlı mı, bağımsız mı?',
    help: 'Aynı birimler k farklı koşulda ölçüldüyse (tekrarlı ölçüm) ya da bloklar halinde eşleştirildiyse bağımlıdır.',
    options: [
      { label: 'Bağımsız (farklı gruplar)', next: 'kind-scale' },
      { label: 'Bağımlı (tekrarlı ölçüm / bloklar)', next: 'krel-scale' },
    ],
  },
  'kind-scale': {
    kind: 'q', step: 'Ölçek', question: 'Bağımlı değişkenin ölçek düzeyi nedir?', help: SCALE_HELP,
    options: [
      { label: 'Nominal (kategorik)', next: 'r-chisq-rc' },
      { label: 'Sıralayıcı', next: 'r-kruskal' },
      { label: 'Aralıklı / oranlı', next: 'kind-normal' },
    ],
  },
  'kind-normal': {
    kind: 'q', step: 'Normallik', question: 'Gruplarda normallik ve varyans homojenliği varsayılabiliyor mu?', help: NORMAL_HELP,
    options: [
      { label: 'Evet, tek faktör (gruplar tek bir değişkene göre oluşmuş)', next: 'r-anova' },
      { label: 'Evet, iki faktör (ör. gübre × tohum çeşidi)', hint: 'iki faktörün ana etkileri ve etkileşimi', next: 'r-anova-two' },
      { label: 'Hayır', next: 'r-kruskal' },
    ],
  },
  'krel-scale': {
    kind: 'q', step: 'Ölçek', question: 'Ölçümlerin ölçek düzeyi nedir?', help: SCALE_HELP,
    options: [
      { label: 'Nominal, iki kategorili', hint: 'başarılı/başarısız, evet/hayır', next: 'r-cochran' },
      { label: 'Sıralayıcı', next: 'r-friedman' },
      { label: 'Aralıklı / oranlı', next: 'krel-normal' },
    ],
  },
  'krel-normal': {
    kind: 'q', step: 'Normallik', question: 'Normallik (ve küresellik) varsayılabiliyor mu?', help: NORMAL_HELP,
    options: [
      { label: 'Evet', next: 'r-rm-anova' },
      { label: 'Hayır', next: 'r-friedman' },
    ],
  },

  // ---------------- İLİŞKİ ----------------
  'assoc-scale': {
    kind: 'q', step: 'Ölçek', question: 'İki değişkenin ölçek düzeyi nedir?', help: SCALE_HELP,
    options: [
      { label: 'İkisi de nominal', next: 'r-contingency' },
      { label: 'En az biri sıralayıcı', next: 'assoc-ordinal' },
      { label: 'İkisi de aralıklı / oranlı', next: 'assoc-normal' },
    ],
  },
  'assoc-ordinal': {
    kind: 'q', step: 'n / eşit değer', question: 'Örneklem büyüklüğü ve eşit değer (bağ) durumu nasıl?',
    options: [
      { label: 'n ≥ 10 ve az sayıda eşit değer', next: 'r-spearman' },
      { label: 'n küçük ya da çok sayıda eşit değer', next: 'r-kendall' },
    ],
  },
  'assoc-normal': {
    kind: 'q', step: 'Normallik', question: 'İki değişkenli normallik ve doğrusal ilişki varsayılabiliyor mu?',
    help: 'Serpme diyagramına bak: ilişki doğrusal mı, belirgin aykırı değer var mı?',
    options: [
      { label: 'Evet', next: 'assoc-goal' },
      { label: 'Hayır', hint: 'aykırı değer var, normal değil ya da ilişki monoton ama doğrusal değil', next: 'r-spearman' },
    ],
  },
  'assoc-goal': {
    kind: 'q', step: 'Amaç', question: 'Amacın ne?',
    options: [
      { label: 'İlişkinin gücünü ve yönünü ölçmek', hint: 'İki değişken simetrik', next: 'r-pearson' },
      { label: 'Bir değişkeni diğeriyle açıklamak / tahmin etmek', hint: 'Y bağımlı, X bağımsız', next: 'r-regression' },
    ],
  },

  // ================= SONUÇLAR =================
  'r-binom': {
    kind: 'r', test: 'Binom testi', testId: 'binomial',
    reason: 'Tek örneklem, iki kategorili (başarı/başarısızlık) nominal değişken ve bir oran değeri (p₀) sınanıyor. Başarı sayısı H₀ altında Binom(n, p₀) dağılır.',
    parametric: 'Büyük n\'de tek örneklem oran z testi (normal yaklaşım)',
    note: 'n küçükse binom tablosu, n·p₀ ve n·(1 − p₀) en az 5 ise z yaklaşımı kullanılır.',
  },
  'r-runs': {
    kind: 'r', test: 'Diziler (runs) testi', testId: 'runs',
    reason: 'Gözlemlerin sırasının rastgele olup olmadığı sınanıyor. Ardışık aynı işaretli grupların (dizilerin) sayısı çok az ya da çok fazlaysa rastgelelik reddedilir.',
    note: 'Sayısal veride önce medyana göre +/− dönüşümü yapılır.',
  },
  'r-sign-one': {
    kind: 'r', test: 'İşaret testi (tek örneklem)', testId: 'sign', mode: 'one',
    reason: 'Tek örneklemde medyan bir değere karşı sınanıyor ve veri sıralayıcı ya da dağılım çarpık/belirsiz. İşaret testi yalnızca M₀\'ın üstünde/altında olma bilgisini kullanır; normallik ve simetri gerektirmez.',
    parametric: 'Tek örneklem t testi',
    alternatives: ['Wilcoxon işaret sıralaması testi (dağılım simetrikse daha güçlü)'],
  },
  'r-wilcoxon-one': {
    kind: 'r', test: 'Wilcoxon işaret sıralaması testi (tek örneklem)', testId: 'wilcoxon-signed-rank', mode: 'one',
    reason: 'Aralıklı/oranlı veri var, normallik varsayılamıyor ama dağılım simetrik. Wilcoxon testi farkların hem yönünü hem büyüklüğünü kullandığı için işaret testinden güçlüdür.',
    parametric: 'Tek örneklem t testi',
    alternatives: ['İşaret testi (simetri şüpheliyse)'],
  },
  'r-t-one': {
    kind: 'r', test: 'Tek örneklem t testi (parametrik)', testId: 't-one', mode: 'one',
    reason: 'Aralıklı/oranlı veri ve normallik varsayılabiliyor; ortalama belirli bir değere karşı sınanır. Varsayımlar sağlandığında en güçlü test budur.',
    parametric: '—',
    alternatives: ['Wilcoxon işaret sıralaması testi (parametrik olmayan karşılığı)'],
    note: 'σ biliniyorsa hesaplayıcıda yöntem olarak z testini seçin.',
  },
  'r-t-one-clt': {
    kind: 'r', test: 'Tek örneklem t testi (parametrik)', testId: 't-one', mode: 'one',
    reason: 'Veri normal değil ama n ≥ 30 olduğundan merkezi limit teoremi gereği örneklem ortalaması yaklaşık normal dağılır; t testi genellikle güvenlidir.',
    alternatives: ['Wilcoxon işaret sıralaması testi (aykırı değer çoksa ya da medyanla ilgileniyorsan)', 'İşaret testi'],
  },
  'r-chisq-gof': {
    kind: 'r', test: 'Ki-kare uyum iyiliği testi', testId: 'chi-square-gof',
    reason: 'Kategorik (ya da sınıflandırılmış) verinin gözlenen frekansları, varsayılan dağılımdan beklenen frekanslarla karşılaştırılıyor.',
    note: 'Beklenen frekanslar 5\'ten küçükse sınıflar birleştirilir. Tahmin edilen her parametre serbestlik derecesini 1 azaltır.',
  },
  'r-ks-one': {
    kind: 'r', test: 'Kolmogorov-Smirnov tek örneklem testi', testId: 'ks-one',
    reason: 'Sürekli verinin birikimli dağılımı, parametreleri tamamen belirlenmiş teorik bir dağılımla karşılaştırılıyor. Sınıflama gerektirmediği için küçük örneklemde ki-kareden üstündür.',
    note: 'Parametreler veriden tahmin ediliyorsa Lilliefors düzeltmesi gerekir.',
  },
  'r-mcnemar': {
    kind: 'r', test: 'McNemar testi', testId: 'mcnemar',
    reason: 'Aynı birimlerde iki kategorili bir değişken iki kez ölçülüyor (önce/sonra). Test yalnızca değişen hücrelere (b ve c) bakar.',
    note: 'b + c küçükse binom (kesin) hali kullanılır.',
  },
  'r-sign-paired': {
    kind: 'r', test: 'İşaret testi (bağımlı örneklem)', testId: 'sign', mode: 'paired',
    reason: 'Eşleştirilmiş ölçümler sıralayıcı ya da farkların dağılımı çarpık/belirsiz. Yalnızca hangi ölçümün büyük olduğuna (+/−) bakılır.',
    parametric: 'Eşleştirilmiş (bağımlı) t testi',
    alternatives: ['Wilcoxon işaret sıralaması testi (farklar simetrikse daha güçlü)'],
  },
  'r-wilcoxon-paired': {
    kind: 'r', test: 'Wilcoxon işaret sıralaması testi (bağımlı örneklem)', testId: 'wilcoxon-signed-rank', mode: 'paired',
    reason: 'Eşleştirilmiş aralıklı/oranlı ölçümler var, farklar normal değil ama simetrik. Farkların büyüklüğü de kullanıldığı için işaret testinden güçlüdür.',
    parametric: 'Eşleştirilmiş (bağımlı) t testi',
    alternatives: ['İşaret testi (simetri şüpheliyse)'],
  },
  'r-t-paired': {
    kind: 'r', test: 'Eşleştirilmiş (bağımlı) t testi (parametrik)', testId: 't-one', mode: 'paired',
    reason: 'Farklar normal dağılıyor; farkların ortalamasının sıfır olduğu sınanır.',
    alternatives: ['Wilcoxon işaret sıralaması testi (parametrik olmayan karşılığı)'],
  },
  'r-t-paired-clt': {
    kind: 'r', test: 'Eşleştirilmiş (bağımlı) t testi (parametrik)', testId: 't-one', mode: 'paired',
    reason: 'Farklar normal değil ama n ≥ 30 olduğundan merkezi limit teoremi gereği t testi genellikle güvenlidir.',
    alternatives: ['Wilcoxon işaret sıralaması testi (aykırı değer çoksa)', 'İşaret testi'],
  },
  'r-chisq-ind': {
    kind: 'r', test: 'Ki-kare bağımsızlık / homojenlik testi', testId: 'chi-square-independence',
    reason: 'İki bağımsız grubun kategorik dağılımları kontenjans tablosunda karşılaştırılıyor ve beklenen frekanslar yeterli.',
    note: '2×2 tablolarda Yates süreklilik düzeltmesi uygulanır. Sabit grup büyüklüklerinde test homojenlik, tek örneklemde iki değişken için bağımsızlık testi adını alır.',
    alternatives: ['Fisher kesin testi (beklenen frekanslar küçükse)'],
  },
  'r-fisher': {
    kind: 'r', test: 'Fisher kesin testi', testId: 'fisher',
    reason: '2×2 tabloda beklenen frekanslar küçük olduğundan ki-kare yaklaşımı güvenilir değil. Fisher testi hipergeometrik dağılımla kesin p-değeri verir.',
    alternatives: ['Ki-kare testi (Yates düzeltmeli), n büyükse'],
  },
  'r-mann-whitney': {
    kind: 'r', test: 'Mann-Whitney U testi', testId: 'mann-whitney',
    reason: 'İki bağımsız grup, sıralayıcı ya da normal olmayan sayısal veri. Tüm gözlemler birlikte sıralanır ve grupların sıra toplamları karşılaştırılır.',
    parametric: 'Bağımsız iki örneklem t testi',
    alternatives: ['Medyan testi', 'İki örneklem Kolmogorov-Smirnov testi'],
  },
  'r-median': {
    kind: 'r', test: 'Medyan testi', testId: 'median',
    reason: 'Yalnızca iki grubun medyanlarının eşitliği sınanıyor. Birleşik medyanın üstünde/altında kalan gözlem sayıları 2×2 tabloda karşılaştırılır; aykırı değerlerden etkilenmez.',
    alternatives: ['Mann-Whitney U testi (genellikle daha güçlü)'],
  },
  'r-ks-two': {
    kind: 'r', test: 'İki örneklem Kolmogorov-Smirnov testi', testId: 'ks-two',
    reason: 'İki bağımsız grubun dağılımlarının tamamı (konum, yayılım, şekil) karşılaştırılıyor. İki birikimli dağılım arasındaki en büyük fark kullanılır.',
    alternatives: ['Mann-Whitney U testi (yalnızca konum farkıyla ilgileniyorsan)'],
  },
  'r-t-ind': {
    kind: 'r', test: 'Bağımsız iki örneklem t testi (parametrik)', testId: 't-independent',
    reason: 'İki grupta da normallik varsayılabiliyor; ortalamalar karşılaştırılır. Varyanslar eşit değilse Welch t testi kullanılır (önce F testi ya da Levene).',
    alternatives: ['Mann-Whitney U testi (parametrik olmayan karşılığı)'],
  },
  'r-t-ind-clt': {
    kind: 'r', test: 'Bağımsız iki örneklem t testi (parametrik)', testId: 't-independent',
    reason: 'Normallik yok ama iki grupta da n ≥ 30; merkezi limit teoremi gereği t testi (tercihen Welch) genellikle güvenlidir.',
    alternatives: ['Mann-Whitney U testi (aykırı değer çoksa)'],
  },
  'r-chisq-rc': {
    kind: 'r', test: 'Ki-kare bağımsızlık / homojenlik testi (r × c)', testId: 'chi-square-independence',
    reason: 'k bağımsız grubun kategorik dağılımları r × c kontenjans tablosunda karşılaştırılıyor.',
    note: 'Beklenen frekansların en fazla %20\'si 5\'ten küçük olmalı; değilse kategoriler birleştirilir.',
  },
  'r-kruskal': {
    kind: 'r', test: 'Kruskal-Wallis H testi', testId: 'kruskal-wallis',
    reason: 'k bağımsız grup, sıralayıcı ya da normal olmayan sayısal veri. Tüm gözlemler birlikte sıralanır ve grupların sıra ortalamaları karşılaştırılır.',
    parametric: 'Tek yönlü varyans analizi (ANOVA)',
    alternatives: ['k örneklem medyan testi'],
    note: 'H₀ reddedilirse hangi grupların farklı olduğu için Dunn çoklu karşılaştırması yapılır.',
  },
  'r-anova': {
    kind: 'r', test: 'Tek yönlü ANOVA (parametrik)', testId: 'anova',
    reason: 'k bağımsız grupta normallik ve varyans homojenliği varsayılabiliyor; ortalamalar F testiyle karşılaştırılır.',
    alternatives: ['Kruskal-Wallis H testi (parametrik olmayan karşılığı)'],
  },
  'r-cochran': {
    kind: 'r', test: 'Cochran Q testi', testId: 'cochran-q',
    reason: 'Aynı birimler k koşulda iki kategorili (0/1) bir değişkenle ölçülüyor. McNemar testinin k örnekleme genellemesidir.',
  },
  'r-friedman': {
    kind: 'r', test: 'Friedman testi', testId: 'friedman',
    reason: 'Aynı birimler (bloklar) k koşulda ölçülüyor ve veri sıralayıcı ya da normal değil. Her blok kendi içinde sıralanır, koşulların sıra toplamları karşılaştırılır.',
    parametric: 'Tekrarlı ölçümler ANOVA',
    note: 'H₀ reddedilirse Nemenyi ya da Conover çoklu karşılaştırması yapılır.',
  },
  'r-rm-anova': {
    kind: 'r', test: 'Tekrarlı ölçümler ANOVA (parametrik)',
    reason: 'Aynı birimler k koşulda ölçülüyor ve normallik varsayılabiliyor.',
    alternatives: ['Friedman testi (parametrik olmayan karşılığı)'],
    note: 'Bu test H₀ Lab kapsamı dışında; Friedman testi önerilir.',
  },
  'r-contingency': {
    kind: 'r', test: 'Ki-kare bağımsızlık testi + kontenjans katsayısı C', testId: 'chi-square-independence',
    reason: 'İki nominal değişken arasındaki ilişki, kontenjans tablosunda ki-kare ile sınanır; ilişkinin gücü C = √(χ² / (χ² + n)) ile ölçülür.',
    note: 'C\'nin üst sınırı tablo boyutuna bağlıdır; Cramér V ile de raporlanabilir.',
  },
  'r-spearman': {
    kind: 'r', test: 'Spearman sıra korelasyonu (rₛ)', testId: 'spearman',
    reason: 'Değişkenlerden en az biri sıralayıcı ya da ilişki monoton ama normal/doğrusal değil. İki değişken ayrı ayrı sıralanır ve sıralar arasındaki uyum ölçülür.',
    parametric: 'Pearson korelasyonu',
    alternatives: ['Kendall tau (n küçük ya da çok eşit değer varsa)'],
  },
  'r-kendall': {
    kind: 'r', test: 'Kendall tau (τ)', testId: 'kendall',
    reason: 'Sıralayıcı veri, küçük örneklem ya da çok sayıda eşit değer var. Kendall tau uyumlu ve uyumsuz çiftleri sayar; küçük örneklemde dağılımı daha iyi bilinir.',
    parametric: 'Pearson korelasyonu',
    alternatives: ['Spearman sıra korelasyonu'],
  },
  'r-pearson': {
    kind: 'r', test: 'Pearson korelasyonu (parametrik)', testId: 'pearson',
    reason: 'İki sayısal değişken, iki değişkenli normallik ve doğrusal ilişki var.',
    alternatives: ['Spearman sıra korelasyonu (parametrik olmayan karşılığı)'],
  },
  'r-regression': {
    kind: 'r', test: 'Basit doğrusal regresyon', testId: 'regression',
    reason: 'Sayısal bir Y değişkeni, sayısal bir X değişkeniyle doğrusal bir denklemle açıklanıyor. Eğim t testiyle sınanır; R² açıklanan değişkenlik oranıdır.',
    note: 'Normallik ve eşit varyans varsayımları Y için değil, artıklar için kontrol edilir.',
  },
  'r-anova-two': {
    kind: 'r', test: 'İki yönlü ANOVA', testId: 'anova-two',
    reason: 'Sayısal bir değişken iki faktörün birleşimleriyle oluşan gruplarda karşılaştırılıyor. Her faktörün ana etkisi ve, hücrelerde tekrarlı gözlem varsa, etkileşim ayrı F testleriyle sınanır.',
    note: 'Önce etkileşime bakılır; etkileşim anlamlıysa ana etkiler tek başına yorumlanmaz.',
  },
  'r-two-prop': {
    kind: 'r', test: 'İki oran z testi', testId: 'two-proportions',
    reason: 'İki bağımsız grupta iki kategorili bir değişkenin oranları karşılaştırılıyor ve beklenen sayılar normal yaklaşım için yeterli. Çift yönlü test 2 × 2 ki-kare testiyle aynı sonucu verir (χ² = z²); tek yönlü hipotez yalnızca z ile kurulabilir.',
    alternatives: ['Ki-kare bağımsızlık testi (2 × 2, çift yönlü)', 'Fisher kesin testi (beklenen sayılar küçükse)'],
  },
  'r-shapiro': {
    kind: 'r', test: 'Shapiro-Wilk normallik testi', testId: 'shapiro-wilk',
    reason: 'Parametreleri veriden tahmin edilen bir normal dağılıma uyum sınanıyor. Küçük ve orta örneklemlerde en güçlü normallik testlerinden biridir.',
    note: 'Bağımsız gruplarda her grup ayrı, eşleştirilmiş veride farklar sınanır. p > α ise normallik varsayılır.',
  },
  'r-levene': {
    kind: 'r', test: 'Levene testi (medyan merkezli)', testId: 'levene',
    reason: 'Bağımsız grupların varyanslarının eşitliği sınanıyor. Medyan merkezli Levene testi normallikten sapmaya dayanıklıdır.',
    alternatives: ['İki varyans F testi (iki grup ve normallik varsa)'],
  },
};
