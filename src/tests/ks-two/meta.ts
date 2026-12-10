import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'ks-two',
  name: 'İki Örneklem Kolmogorov-Smirnov Testi',
  shortName: 'Kolmogorov-Smirnov (iki örneklem)',
  purpose: 'İki bağımsız örneklemin aynı sürekli dağılımdan gelip gelmediğini (konum, yayılım ve şekil farkının tümünü), iki örneklem dağılım fonksiyonu arasındaki en büyük farkla sınar.',
  designs: ['independent2'],
  scales: ['ordinal', 'interval', 'ratio'],
  assumptions: [
    'İki örneklem bağımsızdır; grup içi gözlemler de bağımsızdır.',
    'Değişken süreklidir; eşit değer olmamalıdır.',
  ],
  sampleSize: {
    rule: 'm ve n iki grubun gözlem sayılarıdır.',
    small: 'Küçük m, n: kesin dağılım / kritik D tablosu.',
    large: 'Büyük örneklemde α = 0,05 için D_kritik ≈ 1,36 · √((m + n) / (m n)).',
  },
  formulas: [
    { label: 'Örneklem dağılım fonksiyonları', tex: 'S_m(x) = \\frac{\\#\\{X_i \\le x\\}}{m}, \\qquad S_n(x) = \\frac{\\#\\{Y_j \\le x\\}}{n}' },
    { label: 'Test istatistiği', tex: 'D = \\max_x |S_m(x) - S_n(x)|' },
    { label: 'Büyük örneklem', tex: 'P(D \\ge d) \\approx 1 - K\\!\\left(\\sqrt{\\tfrac{m n}{m + n}}\\; d\\right)' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki örneklem aynı dağılımdan gelir. H₁: Dağılımlar farklıdır.', symbolic: 'H_0: F_X(x) = F_Y(x) \\;\\; \\forall x \\qquad H_1: \\exists\\, x: F_X(x) \\neq F_Y(x)' },
    greater: { verbal: 'H₀: Dağılımlar aynıdır. H₁: X\'in dağılım fonksiyonu Y\'ninkinin üstündedir (X değerleri daha küçük eğilimli).', symbolic: 'H_0: F_X = F_Y \\qquad H_1: F_X(x) > F_Y(x)' },
    less: { verbal: 'H₀: Dağılımlar aynıdır. H₁: X\'in dağılım fonksiyonu Y\'ninkinin altındadır (X değerleri daha büyük eğilimli).', symbolic: 'H_0: F_X = F_Y \\qquad H_1: F_X(x) < F_Y(x)' },
  },
  pitfalls: [
    'Farkı yalnızca gözlem noktalarının bir kısmında hesaplamak: iki örneklemin TÜM değerlerinde S_m − S_n hesaplanır.',
    '"greater" yönünü karıştırmak: F_X\'in üstte olması X değerlerinin daha KÜÇÜK olduğu anlamına gelir.',
    'Yalnızca konum farkıyla ilgilenirken KS kullanmak: Mann-Whitney konum farkına daha duyarlıdır.',
  ],
  rNotes: [
    'ks.test(x, y) iki örneklem testini yapar; m · n < 10000 ve eşit değer yoksa kesin p verir.',
    'alternative = "greater": F_X > F_Y (X daha küçük eğilimli).',
  ],
  inputType: 'twoSamples',
  controls: {
    methods: [
      { value: 'auto', label: 'Otomatik (m·n < 10000 ve eşitlik yok ⇒ kesin)' },
      { value: 'exact', label: 'Kesin dağılım' },
      { value: 'normal', label: 'Asimptotik (büyük örneklem)' },
    ],
    correct: false,
    altLabels: { 'two.sided': 'Çift yönlü (dağılımlar farklı)', greater: 'D⁺: 1. grup daha küçük (F_X > F_Y)', less: 'D⁻: 1. grup daha büyük (F_X < F_Y)' },
  },
};
