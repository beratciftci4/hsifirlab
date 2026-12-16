import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'ks-one',
  name: L('Kolmogorov-Smirnov Tek Örneklem Testi', 'One-Sample Kolmogorov-Smirnov Test'),
  shortName: L('Kolmogorov-Smirnov (tek örneklem)', 'Kolmogorov-Smirnov (one-sample)'),
  purpose: L('Bir örneklemin, parametreleri tamamen belirlenmiş sürekli bir dağılımdan (ör. N(50, 10²)) gelip gelmediğini, örneklem ve teorik birikimli dağılım fonksiyonları arasındaki en büyük farkla sınar.', 'Tests whether a sample comes from a fully specified continuous distribution (e.g. N(50, 10²)) using the largest difference between the sample and theoretical cumulative distribution functions.'),
  designs: ['one'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('Gözlemler bağımsızdır ve sürekli bir değişkene aittir.', 'The observations are independent and belong to a continuous variable.'),
    L('Teorik dağılımın parametreleri (μ, σ vb.) veriden değil, önceden belirlenmiştir.', 'The parameters of the theoretical distribution (μ, σ etc.) are specified in advance, not estimated from the data.'),
    L('Eşit değer olmamalıdır (sürekli dağılım).', 'There should be no ties (continuous distribution).'),
  ],
  sampleSize: {
    rule: L('Sınıflama gerektirmez; küçük örneklemde de kullanılabilir.', 'No grouping is needed; it can be used with small samples too.'),
    small: L('n küçükse kesin D dağılımı / kritik D tablosu.', 'For small n: the exact D distribution / critical D table.'),
    large: L('n > 35 için α = 0,05\'te D_kritik ≈ 1,36 / √n (çift yönlü).', 'For n > 35 at α = 0.05, D_crit ≈ 1.36 / √n (two-sided).'),
  },
  formulas: [
    { label: L('Örneklem dağılım fonksiyonu', 'Empirical distribution function'), tex: 'S_n(x) = \\frac{\\#\\{X_i \\le x\\}}{n}' },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'D = \\max_x |S_n(x) - F_0(x)| = \\max(D^+, D^-)' },
    { label: L('Hesap kolaylığı', 'Computational shortcut'), tex: 'D^+ = \\max_i \\left(\\frac{i}{n} - F_0(x_{(i)})\\right), \\qquad D^- = \\max_i \\left(F_0(x_{(i)}) - \\frac{i-1}{n}\\right)', note: L('Sıralı gözlemlerde basamağın hem üstü hem altı kontrol edilir.', 'For the ordered observations both the top and the bottom of each step are checked.') },
    { label: L('Büyük örneklem', 'Large sample'), tex: 'P(\\sqrt{n}\\,D \\le x) \\to 1 - 2\\sum_{k=1}^{\\infty} (-1)^{k-1} e^{-2k^2x^2}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Veri F₀ dağılımından gelir. H₁: Veri F₀ dağılımından gelmez.', 'H₀: The data come from distribution F₀. H₁: The data do not come from F₀.'), symbolic: 'H_0: F(x) = F_0(x) \\;\\; \\forall x \\qquad H_1: \\exists\\, x: F(x) \\neq F_0(x)' },
    greater: { verbal: L('H₀: F = F₀. H₁: Örneklemin dağılım fonksiyonu F₀\'ın üstündedir (değerler daha küçük eğilimli).', 'H₀: F = F₀. H₁: The sample distribution function lies above F₀ (values tend to be smaller).'), symbolic: 'H_0: F = F_0 \\qquad H_1: F(x) > F_0(x)' },
    less: { verbal: L('H₀: F = F₀. H₁: Örneklemin dağılım fonksiyonu F₀\'ın altındadır (değerler daha büyük eğilimli).', 'H₀: F = F₀. H₁: The sample distribution function lies below F₀ (values tend to be larger).'), symbolic: 'H_0: F = F_0 \\qquad H_1: F(x) < F_0(x)' },
  },
  pitfalls: [
    L('Parametreleri veriden tahmin edip KS tablosunu kullanmak: test çok tutucu olur; normallik için Lilliefors ya da Shapiro-Wilk kullanılır.', 'Estimating the parameters from the data and using the KS table: the test becomes very conservative; for normality use Lilliefors or Shapiro-Wilk.'),
    L('Yalnızca i/n − F₀ farkına bakmak: basamağın alt ucu (F₀ − (i − 1)/n) da kontrol edilmelidir.', 'Looking only at i/n − F₀: the lower end of the step (F₀ − (i − 1)/n) must also be checked.'),
    L('Kesikli ya da eşit değerli veride kullanmak: kesin dağılım geçerli değildir.', 'Using it on discrete or tied data: the exact distribution is not valid.'),
    L('Ret bölgesini yanlış kurmak: büyük D, H₀\'ı reddettirir (D ≥ D_tablo).', 'Setting up the rejection region wrongly: a large D rejects H₀ (D ≥ D_table).'),
  ],
  rNotes: [
    L('ks.test(x, "pnorm", mean = 50, sd = 10) tek örneklem testini yapar; n < 100 ve eşit değer yoksa kesin p verir.', 'ks.test(x, "pnorm", mean = 50, sd = 10) runs the one-sample test; for n < 100 without ties it gives an exact p.'),
    L('alternative = "greater" D⁺ (örneklem dağılım fonksiyonu F₀\'ın üstünde), "less" D⁻ demektir.', 'alternative = "greater" means D⁺ (sample distribution function above F₀), "less" means D⁻.'),
    L('Parametreler veriden tahmin ediliyorsa: nortest::lillie.test(x) (normallik için).', 'If the parameters are estimated from the data: nortest::lillie.test(x) (for normality).'),
  ],
  inputType: 'distribution',
  controls: {
    methods: [
      { value: 'auto', label: L('Otomatik (n < 100 ve eşitlik yok ⇒ kesin)', 'Automatic (n < 100 and no ties ⇒ exact)') },
      { value: 'exact', label: L('Kesin dağılım', 'Exact distribution') },
      { value: 'normal', label: L('Asimptotik (büyük n)', 'Asymptotic (large n)') },
    ],
    correct: false,
  },
};
