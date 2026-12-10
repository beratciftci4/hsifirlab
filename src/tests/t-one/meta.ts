import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 't-one',
  name: 'Tek Örneklem ve Eşleştirilmiş t / z Testi',
  shortName: 't / z testi (tek, eşleştirilmiş)',
  purpose: 'Bir örneklemin ortalamasının belirli bir değere (μ₀) eşit olup olmadığını ya da eşleştirilmiş iki ölçümün farklarının ortalamasının sıfır olup olmadığını sınar. σ biliniyorsa z, bilinmiyorsa t testi kullanılır.',
  designs: ['one', 'paired'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'Gözlemler (bağımlı tasarımda çiftler) birbirinden bağımsızdır.',
    'Veri (ya da farklar) normal dağılır; n ≥ 30 ise merkezi limit teoremi sayesinde bu koşul gevşer.',
    'z testi için anakütle standart sapması σ bilinmelidir.',
  ],
  sampleSize: {
    rule: 'Normallik şüpheliyse ve n küçükse Wilcoxon işaret sıralaması ya da işaret testi kullanılır.',
    small: 'n < 30: normallik varsayımı gerekir; σ bilinmiyorsa t(n − 1).',
    large: 'n ≥ 30: ortalamanın dağılımı yaklaşık normaldir; t ve z sonuçları birbirine yaklaşır.',
  },
  formulas: [
    { label: 'Ortalama ve standart sapma', tex: '\\bar x = \\frac{\\sum x_i}{n}, \\qquad s = \\sqrt{\\frac{\\sum (x_i - \\bar x)^2}{n - 1}}' },
    { label: 't istatistiği (σ bilinmiyor)', tex: 't = \\frac{\\bar x - \\mu_0}{s / \\sqrt{n}} \\;\\sim\\; t_{n-1}' },
    { label: 'z istatistiği (σ biliniyor)', tex: 'z = \\frac{\\bar x - \\mu_0}{\\sigma / \\sqrt{n}} \\;\\sim\\; N(0, 1)' },
    { label: 'Eşleştirilmiş', tex: 'd_i = x_i - y_i, \\qquad t = \\frac{\\bar d}{s_d / \\sqrt{n}}' },
    { label: 'Güven aralığı', tex: '\\bar x \\pm t_{\\alpha/2;\\,n-1} \\cdot \\frac{s}{\\sqrt{n}}' },
    { label: 'Etki büyüklüğü', tex: 'd = \\frac{\\bar x - \\mu_0}{s}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Ortalama μ₀\'a eşittir. H₁: Ortalama μ₀\'dan farklıdır.', symbolic: 'H_0: \\mu = \\mu_0 \\qquad H_1: \\mu \\neq \\mu_0' },
    less: { verbal: 'H₀: μ = μ₀. H₁: Ortalama μ₀\'dan küçüktür.', symbolic: 'H_0: \\mu = \\mu_0 \\qquad H_1: \\mu < \\mu_0' },
    greater: { verbal: 'H₀: μ = μ₀. H₁: Ortalama μ₀\'dan büyüktür.', symbolic: 'H_0: \\mu = \\mu_0 \\qquad H_1: \\mu > \\mu_0' },
  },
  pitfalls: [
    's\'yi n ile bölerek hesaplamak: örneklem standart sapmasında payda n − 1\'dir.',
    'σ bilinmezken z tablosu kullanmak: s ile hesaplanan istatistik t(n − 1) dağılır.',
    'sd\'yi n almak: tek örneklem ve eşleştirilmiş t testinde sd = n − 1.',
    'Eşleştirilmiş veride bağımsız t testi yapmak: önce farklar alınır, sonra tek örneklem t testi uygulanır.',
    'Farkı ters almak: d = X − Y yönü H₁\'in yönünü belirler.',
  ],
  rNotes: [
    't.test(x, mu = mu0) tek örneklem, t.test(x, y, paired = TRUE) eşleştirilmiş t testidir.',
    'R\'da tabanda z testi yoktur: BSDA::z.test(x, mu = mu0, sigma.x = sigma) ya da formülle hesaplanır.',
  ],
  parametric: true,
  nonparametricAlternative: 'Wilcoxon işaret sıralaması / işaret testi',
  inputType: 'oneOrPaired',
  controls: {
    methods: [
      { value: 't', label: 't testi (σ bilinmiyor)' },
      { value: 'z', label: 'z testi (σ biliniyor)' },
    ],
    correct: false,
    param: 'mean',
    sigma: true,
  },
};
