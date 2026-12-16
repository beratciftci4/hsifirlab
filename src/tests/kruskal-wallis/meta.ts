import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'kruskal-wallis',
  name: L('Kruskal-Wallis H Testi', 'Kruskal-Wallis H Test'),
  shortName: 'Kruskal-Wallis H',
  purpose:
    L('k bağımsız örneklemin aynı dağılımdan gelip gelmediğini (medyanlarının eşit olup olmadığını), tüm gözlemleri birlikte sıralayıp grupların sıra ortalamalarını karşılaştırarak sınar. H₀ reddedilirse hangi grupların farklı olduğu Dunn testiyle bulunur.', 'Tests whether k independent samples come from the same distribution (equal medians) by ranking all observations together and comparing the groups\' mean ranks. If H₀ is rejected, the Dunn test shows which groups differ.'),
  designs: ['k-independent'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Tek yönlü varyans analizi (ANOVA)', 'One-way analysis of variance (ANOVA)'),
  assumptions: [
    L('k örneklem birbirinden bağımsızdır; grupların içindeki gözlemler de bağımsızdır.', 'The k samples are independent of each other; observations within groups are also independent.'),
    L('Veri en az sıralayıcı ölçektedir.', 'The data are at least ordinal.'),
    L('Değişken süreklidir; eşit değerler ortalama sırayla ele alınır ve H düzeltilir.', 'The variable is continuous; ties receive average ranks and H is corrected.'),
    L('Medyanlar hakkında yorum için grupların dağılım şekilleri benzer olmalıdır.', 'To interpret the result in terms of medians, the groups\' distributions must have similar shapes.'),
  ],
  sampleSize: {
    rule: L('n_j: j. grubun gözlem sayısı, N = Σ n_j.', 'n_j: size of group j, N = Σ n_j.'),
    small: L('k = 3 ve tüm nⱼ ≤ 5: kesin H dağılımı / H tablosu (burada tüm atamalardan hesaplanır).', 'k = 3 and all nⱼ ≤ 5: the exact H distribution / H table (here computed from all assignments).'),
    large: L('Diğer durumlarda H yaklaşık χ²(k − 1) dağılır.', 'Otherwise H is approximately χ²(k − 1).'),
  },
  formulas: [
    { label: L('Birleşik sıralama', 'Combined ranking'), tex: L('R_j = \\sum_{i=1}^{n_j} \\operatorname{sıra}(X_{ij}), \\qquad \\sum_{j=1}^{k} R_j = \\frac{N(N+1)}{2}', 'R_j = \\sum_{i=1}^{n_j} \\operatorname{rank}(X_{ij}), \\qquad \\sum_{j=1}^{k} R_j = \\frac{N(N+1)}{2}') },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'H = \\frac{12}{N(N+1)} \\sum_{j=1}^{k} \\frac{R_j^2}{n_j} - 3(N+1)' },
    { label: L('Eşit değer düzeltmesi', 'Tie correction'), tex: 'H\' = \\frac{H}{1 - \\dfrac{\\sum (t^3 - t)}{N^3 - N}}' },
    { label: L('Örnekleme dağılımı', 'Sampling distribution'), tex: 'H \\;\\dot\\sim\\; \\chi^2_{k-1}' },
    { label: L('Dunn çoklu karşılaştırma', 'Dunn multiple comparisons'), tex: 'z_{ij} = \\frac{\\bar R_i - \\bar R_j}{\\sqrt{\\left(\\frac{N(N+1)}{12} - \\frac{\\sum(t^3 - t)}{12(N-1)}\\right)\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)}}', note: L('p-değerleri Bonferroni ile düzeltilir: p_düz = min(1, m·p), m = k(k − 1)/2.', 'p-values are adjusted with Bonferroni: p_adj = min(1, m·p), m = k(k − 1)/2.') },
    { label: L('Etki büyüklüğü', 'Effect size'), tex: '\\varepsilon^2 = \\frac{H}{N - 1}' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: L('H₀: k grubun medyanları eşittir (örneklemler aynı dağılımdan gelir). H₁: En az bir grubun medyanı diğerlerinden farklıdır.', 'H₀: The medians of the k groups are equal (the samples come from the same distribution). H₁: At least one group\'s median differs from the others.'),
      symbolic: 'H_0: M_1 = M_2 = \\dots = M_k \\qquad H_1: \\exists\\, i \\neq j:\\; M_i \\neq M_j',
    },
  },
  pitfalls: [
    L('Grupları ayrı ayrı sıralamak: tüm N gözlem TEK listede birlikte sıralanır.', 'Ranking the groups separately: all N observations are ranked together in ONE list.'),
    L('sd\'yi N − 1 ya da k almak: sd = k − 1.', 'Taking df as N − 1 or k: df = k − 1.'),
    L('H₀ reddedilince "tüm gruplar farklı" demek: H₁ yalnızca en az bir farkı söyler; hangi grupların farklı olduğu çoklu karşılaştırmayla bulunur.', 'Saying "all groups differ" when H₀ is rejected: H₁ only says at least one differs; which groups differ is found with multiple comparisons.'),
    L('Çoklu karşılaştırmada ikili Mann-Whitney testlerini düzeltmesiz yapmak: I. tip hata şişer; Dunn + Bonferroni kullanılır.', 'Running pairwise Mann-Whitney tests without correction: the type I error inflates; use Dunn + Bonferroni.'),
    L('Eşit değer çoksa düzeltmeyi unutmak: H\' = H / C her zaman H\'den büyük ya da eşittir.', 'Forgetting the correction when there are many ties: H\' = H / C is always greater than or equal to H.'),
    L('Bağımlı ölçümlerde kullanmak: aynı birimler k kez ölçüldüyse Friedman testi kullanılır.', 'Using it for dependent measurements: if the same units were measured k times, use the Friedman test.'),
  ],
  rNotes: [
    L('kruskal.test(list(g1, g2, g3)) ya da kruskal.test(deger ~ grup, data = df) eşit değer düzeltmeli H\'yi "Kruskal-Wallis chi-squared" olarak raporlar.', 'kruskal.test(list(g1, g2, g3)) or kruskal.test(value ~ group, data = df) reports the tie-corrected H as "Kruskal-Wallis chi-squared".'),
    L('Dunn testi için FSA::dunnTest(deger ~ grup, data = df, method = "bonferroni") kullanılabilir.', 'For the Dunn test use FSA::dunnTest(value ~ group, data = df, method = "bonferroni").'),
  ],
  inputType: 'kSamples',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: L('Otomatik (k = 3, nⱼ ≤ 5 ⇒ kesin)', 'Automatic (k = 3, nⱼ ≤ 5 ⇒ exact)') },
      { value: 'exact', label: L('Kesin dağılım (tablo)', 'Exact distribution (table)') },
      { value: 'chisq', label: L('Ki-kare yaklaşımı', 'Chi-square approximation') },
    ],
    correct: false,
  },
};
