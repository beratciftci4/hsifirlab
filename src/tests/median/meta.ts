import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'median',
  name: L('Medyan Testi', 'Median Test'),
  shortName: L('Medyan testi', 'Median test'),
  purpose: L('İki ya da daha fazla bağımsız grubun aynı medyana sahip olup olmadığını, her gruptaki gözlemlerin birleşik medyanın üstünde/altında kalma sayılarını karşılaştırarak sınar.', 'Tests whether two or more independent groups have the same median by comparing the numbers of observations above/below the combined median in each group.'),
  designs: ['independent2', 'k-independent'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Bağımsız t testi / tek yönlü ANOVA', 'Independent t test / one-way ANOVA'),
  assumptions: [
    L('Gruplar birbirinden bağımsızdır; grup içi gözlemler de bağımsızdır.', 'The groups are independent; observations within groups are also independent.'),
    L('Veri en az sıralayıcı ölçektedir.', 'The data are at least ordinal.'),
    L('Dağılım şekli hakkında varsayım yoktur; aykırı değerlerden etkilenmez.', 'No assumption about the shape of the distribution; not affected by outliers.'),
  ],
  sampleSize: {
    rule: L('Gözlemler birleşik medyana (M) göre "> M" ve "≤ M" olarak ikiye ayrılır.', 'Observations are split into "> M" and "≤ M" by the combined median (M).'),
    small: L('İki grupta beklenen frekanslar küçükse (n < 20 ya da E < 5): Fisher kesin testi.', 'For two groups with small expected frequencies (n < 20 or E < 5): Fisher\'s exact test.'),
    large: L('Aksi halde ki-kare testi (2 × 2\'de Yates düzeltmeli, k × 2\'de sd = k − 1).', 'Otherwise the chi-square test (Yates-corrected for 2 × 2, df = k − 1 for k × 2).'),
  },
  formulas: [
    { label: L('Birleşik medyan', 'Combined median'), tex: L('M = \\operatorname{medyan}(\\text{tüm gözlemler})', 'M = \\operatorname{median}(\\text{all observations})') },
    { label: L('Tablo', 'Table'), tex: L('\\begin{array}{c|cc} & > M & \\le M \\\\ \\hline \\text{Grup } j & a_j & b_j \\end{array}', '\\begin{array}{c|cc} & > M & \\le M \\\\ \\hline \\text{Group } j & a_j & b_j \\end{array}') },
    { label: L('Test istatistiği', 'Test statistic'), tex: '\\chi^2 = \\sum \\frac{(O - E)^2}{E}, \\qquad sd = k - 1' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Grupların medyanları eşittir. H₁: En az bir grubun medyanı farklıdır.', 'H₀: The group medians are equal. H₁: At least one group\'s median differs.'), symbolic: 'H_0: M_1 = \\dots = M_k \\qquad H_1: \\exists\\, i \\neq j:\\; M_i \\neq M_j' },
  },
  pitfalls: [
    L('Medyanı her grup için ayrı hesaplamak: TÜM gözlemlerin birleşik medyanı kullanılır.', 'Computing the median separately for each group: the combined median of ALL observations is used.'),
    L('Medyana eşit değerleri unutmak: burada "≤ M" grubuna katılır (Siegel). Kitabınız farklı bir kural kullanıyorsa sonuç biraz değişebilir.', 'Forgetting values equal to the median: here they go to the "≤ M" group (Siegel). If your textbook uses another rule the result may change slightly.'),
    L('Küçük örneklemde ki-kare kullanmak: 2 × 2\'de Fisher testi gerekir.', 'Using chi-square with a small sample: for 2 × 2 Fisher\'s test is needed.'),
    L('Mann-Whitney yerine gereksiz yere kullanmak: medyan testi yalnızca üstünde/altında bilgisini kullandığı için daha az güçlüdür.', 'Using it needlessly instead of Mann-Whitney: the median test only uses above/below information, so it is less powerful.'),
  ],
  rNotes: [
    L('R\'da hazır fonksiyon yoktur; tablo kurulup chisq.test() ya da fisher.test() uygulanır (kod aşağıda üretilir).', 'R has no ready-made function; build the table and apply chisq.test() or fisher.test() (the code is generated below).'),
    L('Alternatif: RVAideMemoire::mood.medtest() ya da coin::median_test().', 'Alternative: RVAideMemoire::mood.medtest() or coin::median_test().'),
  ],
  inputType: 'kSamples',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: L('Otomatik (küçük örneklem ⇒ Fisher)', 'Automatic (small sample ⇒ Fisher)') },
      { value: 'chisq', label: L('Ki-kare', 'Chi-square') },
      { value: 'fisher', label: L('Fisher kesin (yalnızca 2 grup)', 'Fisher\'s exact (2 groups only)') },
    ],
    correct: L('2 grupta Yates süreklilik düzeltmesi', 'Yates continuity correction for 2 groups'),
  },
};
