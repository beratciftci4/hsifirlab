import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'median',
  name: 'Medyan Testi',
  shortName: 'Medyan testi',
  purpose: 'İki ya da daha fazla bağımsız grubun aynı medyana sahip olup olmadığını, her gruptaki gözlemlerin birleşik medyanın üstünde/altında kalma sayılarını karşılaştırarak sınar.',
  designs: ['independent2', 'k-independent'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Bağımsız t testi / tek yönlü ANOVA',
  assumptions: [
    'Gruplar birbirinden bağımsızdır; grup içi gözlemler de bağımsızdır.',
    'Veri en az sıralayıcı ölçektedir.',
    'Dağılım şekli hakkında varsayım yoktur; aykırı değerlerden etkilenmez.',
  ],
  sampleSize: {
    rule: 'Gözlemler birleşik medyana (M) göre "> M" ve "≤ M" olarak ikiye ayrılır.',
    small: 'İki grupta beklenen frekanslar küçükse (n < 20 ya da E < 5): Fisher kesin testi.',
    large: 'Aksi halde ki-kare testi (2 × 2\'de Yates düzeltmeli, k × 2\'de sd = k − 1).',
  },
  formulas: [
    { label: 'Birleşik medyan', tex: 'M = \\operatorname{medyan}(\\text{tüm gözlemler})' },
    { label: 'Tablo', tex: '\\begin{array}{c|cc} & > M & \\le M \\\\ \\hline \\text{Grup } j & a_j & b_j \\end{array}' },
    { label: 'Test istatistiği', tex: '\\chi^2 = \\sum \\frac{(O - E)^2}{E}, \\qquad sd = k - 1' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Grupların medyanları eşittir. H₁: En az bir grubun medyanı farklıdır.', symbolic: 'H_0: M_1 = \\dots = M_k \\qquad H_1: \\exists\\, i \\neq j:\\; M_i \\neq M_j' },
  },
  pitfalls: [
    'Medyanı her grup için ayrı hesaplamak: TÜM gözlemlerin birleşik medyanı kullanılır.',
    'Medyana eşit değerleri unutmak: burada "≤ M" grubuna katılır (Siegel). Kitabınız farklı bir kural kullanıyorsa sonuç biraz değişebilir.',
    'Küçük örneklemde ki-kare kullanmak: 2 × 2\'de Fisher testi gerekir.',
    'Mann-Whitney yerine gereksiz yere kullanmak: medyan testi yalnızca üstünde/altında bilgisini kullandığı için daha az güçlüdür.',
  ],
  rNotes: [
    'R\'da hazır fonksiyon yoktur; tablo kurulup chisq.test() ya da fisher.test() uygulanır (kod aşağıda üretilir).',
    'Alternatif: RVAideMemoire::mood.medtest() ya da coin::median_test().',
  ],
  inputType: 'kSamples',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: 'Otomatik (küçük örneklem ⇒ Fisher)' },
      { value: 'chisq', label: 'Ki-kare' },
      { value: 'fisher', label: 'Fisher kesin (yalnızca 2 grup)' },
    ],
    correct: '2 grupta Yates süreklilik düzeltmesi',
  },
};
