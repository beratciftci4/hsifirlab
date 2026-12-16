import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'ks-two',
  name: L('İki Örneklem Kolmogorov-Smirnov Testi', 'Two-Sample Kolmogorov-Smirnov Test'),
  shortName: L('Kolmogorov-Smirnov (iki örneklem)', 'Kolmogorov-Smirnov (two-sample)'),
  purpose: L('İki bağımsız örneklemin aynı sürekli dağılımdan gelip gelmediğini (konum, yayılım ve şekil farkının tümünü), iki örneklem dağılım fonksiyonu arasındaki en büyük farkla sınar.', 'Tests whether two independent samples come from the same continuous distribution (any difference in location, spread and shape) using the largest difference between the two empirical distribution functions.'),
  designs: ['independent2'],
  scales: ['ordinal', 'interval', 'ratio'],
  assumptions: [
    L('İki örneklem bağımsızdır; grup içi gözlemler de bağımsızdır.', 'The two samples are independent; observations within groups are also independent.'),
    L('Değişken süreklidir; eşit değer olmamalıdır.', 'The variable is continuous; there should be no ties.'),
  ],
  sampleSize: {
    rule: L('m ve n iki grubun gözlem sayılarıdır.', 'm and n are the group sizes.'),
    small: L('Küçük m, n: kesin dağılım / kritik D tablosu.', 'Small m, n: the exact distribution / critical D table.'),
    large: L('Büyük örneklemde α = 0,05 için D_kritik ≈ 1,36 · √((m + n) / (m n)).', 'For large samples at α = 0.05, D_crit ≈ 1.36 · √((m + n) / (m n)).'),
  },
  formulas: [
    { label: L('Örneklem dağılım fonksiyonları', 'Empirical distribution functions'), tex: 'S_m(x) = \\frac{\\#\\{X_i \\le x\\}}{m}, \\qquad S_n(x) = \\frac{\\#\\{Y_j \\le x\\}}{n}' },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'D = \\max_x |S_m(x) - S_n(x)|' },
    { label: L('Büyük örneklem', 'Large sample'), tex: 'P(D \\ge d) \\approx 1 - K\\!\\left(\\sqrt{\\tfrac{m n}{m + n}}\\; d\\right)' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki örneklem aynı dağılımdan gelir. H₁: Dağılımlar farklıdır.', 'H₀: The two samples come from the same distribution. H₁: The distributions differ.'), symbolic: 'H_0: F_X(x) = F_Y(x) \\;\\; \\forall x \\qquad H_1: \\exists\\, x: F_X(x) \\neq F_Y(x)' },
    greater: { verbal: L('H₀: Dağılımlar aynıdır. H₁: X\'in dağılım fonksiyonu Y\'ninkinin üstündedir (X değerleri daha küçük eğilimli).', 'H₀: The distributions are the same. H₁: The distribution function of X lies above that of Y (X values tend to be smaller).'), symbolic: 'H_0: F_X = F_Y \\qquad H_1: F_X(x) > F_Y(x)' },
    less: { verbal: L('H₀: Dağılımlar aynıdır. H₁: X\'in dağılım fonksiyonu Y\'ninkinin altındadır (X değerleri daha büyük eğilimli).', 'H₀: The distributions are the same. H₁: The distribution function of X lies below that of Y (X values tend to be larger).'), symbolic: 'H_0: F_X = F_Y \\qquad H_1: F_X(x) < F_Y(x)' },
  },
  pitfalls: [
    L('Farkı yalnızca gözlem noktalarının bir kısmında hesaplamak: iki örneklemin TÜM değerlerinde S_m − S_n hesaplanır.', 'Computing the difference at only some of the observation points: S_m − S_n is computed at ALL values of both samples.'),
    L('"greater" yönünü karıştırmak: F_X\'in üstte olması X değerlerinin daha KÜÇÜK olduğu anlamına gelir.', 'Mixing up the "greater" direction: F_X lying above means the X values are SMALLER.'),
    L('Yalnızca konum farkıyla ilgilenirken KS kullanmak: Mann-Whitney konum farkına daha duyarlıdır.', 'Using KS when only the location difference matters: Mann-Whitney is more sensitive to location.'),
  ],
  rNotes: [
    L('ks.test(x, y) iki örneklem testini yapar; m · n < 10000 ve eşit değer yoksa kesin p verir.', 'ks.test(x, y) runs the two-sample test; for m · n < 10000 without ties it gives an exact p.'),
    L('alternative = "greater": F_X > F_Y (X daha küçük eğilimli).', 'alternative = "greater": F_X > F_Y (X tends to be smaller).'),
  ],
  inputType: 'twoSamples',
  controls: {
    methods: [
      { value: 'auto', label: L('Otomatik (m·n < 10000 ve eşitlik yok ⇒ kesin)', 'Automatic (m·n < 10000 and no ties ⇒ exact)') },
      { value: 'exact', label: L('Kesin dağılım', 'Exact distribution') },
      { value: 'normal', label: L('Asimptotik (büyük örneklem)', 'Asymptotic (large sample)') },
    ],
    correct: false,
    altLabels: { 'two.sided': L('Çift yönlü (dağılımlar farklı)', 'Two-sided (distributions differ)'), greater: L('D⁺: 1. grup daha küçük (F_X > F_Y)', 'D⁺: group 1 smaller (F_X > F_Y)'), less: L('D⁻: 1. grup daha büyük (F_X < F_Y)', 'D⁻: group 1 larger (F_X < F_Y)') },
  },
};
