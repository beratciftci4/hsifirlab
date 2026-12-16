import { L } from '../i18n';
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
  L('Nominal: yalnızca kategori (cinsiyet, evet/hayır). Sıralayıcı: sıralanabilir ama aralıklar eşit değil (memnuniyet 1–5, sıralama). Aralıklı/oranlı: ölçülen sayısal değer (puan, süre, ağırlık).', 'Nominal: categories only (gender, yes/no). Ordinal: can be ordered but the intervals are not equal (satisfaction 1–5, rankings). Interval/ratio: a measured numeric value (score, time, weight).');
const NORMAL_HELP =
  L('Histogram/Q-Q grafiği ya da Shapiro-Wilk testiyle (p > 0,05) karar verilir; varyans eşitliği Levene testiyle kontrol edilir (ikisi de Testler sayfasında). n ≥ 30 ise merkezi limit teoremi sayesinde ortalamaya dayalı testler genellikle güvenlidir.', 'Decide with a histogram/Q-Q plot or the Shapiro-Wilk test (p > 0.05); check equality of variances with the Levene test (both are on the Tests page). With n ≥ 30, tests based on the mean are usually safe thanks to the central limit theorem.');

export const START = 'start';

export const tree: Record<string, Node> = {
  start: {
    kind: 'q', step: L('Örneklem sayısı', 'Number of samples'),
    question: L('Araştırma sorunda kaç örneklem (grup ya da ölçüm) var?', 'How many samples (groups or measurements) are in your research question?'),
    help: L('İki değişken arasındaki ilişkiyi (korelasyon, regresyon) inceliyorsan ya da bir parametrik testin varsayımlarını kontrol etmek istiyorsan son seçeneklerden birini seç.', 'If you are studying the relationship between two variables (correlation, regression) or want to check the assumptions of a parametric test, choose one of the last options.'),
    options: [
      { label: L('Tek örneklem', 'One sample'), hint: L('Bir grubu bir değere ya da dağılıma karşı test ediyorum', 'I am testing one group against a value or a distribution'), next: 'one-goal' },
      { label: L('İki örneklem', 'Two samples'), hint: L('İki grup ya da aynı birimlerde iki ölçüm', 'Two groups or two measurements on the same units'), next: 'two-dep' },
      { label: L('k örneklem (3 veya daha fazla)', 'k samples (3 or more)'), hint: L('Üç ve daha fazla grup ya da ölçüm', 'Three or more groups or measurements'), next: 'k-dep' },
      { label: L('İki değişken arası ilişki', 'Relationship between two variables'), hint: L('Korelasyon / regresyon / bağımlılık', 'Correlation / regression / association'), next: 'assoc-scale' },
      { label: L('Varsayım kontrolü', 'Assumption check'), hint: L('Normallik ya da varyans eşitliği', 'Normality or equal variances'), next: 'assume' },
    ],
  },

  // ---------------- VARSAYIMLAR ----------------
  assume: {
    kind: 'q', step: L('Varsayım', 'Assumption'), question: L('Hangi varsayımı kontrol etmek istiyorsun?', 'Which assumption do you want to check?'),
    options: [
      { label: L('Normallik', 'Normality'), hint: L('Veri (ya da farklar, artıklar) normal dağılıyor mu?', 'Are the data (or differences, residuals) normally distributed?'), next: 'r-shapiro' },
      { label: L('Varyansların eşitliği', 'Equal variances'), hint: L('İki ya da daha fazla bağımsız grup', 'Two or more independent groups'), next: 'r-levene' },
    ],
  },

  // ---------------- TEK ÖRNEKLEM ----------------
  'one-goal': {
    kind: 'q', step: L('Amaç', 'Goal'),
    question: L('Tek örneklemde neyi test ediyorsun?', 'What are you testing in one sample?'),
    options: [
      { label: L('Merkez (medyan/ortalama) belirli bir değere eşit mi?', 'Is the centre (median/mean) equal to a given value?'), next: 'one-scale' },
      { label: L('İki kategorili bir değişkende oran belirli bir değere eşit mi?', 'Is the proportion of a two-category variable equal to a given value?'), hint: L('ör. başarı oranı %60 mı?', 'e.g. is the success rate 60%?'), next: 'r-binom' },
      { label: L('Veri belirli bir dağılıma uyuyor mu?', 'Do the data fit a given distribution?'), hint: L('uyum iyiliği', 'goodness of fit'), next: 'one-fit' },
      { label: L('Gözlemlerin sırası rastgele mi?', 'Is the order of the observations random?'), hint: L('ör. +/− dizisi, zaman sırası', 'e.g. a +/− sequence, time order'), next: 'r-runs' },
    ],
  },
  'one-scale': {
    kind: 'q', step: L('Ölçek', 'Scale'), question: L('Değişkenin ölçek düzeyi nedir?', 'What is the measurement scale of the variable?'), help: SCALE_HELP,
    options: [
      { label: L('Sıralayıcı', 'Ordinal'), next: 'r-sign-one' },
      { label: L('Aralıklı / oranlı', 'Interval / ratio'), next: 'one-normal' },
    ],
  },
  'one-normal': {
    kind: 'q', step: L('Normallik', 'Normality'), question: L('Veri normal dağılıyor mu?', 'Are the data normally distributed?'), help: NORMAL_HELP,
    options: [
      { label: L('Evet, normallik varsayılabilir', 'Yes, normality can be assumed'), next: 'r-t-one' },
      { label: L('Hayır ama n ≥ 30', 'No, but n ≥ 30'), next: 'r-t-one-clt' },
      { label: L('Hayır; dağılım simetrik', 'No; the distribution is symmetric'), hint: L('n küçük', 'small n'), next: 'r-wilcoxon-one' },
      { label: L('Hayır; dağılım çarpık ya da emin değilim', 'No; the distribution is skewed or I am not sure'), hint: L('n küçük', 'small n'), next: 'r-sign-one' },
    ],
  },
  'one-fit': {
    kind: 'q', step: L('Değişken türü', 'Variable type'), question: L('Uyumu test edilen değişken ne tür?', 'What kind of variable is being tested for fit?'),
    options: [
      { label: L('Kategorik ya da sınıflanmış (frekans tablosu)', 'Categorical or grouped (frequency table)'), next: 'r-chisq-gof' },
      { label: L('Sürekli; dağılım ve parametreleri tam belli', 'Continuous; distribution and parameters fully specified'), hint: L('ör. N(50, 10²)', 'e.g. N(50, 10²)'), next: 'r-ks-one' },
    ],
  },

  // ---------------- İKİ ÖRNEKLEM ----------------
  'two-dep': {
    kind: 'q', step: L('Bağımlılık', 'Dependence'), question: L('İki örneklem bağımlı mı, bağımsız mı?', 'Are the two samples dependent or independent?'),
    help: L('Aynı birimler iki kez ölçüldüyse (önce/sonra) ya da birimler çiftler halinde eşleştirildiyse bağımlıdır. Farklı kişilerden oluşan iki grup bağımsızdır.', 'They are dependent if the same units were measured twice (before/after) or the units were matched in pairs. Two groups of different people are independent.'),
    options: [
      { label: L('Bağımlı (eşleştirilmiş)', 'Dependent (paired)'), next: 'paired-scale' },
      { label: L('Bağımsız', 'Independent'), next: 'ind2-scale' },
    ],
  },
  'paired-scale': {
    kind: 'q', step: L('Ölçek', 'Scale'), question: L('Ölçümlerin ölçek düzeyi nedir?', 'What is the measurement scale?'), help: SCALE_HELP,
    options: [
      { label: L('Nominal, iki kategorili', 'Nominal, two categories'), hint: L('ör. önce/sonra evet–hayır', 'e.g. before/after yes–no'), next: 'r-mcnemar' },
      { label: L('Sıralayıcı', 'Ordinal'), next: 'r-sign-paired' },
      { label: L('Aralıklı / oranlı', 'Interval / ratio'), next: 'paired-normal' },
    ],
  },
  'paired-normal': {
    kind: 'q', step: L('Normallik', 'Normality'), question: L('Farklar (d = X − Y) normal dağılıyor mu?', 'Are the differences (d = X − Y) normally distributed?'), help: NORMAL_HELP,
    options: [
      { label: L('Evet, normallik varsayılabilir', 'Yes, normality can be assumed'), next: 'r-t-paired' },
      { label: L('Hayır ama n ≥ 30', 'No, but n ≥ 30'), next: 'r-t-paired-clt' },
      { label: L('Hayır; farklar simetrik', 'No; the differences are symmetric'), next: 'r-wilcoxon-paired' },
      { label: L('Hayır; farklar çarpık ya da emin değilim', 'No; the differences are skewed or I am not sure'), next: 'r-sign-paired' },
    ],
  },
  'ind2-scale': {
    kind: 'q', step: L('Ölçek', 'Scale'), question: L('Bağımlı değişkenin ölçek düzeyi nedir?', 'What is the measurement scale of the dependent variable?'), help: SCALE_HELP,
    options: [
      { label: L('Nominal (kategorik)', 'Nominal (categorical)'), hint: L('veri bir kontenjans tablosunda', 'the data are in a contingency table'), next: 'ind2-expected' },
      { label: L('Sıralayıcı', 'Ordinal'), next: 'ind2-goal' },
      { label: L('Aralıklı / oranlı', 'Interval / ratio'), next: 'ind2-normal' },
    ],
  },
  'ind2-expected': {
    kind: 'q', step: L('n / beklenen frekans', 'n / expected frequencies'), question: L('Kontenjans tablosunda beklenen frekanslar ne durumda?', 'What are the expected frequencies in the contingency table like?'),
    help: L('Beklenen frekans: E = (satır toplamı × sütun toplamı) / n.', 'Expected frequency: E = (row total × column total) / n.'),
    options: [
      { label: L('Yeterli, iki kategori (başarı / başarısızlık) ve oranlar karşılaştırılıyor', 'Adequate, two categories (success / failure) and proportions are compared'), hint: L('ör. iki grubun dönüşüm oranı; tek yönlü H₁ de kurulabilir', 'e.g. conversion rates of two groups; a one-sided H₁ is also possible'), next: 'r-two-prop' },
      { label: L('Yeterli (genel tablo)', 'Adequate (general table)'), hint: L('hücrelerin en fazla %20\'si 5\'ten küçük ve hiçbiri 1\'den küçük değil', 'at most 20% of cells below 5 and none below 1'), next: 'r-chisq-ind' },
      { label: L('2×2 tablo ve bazı beklenen frekanslar < 5', '2×2 table and some expected frequencies < 5'), hint: L('ya da n < 20', 'or n < 20'), next: 'r-fisher' },
    ],
  },
  'ind2-goal': {
    kind: 'q', step: L('Karşılaştırma', 'Comparison'), question: L('İki grubun neyini karşılaştırıyorsun?', 'What do you compare between the two groups?'),
    options: [
      { label: L('Konum: bir grup diğerinden büyük eğilimli mi?', 'Location: does one group tend to be larger than the other?'), next: 'r-mann-whitney' },
      { label: L('Yalnızca medyanlar', 'Medians only'), hint: L('aykırı değer çok, dağılım şekilleri farklı', 'many outliers, different distribution shapes'), next: 'r-median' },
      { label: L('Dağılımların tamamı (şekil, yayılım dahil)', 'The whole distributions (including shape and spread)'), next: 'r-ks-two' },
    ],
  },
  'ind2-normal': {
    kind: 'q', step: L('Normallik', 'Normality'), question: L('İki grupta da normallik varsayılabiliyor mu?', 'Can normality be assumed in both groups?'), help: NORMAL_HELP,
    options: [
      { label: L('Evet', 'Yes'), next: 'r-t-ind' },
      { label: L('Hayır ama iki grupta da n ≥ 30', 'No, but n ≥ 30 in both groups'), next: 'r-t-ind-clt' },
      { label: L('Hayır', 'No'), hint: L('n küçük', 'small n'), next: 'r-mann-whitney' },
    ],
  },

  // ---------------- k ÖRNEKLEM ----------------
  'k-dep': {
    kind: 'q', step: L('Bağımlılık', 'Dependence'), question: L('k örneklem bağımlı mı, bağımsız mı?', 'Are the k samples dependent or independent?'),
    help: L('Aynı birimler k farklı koşulda ölçüldüyse (tekrarlı ölçüm) ya da bloklar halinde eşleştirildiyse bağımlıdır.', 'They are dependent if the same units were measured under k conditions (repeated measures) or matched in blocks.'),
    options: [
      { label: L('Bağımsız (farklı gruplar)', 'Independent (different groups)'), next: 'kind-scale' },
      { label: L('Bağımlı (tekrarlı ölçüm / bloklar)', 'Dependent (repeated measures / blocks)'), next: 'krel-scale' },
    ],
  },
  'kind-scale': {
    kind: 'q', step: L('Ölçek', 'Scale'), question: L('Bağımlı değişkenin ölçek düzeyi nedir?', 'What is the measurement scale of the dependent variable?'), help: SCALE_HELP,
    options: [
      { label: L('Nominal (kategorik)', 'Nominal (categorical)'), next: 'r-chisq-rc' },
      { label: L('Sıralayıcı', 'Ordinal'), next: 'r-kruskal' },
      { label: L('Aralıklı / oranlı', 'Interval / ratio'), next: 'kind-normal' },
    ],
  },
  'kind-normal': {
    kind: 'q', step: L('Normallik', 'Normality'), question: L('Gruplarda normallik ve varyans homojenliği varsayılabiliyor mu?', 'Can normality and homogeneity of variance be assumed in the groups?'), help: NORMAL_HELP,
    options: [
      { label: L('Evet, tek faktör (gruplar tek bir değişkene göre oluşmuş)', 'Yes, one factor (groups formed by a single variable)'), next: 'r-anova' },
      { label: L('Evet, iki faktör (ör. gübre × tohum çeşidi)', 'Yes, two factors (e.g. fertiliser × seed variety)'), hint: L('iki faktörün ana etkileri ve etkileşimi', 'main effects and interaction of two factors'), next: 'r-anova-two' },
      { label: L('Hayır', 'No'), next: 'r-kruskal' },
    ],
  },
  'krel-scale': {
    kind: 'q', step: L('Ölçek', 'Scale'), question: L('Ölçümlerin ölçek düzeyi nedir?', 'What is the measurement scale?'), help: SCALE_HELP,
    options: [
      { label: L('Nominal, iki kategorili', 'Nominal, two categories'), hint: L('başarılı/başarısız, evet/hayır', 'success/failure, yes/no'), next: 'r-cochran' },
      { label: L('Sıralayıcı', 'Ordinal'), next: 'r-friedman' },
      { label: L('Aralıklı / oranlı', 'Interval / ratio'), next: 'krel-normal' },
    ],
  },
  'krel-normal': {
    kind: 'q', step: L('Normallik', 'Normality'), question: L('Normallik (ve küresellik) varsayılabiliyor mu?', 'Can normality (and sphericity) be assumed?'), help: NORMAL_HELP,
    options: [
      { label: L('Evet', 'Yes'), next: 'r-rm-anova' },
      { label: L('Hayır', 'No'), next: 'r-friedman' },
    ],
  },

  // ---------------- İLİŞKİ ----------------
  'assoc-scale': {
    kind: 'q', step: L('Ölçek', 'Scale'), question: L('İki değişkenin ölçek düzeyi nedir?', 'What is the measurement scale of the two variables?'), help: SCALE_HELP,
    options: [
      { label: L('İkisi de nominal', 'Both nominal'), next: 'r-contingency' },
      { label: L('En az biri sıralayıcı', 'At least one ordinal'), next: 'assoc-ordinal' },
      { label: L('İkisi de aralıklı / oranlı', 'Both interval / ratio'), next: 'assoc-normal' },
    ],
  },
  'assoc-ordinal': {
    kind: 'q', step: L('n / eşit değer', 'n / ties'), question: L('Örneklem büyüklüğü ve eşit değer (bağ) durumu nasıl?', 'What about sample size and ties?'),
    options: [
      { label: L('n ≥ 10 ve az sayıda eşit değer', 'n ≥ 10 and few ties'), next: 'r-spearman' },
      { label: L('n küçük ya da çok sayıda eşit değer', 'small n or many ties'), next: 'r-kendall' },
    ],
  },
  'assoc-normal': {
    kind: 'q', step: L('Normallik', 'Normality'), question: L('İki değişkenli normallik ve doğrusal ilişki varsayılabiliyor mu?', 'Can bivariate normality and a linear relationship be assumed?'),
    help: L('Serpme diyagramına bak: ilişki doğrusal mı, belirgin aykırı değer var mı?', 'Look at the scatter plot: is the relationship linear, are there marked outliers?'),
    options: [
      { label: L('Evet', 'Yes'), next: 'assoc-goal' },
      { label: L('Hayır', 'No'), hint: L('aykırı değer var, normal değil ya da ilişki monoton ama doğrusal değil', 'outliers, not normal, or monotonic but not linear relationship'), next: 'r-spearman' },
    ],
  },
  'assoc-goal': {
    kind: 'q', step: L('Amaç', 'Goal'), question: L('Amacın ne?', 'What is your goal?'),
    options: [
      { label: L('İlişkinin gücünü ve yönünü ölçmek', 'Measure the strength and direction of the relationship'), hint: L('İki değişken simetrik', 'The two variables are symmetric'), next: 'r-pearson' },
      { label: L('Bir değişkeni diğeriyle açıklamak / tahmin etmek', 'Explain / predict one variable from the other'), hint: L('Y bağımlı, X bağımsız', 'Y dependent, X independent'), next: 'r-regression' },
    ],
  },

  // ================= SONUÇLAR =================
  'r-binom': {
    kind: 'r', test: L('Binom testi', 'Binomial test'), testId: 'binomial',
    reason: L('Tek örneklem, iki kategorili (başarı/başarısızlık) nominal değişken ve bir oran değeri (p₀) sınanıyor. Başarı sayısı H₀ altında Binom(n, p₀) dağılır.', 'One sample of a two-category (success/failure) nominal variable is tested against a proportion (p₀). Under H₀ the number of successes is Binom(n, p₀).'),
    parametric: L('Büyük n\'de tek örneklem oran z testi (normal yaklaşım)', 'One-sample proportion z test for large n (normal approximation)'),
    note: L('n küçükse binom tablosu, n·p₀ ve n·(1 − p₀) en az 5 ise z yaklaşımı kullanılır.', 'For small n use the binomial table; if n·p₀ and n·(1 − p₀) are at least 5 use the z approximation.'),
  },
  'r-runs': {
    kind: 'r', test: L('Diziler (runs) testi', 'Runs test'), testId: 'runs',
    reason: L('Gözlemlerin sırasının rastgele olup olmadığı sınanıyor. Ardışık aynı işaretli grupların (dizilerin) sayısı çok az ya da çok fazlaysa rastgelelik reddedilir.', 'Tests whether the order of the observations is random. If there are too few or too many runs of identical signs, randomness is rejected.'),
    note: L('Sayısal veride önce medyana göre +/− dönüşümü yapılır.', 'For numeric data first convert to +/− relative to the median.'),
  },
  'r-sign-one': {
    kind: 'r', test: L('İşaret testi (tek örneklem)', 'Sign test (one sample)'), testId: 'sign', mode: 'one',
    reason: L('Tek örneklemde medyan bir değere karşı sınanıyor ve veri sıralayıcı ya da dağılım çarpık/belirsiz. İşaret testi yalnızca M₀\'ın üstünde/altında olma bilgisini kullanır; normallik ve simetri gerektirmez.', 'The median of one sample is tested against a value and the data are ordinal or the distribution is skewed/unclear. The sign test uses only whether values are above or below M₀; it needs neither normality nor symmetry.'),
    parametric: L('Tek örneklem t testi', 'One-sample t test'),
    alternatives: [L('Wilcoxon işaret sıralaması testi (dağılım simetrikse daha güçlü)', 'Wilcoxon signed-rank test (more powerful if the distribution is symmetric)')],
  },
  'r-wilcoxon-one': {
    kind: 'r', test: L('Wilcoxon işaret sıralaması testi (tek örneklem)', 'Wilcoxon signed-rank test (one sample)'), testId: 'wilcoxon-signed-rank', mode: 'one',
    reason: L('Aralıklı/oranlı veri var, normallik varsayılamıyor ama dağılım simetrik. Wilcoxon testi farkların hem yönünü hem büyüklüğünü kullandığı için işaret testinden güçlüdür.', 'Interval/ratio data, normality cannot be assumed but the distribution is symmetric. The Wilcoxon test uses both the direction and size of the differences, so it is more powerful than the sign test.'),
    parametric: L('Tek örneklem t testi', 'One-sample t test'),
    alternatives: [L('İşaret testi (simetri şüpheliyse)', 'Sign test (if symmetry is doubtful)')],
  },
  'r-t-one': {
    kind: 'r', test: L('Tek örneklem t testi (parametrik)', 'One-sample t test (parametric)'), testId: 't-one', mode: 'one',
    reason: L('Aralıklı/oranlı veri ve normallik varsayılabiliyor; ortalama belirli bir değere karşı sınanır. Varsayımlar sağlandığında en güçlü test budur.', 'Interval/ratio data and normality can be assumed; the mean is tested against a value. It is the most powerful test when the assumptions hold.'),
    parametric: '—',
    alternatives: [L('Wilcoxon işaret sıralaması testi (parametrik olmayan karşılığı)', 'Wilcoxon signed-rank test (nonparametric counterpart)')],
    note: L('σ biliniyorsa hesaplayıcıda yöntem olarak z testini seçin.', 'If σ is known, choose the z test as the method in the calculator.'),
  },
  'r-t-one-clt': {
    kind: 'r', test: L('Tek örneklem t testi (parametrik)', 'One-sample t test (parametric)'), testId: 't-one', mode: 'one',
    reason: L('Veri normal değil ama n ≥ 30 olduğundan merkezi limit teoremi gereği örneklem ortalaması yaklaşık normal dağılır; t testi genellikle güvenlidir.', 'The data are not normal but with n ≥ 30 the sample mean is approximately normal by the central limit theorem; the t test is usually safe.'),
    alternatives: [L('Wilcoxon işaret sıralaması testi (aykırı değer çoksa ya da medyanla ilgileniyorsan)', 'Wilcoxon signed-rank test (if there are many outliers or you are interested in the median)'), L('İşaret testi', 'Sign test')],
  },
  'r-chisq-gof': {
    kind: 'r', test: L('Ki-kare uyum iyiliği testi', 'Chi-square goodness-of-fit test'), testId: 'chi-square-gof',
    reason: L('Kategorik (ya da sınıflandırılmış) verinin gözlenen frekansları, varsayılan dağılımdan beklenen frekanslarla karşılaştırılıyor.', 'The observed frequencies of categorical (or grouped) data are compared with the frequencies expected under the hypothesised distribution.'),
    note: L('Beklenen frekanslar 5\'ten küçükse sınıflar birleştirilir. Tahmin edilen her parametre serbestlik derecesini 1 azaltır.', 'If expected frequencies are below 5, merge classes. Each estimated parameter reduces the degrees of freedom by 1.'),
  },
  'r-ks-one': {
    kind: 'r', test: L('Kolmogorov-Smirnov tek örneklem testi', 'One-sample Kolmogorov-Smirnov test'), testId: 'ks-one',
    reason: L('Sürekli verinin birikimli dağılımı, parametreleri tamamen belirlenmiş teorik bir dağılımla karşılaştırılıyor. Sınıflama gerektirmediği için küçük örneklemde ki-kareden üstündür.', 'The cumulative distribution of continuous data is compared with a fully specified theoretical distribution. Since no grouping is needed, it is better than chi-square for small samples.'),
    note: L('Parametreler veriden tahmin ediliyorsa Lilliefors düzeltmesi gerekir.', 'If the parameters are estimated from the data, the Lilliefors correction is needed.'),
  },
  'r-mcnemar': {
    kind: 'r', test: L('McNemar testi', 'McNemar test'), testId: 'mcnemar',
    reason: L('Aynı birimlerde iki kategorili bir değişken iki kez ölçülüyor (önce/sonra). Test yalnızca değişen hücrelere (b ve c) bakar.', 'A two-category variable is measured twice on the same units (before/after). The test looks only at the cells that changed (b and c).'),
    note: L('b + c küçükse binom (kesin) hali kullanılır.', 'If b + c is small, the binomial (exact) version is used.'),
  },
  'r-sign-paired': {
    kind: 'r', test: L('İşaret testi (bağımlı örneklem)', 'Sign test (dependent samples)'), testId: 'sign', mode: 'paired',
    reason: L('Eşleştirilmiş ölçümler sıralayıcı ya da farkların dağılımı çarpık/belirsiz. Yalnızca hangi ölçümün büyük olduğuna (+/−) bakılır.', 'The paired measurements are ordinal or the distribution of the differences is skewed/unclear. Only which measurement is larger (+/−) is used.'),
    parametric: L('Eşleştirilmiş (bağımlı) t testi', 'Paired (dependent) t test'),
    alternatives: [L('Wilcoxon işaret sıralaması testi (farklar simetrikse daha güçlü)', 'Wilcoxon signed-rank test (more powerful if the differences are symmetric)')],
  },
  'r-wilcoxon-paired': {
    kind: 'r', test: L('Wilcoxon işaret sıralaması testi (bağımlı örneklem)', 'Wilcoxon signed-rank test (dependent samples)'), testId: 'wilcoxon-signed-rank', mode: 'paired',
    reason: L('Eşleştirilmiş aralıklı/oranlı ölçümler var, farklar normal değil ama simetrik. Farkların büyüklüğü de kullanıldığı için işaret testinden güçlüdür.', 'Paired interval/ratio measurements; the differences are not normal but symmetric. It also uses the size of the differences, so it is more powerful than the sign test.'),
    parametric: L('Eşleştirilmiş (bağımlı) t testi', 'Paired (dependent) t test'),
    alternatives: [L('İşaret testi (simetri şüpheliyse)', 'Sign test (if symmetry is doubtful)')],
  },
  'r-t-paired': {
    kind: 'r', test: L('Eşleştirilmiş (bağımlı) t testi (parametrik)', 'Paired (dependent) t test (parametric)'), testId: 't-one', mode: 'paired',
    reason: L('Farklar normal dağılıyor; farkların ortalamasının sıfır olduğu sınanır.', 'The differences are normal; it is tested whether their mean is zero.'),
    alternatives: [L('Wilcoxon işaret sıralaması testi (parametrik olmayan karşılığı)', 'Wilcoxon signed-rank test (nonparametric counterpart)')],
  },
  'r-t-paired-clt': {
    kind: 'r', test: L('Eşleştirilmiş (bağımlı) t testi (parametrik)', 'Paired (dependent) t test (parametric)'), testId: 't-one', mode: 'paired',
    reason: L('Farklar normal değil ama n ≥ 30 olduğundan merkezi limit teoremi gereği t testi genellikle güvenlidir.', 'The differences are not normal but with n ≥ 30 the t test is usually safe by the central limit theorem.'),
    alternatives: [L('Wilcoxon işaret sıralaması testi (aykırı değer çoksa)', 'Wilcoxon signed-rank test (if there are many outliers)'), L('İşaret testi', 'Sign test')],
  },
  'r-chisq-ind': {
    kind: 'r', test: L('Ki-kare bağımsızlık / homojenlik testi', 'Chi-square test of independence / homogeneity'), testId: 'chi-square-independence',
    reason: L('İki bağımsız grubun kategorik dağılımları kontenjans tablosunda karşılaştırılıyor ve beklenen frekanslar yeterli.', 'The categorical distributions of two independent groups are compared in a contingency table and the expected frequencies are adequate.'),
    note: L('2×2 tablolarda Yates süreklilik düzeltmesi uygulanır. Sabit grup büyüklüklerinde test homojenlik, tek örneklemde iki değişken için bağımsızlık testi adını alır.', 'The Yates continuity correction is applied to 2×2 tables. With fixed group sizes the test is called a homogeneity test; for two variables in one sample it is a test of independence.'),
    alternatives: [L('Fisher kesin testi (beklenen frekanslar küçükse)', 'Fisher\'s exact test (if expected frequencies are small)')],
  },
  'r-fisher': {
    kind: 'r', test: L('Fisher kesin testi', 'Fisher\'s exact test'), testId: 'fisher',
    reason: L('2×2 tabloda beklenen frekanslar küçük olduğundan ki-kare yaklaşımı güvenilir değil. Fisher testi hipergeometrik dağılımla kesin p-değeri verir.', 'In a 2×2 table with small expected frequencies the chi-square approximation is not reliable. Fisher\'s test gives an exact p-value from the hypergeometric distribution.'),
    alternatives: [L('Ki-kare testi (Yates düzeltmeli), n büyükse', 'Chi-square test (Yates-corrected) if n is large')],
  },
  'r-mann-whitney': {
    kind: 'r', test: L('Mann-Whitney U testi', 'Mann-Whitney U test'), testId: 'mann-whitney',
    reason: L('İki bağımsız grup, sıralayıcı ya da normal olmayan sayısal veri. Tüm gözlemler birlikte sıralanır ve grupların sıra toplamları karşılaştırılır.', 'Two independent groups, ordinal or non-normal numeric data. All observations are ranked together and the groups\' rank sums are compared.'),
    parametric: L('Bağımsız iki örneklem t testi', 'Independent two-sample t test'),
    alternatives: [L('Medyan testi', 'Median test'), L('İki örneklem Kolmogorov-Smirnov testi', 'Two-sample Kolmogorov-Smirnov test')],
  },
  'r-median': {
    kind: 'r', test: L('Medyan testi', 'Median test'), testId: 'median',
    reason: L('Yalnızca iki grubun medyanlarının eşitliği sınanıyor. Birleşik medyanın üstünde/altında kalan gözlem sayıları 2×2 tabloda karşılaştırılır; aykırı değerlerden etkilenmez.', 'Only the equality of the two group medians is tested. The numbers of observations above/below the combined median are compared in a 2×2 table; it is not affected by outliers.'),
    alternatives: [L('Mann-Whitney U testi (genellikle daha güçlü)', 'Mann-Whitney U test (usually more powerful)')],
  },
  'r-ks-two': {
    kind: 'r', test: L('İki örneklem Kolmogorov-Smirnov testi', 'Two-sample Kolmogorov-Smirnov test'), testId: 'ks-two',
    reason: L('İki bağımsız grubun dağılımlarının tamamı (konum, yayılım, şekil) karşılaştırılıyor. İki birikimli dağılım arasındaki en büyük fark kullanılır.', 'The whole distributions (location, spread, shape) of two independent groups are compared, using the largest difference between the two cumulative distributions.'),
    alternatives: [L('Mann-Whitney U testi (yalnızca konum farkıyla ilgileniyorsan)', 'Mann-Whitney U test (if you only care about location)')],
  },
  'r-t-ind': {
    kind: 'r', test: L('Bağımsız iki örneklem t testi (parametrik)', 'Independent two-sample t test (parametric)'), testId: 't-independent',
    reason: L('İki grupta da normallik varsayılabiliyor; ortalamalar karşılaştırılır. Varyanslar eşit değilse Welch t testi kullanılır (önce F testi ya da Levene).', 'Normality can be assumed in both groups; the means are compared. If the variances are unequal, use Welch\'s t test (check first with the F test or Levene).'),
    alternatives: [L('Mann-Whitney U testi (parametrik olmayan karşılığı)', 'Mann-Whitney U test (nonparametric counterpart)')],
  },
  'r-t-ind-clt': {
    kind: 'r', test: L('Bağımsız iki örneklem t testi (parametrik)', 'Independent two-sample t test (parametric)'), testId: 't-independent',
    reason: L('Normallik yok ama iki grupta da n ≥ 30; merkezi limit teoremi gereği t testi (tercihen Welch) genellikle güvenlidir.', 'Not normal, but n ≥ 30 in both groups; by the central limit theorem the t test (preferably Welch) is usually safe.'),
    alternatives: [L('Mann-Whitney U testi (aykırı değer çoksa)', 'Mann-Whitney U test (if there are many outliers)')],
  },
  'r-chisq-rc': {
    kind: 'r', test: L('Ki-kare bağımsızlık / homojenlik testi (r × c)', 'Chi-square test of independence / homogeneity (r × c)'), testId: 'chi-square-independence',
    reason: L('k bağımsız grubun kategorik dağılımları r × c kontenjans tablosunda karşılaştırılıyor.', 'The categorical distributions of k independent groups are compared in an r × c contingency table.'),
    note: L('Beklenen frekansların en fazla %20\'si 5\'ten küçük olmalı; değilse kategoriler birleştirilir.', 'At most 20% of the expected frequencies may be below 5; otherwise merge categories.'),
  },
  'r-kruskal': {
    kind: 'r', test: L('Kruskal-Wallis H testi', 'Kruskal-Wallis H test'), testId: 'kruskal-wallis',
    reason: L('k bağımsız grup, sıralayıcı ya da normal olmayan sayısal veri. Tüm gözlemler birlikte sıralanır ve grupların sıra ortalamaları karşılaştırılır.', 'k independent groups, ordinal or non-normal numeric data. All observations are ranked together and the groups\' mean ranks are compared.'),
    parametric: L('Tek yönlü varyans analizi (ANOVA)', 'One-way analysis of variance (ANOVA)'),
    alternatives: [L('k örneklem medyan testi', 'k-sample median test')],
    note: L('H₀ reddedilirse hangi grupların farklı olduğu için Dunn çoklu karşılaştırması yapılır.', 'If H₀ is rejected, use Dunn\'s multiple comparisons to see which groups differ.'),
  },
  'r-anova': {
    kind: 'r', test: L('Tek yönlü ANOVA (parametrik)', 'One-way ANOVA (parametric)'), testId: 'anova',
    reason: L('k bağımsız grupta normallik ve varyans homojenliği varsayılabiliyor; ortalamalar F testiyle karşılaştırılır.', 'Normality and homogeneity of variance can be assumed in the k independent groups; the means are compared with the F test.'),
    alternatives: [L('Kruskal-Wallis H testi (parametrik olmayan karşılığı)', 'Kruskal-Wallis H test (nonparametric counterpart)')],
  },
  'r-cochran': {
    kind: 'r', test: L('Cochran Q testi', 'Cochran\'s Q test'), testId: 'cochran-q',
    reason: L('Aynı birimler k koşulda iki kategorili (0/1) bir değişkenle ölçülüyor. McNemar testinin k örnekleme genellemesidir.', 'The same units are measured under k conditions on a two-category (0/1) variable. It generalises the McNemar test to k samples.'),
  },
  'r-friedman': {
    kind: 'r', test: L('Friedman testi', 'Friedman test'), testId: 'friedman',
    reason: L('Aynı birimler (bloklar) k koşulda ölçülüyor ve veri sıralayıcı ya da normal değil. Her blok kendi içinde sıralanır, koşulların sıra toplamları karşılaştırılır.', 'The same units (blocks) are measured under k conditions and the data are ordinal or not normal. Each block is ranked within itself and the conditions\' rank sums are compared.'),
    parametric: L('Tekrarlı ölçümler ANOVA', 'Repeated-measures ANOVA'),
    note: L('H₀ reddedilirse Nemenyi ya da Conover çoklu karşılaştırması yapılır.', 'If H₀ is rejected, use Nemenyi or Conover multiple comparisons.'),
  },
  'r-rm-anova': {
    kind: 'r', test: L('Tekrarlı ölçümler ANOVA (parametrik)', 'Repeated-measures ANOVA (parametric)'),
    reason: L('Aynı birimler k koşulda ölçülüyor ve normallik varsayılabiliyor.', 'The same units are measured under k conditions and normality can be assumed.'),
    alternatives: [L('Friedman testi (parametrik olmayan karşılığı)', 'Friedman test (nonparametric counterpart)')],
    note: L('Bu test H₀ Lab kapsamı dışında; Friedman testi önerilir.', 'This test is outside the scope of H₀ Lab; the Friedman test is recommended.'),
  },
  'r-contingency': {
    kind: 'r', test: L('Ki-kare bağımsızlık testi + kontenjans katsayısı C', 'Chi-square test of independence + contingency coefficient C'), testId: 'chi-square-independence',
    reason: L('İki nominal değişken arasındaki ilişki, kontenjans tablosunda ki-kare ile sınanır; ilişkinin gücü C = √(χ² / (χ² + n)) ile ölçülür.', 'The association between two nominal variables is tested with chi-square in a contingency table; its strength is measured with C = √(χ² / (χ² + n)).'),
    note: L('C\'nin üst sınırı tablo boyutuna bağlıdır; Cramér V ile de raporlanabilir.', 'The upper bound of C depends on the table size; Cramér\'s V can also be reported.'),
  },
  'r-spearman': {
    kind: 'r', test: L('Spearman sıra korelasyonu (rₛ)', 'Spearman rank correlation (rₛ)'), testId: 'spearman',
    reason: L('Değişkenlerden en az biri sıralayıcı ya da ilişki monoton ama normal/doğrusal değil. İki değişken ayrı ayrı sıralanır ve sıralar arasındaki uyum ölçülür.', 'At least one variable is ordinal or the relationship is monotonic but not normal/linear. The two variables are ranked separately and the agreement between the ranks is measured.'),
    parametric: L('Pearson korelasyonu', 'Pearson correlation'),
    alternatives: [L('Kendall tau (n küçük ya da çok eşit değer varsa)', 'Kendall\'s tau (small n or many ties)')],
  },
  'r-kendall': {
    kind: 'r', test: L('Kendall tau (τ)', 'Kendall\'s tau (τ)'), testId: 'kendall',
    reason: L('Sıralayıcı veri, küçük örneklem ya da çok sayıda eşit değer var. Kendall tau uyumlu ve uyumsuz çiftleri sayar; küçük örneklemde dağılımı daha iyi bilinir.', 'Ordinal data, a small sample or many ties. Kendall\'s tau counts concordant and discordant pairs; its distribution is better known for small samples.'),
    parametric: L('Pearson korelasyonu', 'Pearson correlation'),
    alternatives: [L('Spearman sıra korelasyonu', 'Spearman rank correlation')],
  },
  'r-pearson': {
    kind: 'r', test: L('Pearson korelasyonu (parametrik)', 'Pearson correlation (parametric)'), testId: 'pearson',
    reason: L('İki sayısal değişken, iki değişkenli normallik ve doğrusal ilişki var.', 'Two numeric variables with bivariate normality and a linear relationship.'),
    alternatives: [L('Spearman sıra korelasyonu (parametrik olmayan karşılığı)', 'Spearman rank correlation (nonparametric counterpart)')],
  },
  'r-regression': {
    kind: 'r', test: L('Basit doğrusal regresyon', 'Simple linear regression'), testId: 'regression',
    reason: L('Sayısal bir Y değişkeni, sayısal bir X değişkeniyle doğrusal bir denklemle açıklanıyor. Eğim t testiyle sınanır; R² açıklanan değişkenlik oranıdır.', 'A numeric Y is explained by a numeric X through a linear equation. The slope is tested with a t test; R² is the proportion of variability explained.'),
    note: L('Normallik ve eşit varyans varsayımları Y için değil, artıklar için kontrol edilir.', 'The normality and equal-variance assumptions are checked on the residuals, not on Y.'),
  },
  'r-anova-two': {
    kind: 'r', test: L('İki yönlü ANOVA', 'Two-way ANOVA'), testId: 'anova-two',
    reason: L('Sayısal bir değişken iki faktörün birleşimleriyle oluşan gruplarda karşılaştırılıyor. Her faktörün ana etkisi ve, hücrelerde tekrarlı gözlem varsa, etkileşim ayrı F testleriyle sınanır.', 'A numeric variable is compared across groups formed by combinations of two factors. The main effect of each factor and, with replicated observations in the cells, the interaction are tested with separate F tests.'),
    note: L('Önce etkileşime bakılır; etkileşim anlamlıysa ana etkiler tek başına yorumlanmaz.', 'Look at the interaction first; if it is significant, the main effects are not interpreted on their own.'),
  },
  'r-two-prop': {
    kind: 'r', test: L('İki oran z testi', 'Two-proportion z test'), testId: 'two-proportions',
    reason: L('İki bağımsız grupta iki kategorili bir değişkenin oranları karşılaştırılıyor ve beklenen sayılar normal yaklaşım için yeterli. Çift yönlü test 2 × 2 ki-kare testiyle aynı sonucu verir (χ² = z²); tek yönlü hipotez yalnızca z ile kurulabilir.', 'The proportions of a two-category variable are compared in two independent groups and the expected counts are adequate for the normal approximation. The two-sided test gives the same result as the 2 × 2 chi-square test (χ² = z²); a one-sided hypothesis is only possible with z.'),
    alternatives: [L('Ki-kare bağımsızlık testi (2 × 2, çift yönlü)', 'Chi-square test of independence (2 × 2, two-sided)'), L('Fisher kesin testi (beklenen sayılar küçükse)', 'Fisher\'s exact test (if expected counts are small)')],
  },
  'r-shapiro': {
    kind: 'r', test: L('Shapiro-Wilk normallik testi', 'Shapiro-Wilk normality test'), testId: 'shapiro-wilk',
    reason: L('Parametreleri veriden tahmin edilen bir normal dağılıma uyum sınanıyor. Küçük ve orta örneklemlerde en güçlü normallik testlerinden biridir.', 'Tests the fit to a normal distribution whose parameters are estimated from the data. It is one of the most powerful normality tests for small and medium samples.'),
    note: L('Bağımsız gruplarda her grup ayrı, eşleştirilmiş veride farklar sınanır. p > α ise normallik varsayılır.', 'For independent groups test each group separately; for paired data test the differences. If p > α, normality is assumed.'),
  },
  'r-levene': {
    kind: 'r', test: L('Levene testi (medyan merkezli)', 'Levene test (median-centred)'), testId: 'levene',
    reason: L('Bağımsız grupların varyanslarının eşitliği sınanıyor. Medyan merkezli Levene testi normallikten sapmaya dayanıklıdır.', 'Tests the equality of variances of independent groups. The median-centred Levene test is robust to non-normality.'),
    alternatives: [L('İki varyans F testi (iki grup ve normallik varsa)', 'F test for two variances (two groups with normality)')],
  },
};
