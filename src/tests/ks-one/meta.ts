import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'ks-one',
  name: 'Kolmogorov-Smirnov Tek Örneklem Testi',
  shortName: 'Kolmogorov-Smirnov (tek örneklem)',
  purpose: 'Bir örneklemin, parametreleri tamamen belirlenmiş sürekli bir dağılımdan (ör. N(50, 10²)) gelip gelmediğini, örneklem ve teorik birikimli dağılım fonksiyonları arasındaki en büyük farkla sınar.',
  designs: ['one'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'Gözlemler bağımsızdır ve sürekli bir değişkene aittir.',
    'Teorik dağılımın parametreleri (μ, σ vb.) veriden değil, önceden belirlenmiştir.',
    'Eşit değer olmamalıdır (sürekli dağılım).',
  ],
  sampleSize: {
    rule: 'Sınıflama gerektirmez; küçük örneklemde de kullanılabilir.',
    small: 'n küçükse kesin D dağılımı / kritik D tablosu.',
    large: 'n > 35 için α = 0,05\'te D_kritik ≈ 1,36 / √n (çift yönlü).',
  },
  formulas: [
    { label: 'Örneklem dağılım fonksiyonu', tex: 'S_n(x) = \\frac{\\#\\{X_i \\le x\\}}{n}' },
    { label: 'Test istatistiği', tex: 'D = \\max_x |S_n(x) - F_0(x)| = \\max(D^+, D^-)' },
    { label: 'Hesap kolaylığı', tex: 'D^+ = \\max_i \\left(\\frac{i}{n} - F_0(x_{(i)})\\right), \\qquad D^- = \\max_i \\left(F_0(x_{(i)}) - \\frac{i-1}{n}\\right)', note: 'Sıralı gözlemlerde basamağın hem üstü hem altı kontrol edilir.' },
    { label: 'Büyük örneklem', tex: 'P(\\sqrt{n}\\,D \\le x) \\to 1 - 2\\sum_{k=1}^{\\infty} (-1)^{k-1} e^{-2k^2x^2}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Veri F₀ dağılımından gelir. H₁: Veri F₀ dağılımından gelmez.', symbolic: 'H_0: F(x) = F_0(x) \\;\\; \\forall x \\qquad H_1: \\exists\\, x: F(x) \\neq F_0(x)' },
    greater: { verbal: 'H₀: F = F₀. H₁: Örneklemin dağılım fonksiyonu F₀\'ın üstündedir (değerler daha küçük eğilimli).', symbolic: 'H_0: F = F_0 \\qquad H_1: F(x) > F_0(x)' },
    less: { verbal: 'H₀: F = F₀. H₁: Örneklemin dağılım fonksiyonu F₀\'ın altındadır (değerler daha büyük eğilimli).', symbolic: 'H_0: F = F_0 \\qquad H_1: F(x) < F_0(x)' },
  },
  pitfalls: [
    'Parametreleri veriden tahmin edip KS tablosunu kullanmak: test çok tutucu olur; normallik için Lilliefors ya da Shapiro-Wilk kullanılır.',
    'Yalnızca i/n − F₀ farkına bakmak: basamağın alt ucu (F₀ − (i − 1)/n) da kontrol edilmelidir.',
    'Kesikli ya da eşit değerli veride kullanmak: kesin dağılım geçerli değildir.',
    'Ret bölgesini yanlış kurmak: büyük D, H₀\'ı reddettirir (D ≥ D_tablo).',
  ],
  rNotes: [
    'ks.test(x, "pnorm", mean = 50, sd = 10) tek örneklem testini yapar; n < 100 ve eşit değer yoksa kesin p verir.',
    'alternative = "greater" D⁺ (örneklem dağılım fonksiyonu F₀\'ın üstünde), "less" D⁻ demektir.',
    'Parametreler veriden tahmin ediliyorsa: nortest::lillie.test(x) (normallik için).',
  ],
  inputType: 'distribution',
  controls: {
    methods: [
      { value: 'auto', label: 'Otomatik (n < 100 ve eşitlik yok ⇒ kesin)' },
      { value: 'exact', label: 'Kesin dağılım' },
      { value: 'normal', label: 'Asimptotik (büyük n)' },
    ],
    correct: false,
  },
};
