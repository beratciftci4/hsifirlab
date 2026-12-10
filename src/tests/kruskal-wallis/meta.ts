import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'kruskal-wallis',
  name: 'Kruskal-Wallis H Testi',
  shortName: 'Kruskal-Wallis H',
  purpose:
    'k bağımsız örneklemin aynı dağılımdan gelip gelmediğini (medyanlarının eşit olup olmadığını), tüm gözlemleri birlikte sıralayıp grupların sıra ortalamalarını karşılaştırarak sınar. H₀ reddedilirse hangi grupların farklı olduğu Dunn testiyle bulunur.',
  designs: ['k-independent'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Tek yönlü varyans analizi (ANOVA)',
  assumptions: [
    'k örneklem birbirinden bağımsızdır; grupların içindeki gözlemler de bağımsızdır.',
    'Veri en az sıralayıcı ölçektedir.',
    'Değişken süreklidir; eşit değerler ortalama sırayla ele alınır ve H düzeltilir.',
    'Medyanlar hakkında yorum için grupların dağılım şekilleri benzer olmalıdır.',
  ],
  sampleSize: {
    rule: 'n_j: j. grubun gözlem sayısı, N = Σ n_j.',
    small: 'k = 3 ve tüm nⱼ ≤ 5: kesin H dağılımı / H tablosu (burada tüm atamalardan hesaplanır).',
    large: 'Diğer durumlarda H yaklaşık χ²(k − 1) dağılır.',
  },
  formulas: [
    { label: 'Birleşik sıralama', tex: 'R_j = \\sum_{i=1}^{n_j} \\operatorname{sıra}(X_{ij}), \\qquad \\sum_{j=1}^{k} R_j = \\frac{N(N+1)}{2}' },
    { label: 'Test istatistiği', tex: 'H = \\frac{12}{N(N+1)} \\sum_{j=1}^{k} \\frac{R_j^2}{n_j} - 3(N+1)' },
    { label: 'Eşit değer düzeltmesi', tex: 'H\' = \\frac{H}{1 - \\dfrac{\\sum (t^3 - t)}{N^3 - N}}' },
    { label: 'Örnekleme dağılımı', tex: 'H \\;\\dot\\sim\\; \\chi^2_{k-1}' },
    { label: 'Dunn çoklu karşılaştırma', tex: 'z_{ij} = \\frac{\\bar R_i - \\bar R_j}{\\sqrt{\\left(\\frac{N(N+1)}{12} - \\frac{\\sum(t^3 - t)}{12(N-1)}\\right)\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)}}', note: 'p-değerleri Bonferroni ile düzeltilir: p_düz = min(1, m·p), m = k(k − 1)/2.' },
    { label: 'Etki büyüklüğü', tex: '\\varepsilon^2 = \\frac{H}{N - 1}' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: 'H₀: k grubun medyanları eşittir (örneklemler aynı dağılımdan gelir). H₁: En az bir grubun medyanı diğerlerinden farklıdır.',
      symbolic: 'H_0: M_1 = M_2 = \\dots = M_k \\qquad H_1: \\exists\\, i \\neq j:\\; M_i \\neq M_j',
    },
  },
  pitfalls: [
    'Grupları ayrı ayrı sıralamak: tüm N gözlem TEK listede birlikte sıralanır.',
    'sd\'yi N − 1 ya da k almak: sd = k − 1.',
    'H₀ reddedilince "tüm gruplar farklı" demek: H₁ yalnızca en az bir farkı söyler; hangi grupların farklı olduğu çoklu karşılaştırmayla bulunur.',
    'Çoklu karşılaştırmada ikili Mann-Whitney testlerini düzeltmesiz yapmak: I. tip hata şişer; Dunn + Bonferroni kullanılır.',
    'Eşit değer çoksa düzeltmeyi unutmak: H\' = H / C her zaman H\'den büyük ya da eşittir.',
    'Bağımlı ölçümlerde kullanmak: aynı birimler k kez ölçüldüyse Friedman testi kullanılır.',
  ],
  rNotes: [
    'kruskal.test(list(g1, g2, g3)) ya da kruskal.test(deger ~ grup, data = df) eşit değer düzeltmeli H\'yi "Kruskal-Wallis chi-squared" olarak raporlar.',
    'Dunn testi için FSA::dunnTest(deger ~ grup, data = df, method = "bonferroni") kullanılabilir.',
  ],
  inputType: 'kSamples',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: 'Otomatik (k = 3, nⱼ ≤ 5 ⇒ kesin)' },
      { value: 'exact', label: 'Kesin dağılım (tablo)' },
      { value: 'chisq', label: 'Ki-kare yaklaşımı' },
    ],
    correct: false,
  },
};
