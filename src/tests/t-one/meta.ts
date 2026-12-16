import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 't-one',
  name: L('Tek Örneklem ve Eşleştirilmiş t / z Testi', 'One-Sample and Paired t / z Test'),
  shortName: L('t / z testi (tek, eşleştirilmiş)', 't / z test (one-sample, paired)'),
  purpose: L('Bir örneklemin ortalamasının belirli bir değere (μ₀) eşit olup olmadığını ya da eşleştirilmiş iki ölçümün farklarının ortalamasının sıfır olup olmadığını sınar. σ biliniyorsa z, bilinmiyorsa t testi kullanılır.', 'Tests whether the mean of a sample equals a given value (μ₀), or whether the mean of the differences between two paired measurements is zero. Use z if σ is known, t otherwise.'),
  designs: ['one', 'paired'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('Gözlemler (bağımlı tasarımda çiftler) birbirinden bağımsızdır.', 'The observations (pairs in a dependent design) are independent of each other.'),
    L('Veri (ya da farklar) normal dağılır; n ≥ 30 ise merkezi limit teoremi sayesinde bu koşul gevşer.', 'The data (or the differences) are normally distributed; for n ≥ 30 the central limit theorem relaxes this condition.'),
    L('z testi için anakütle standart sapması σ bilinmelidir.', 'For the z test the population standard deviation σ must be known.'),
  ],
  sampleSize: {
    rule: L('Normallik şüpheliyse ve n küçükse Wilcoxon işaret sıralaması ya da işaret testi kullanılır.', 'If normality is doubtful and n is small, use the Wilcoxon signed-rank or the sign test.'),
    small: L('n < 30: normallik varsayımı gerekir; σ bilinmiyorsa t(n − 1).', 'n < 30: normality is required; if σ is unknown, t(n − 1).'),
    large: L('n ≥ 30: ortalamanın dağılımı yaklaşık normaldir; t ve z sonuçları birbirine yaklaşır.', 'n ≥ 30: the mean is approximately normal; t and z results get close.'),
  },
  formulas: [
    { label: L('Ortalama ve standart sapma', 'Mean and standard deviation'), tex: '\\bar x = \\frac{\\sum x_i}{n}, \\qquad s = \\sqrt{\\frac{\\sum (x_i - \\bar x)^2}{n - 1}}' },
    { label: L('t istatistiği (σ bilinmiyor)', 't statistic (σ unknown)'), tex: 't = \\frac{\\bar x - \\mu_0}{s / \\sqrt{n}} \\;\\sim\\; t_{n-1}' },
    { label: L('z istatistiği (σ biliniyor)', 'z statistic (σ known)'), tex: 'z = \\frac{\\bar x - \\mu_0}{\\sigma / \\sqrt{n}} \\;\\sim\\; N(0, 1)' },
    { label: L('Eşleştirilmiş', 'Paired'), tex: 'd_i = x_i - y_i, \\qquad t = \\frac{\\bar d}{s_d / \\sqrt{n}}' },
    { label: L('Güven aralığı', 'Confidence interval'), tex: '\\bar x \\pm t_{\\alpha/2;\\,n-1} \\cdot \\frac{s}{\\sqrt{n}}' },
    { label: L('Etki büyüklüğü', 'Effect size'), tex: 'd = \\frac{\\bar x - \\mu_0}{s}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Ortalama μ₀\'a eşittir. H₁: Ortalama μ₀\'dan farklıdır.', 'H₀: The mean equals μ₀. H₁: The mean differs from μ₀.'), symbolic: 'H_0: \\mu = \\mu_0 \\qquad H_1: \\mu \\neq \\mu_0' },
    less: { verbal: L('H₀: μ = μ₀. H₁: Ortalama μ₀\'dan küçüktür.', 'H₀: μ = μ₀. H₁: The mean is less than μ₀.'), symbolic: 'H_0: \\mu = \\mu_0 \\qquad H_1: \\mu < \\mu_0' },
    greater: { verbal: L('H₀: μ = μ₀. H₁: Ortalama μ₀\'dan büyüktür.', 'H₀: μ = μ₀. H₁: The mean is greater than μ₀.'), symbolic: 'H_0: \\mu = \\mu_0 \\qquad H_1: \\mu > \\mu_0' },
  },
  pitfalls: [
    L('s\'yi n ile bölerek hesaplamak: örneklem standart sapmasında payda n − 1\'dir.', 'Dividing by n when computing s: the sample standard deviation uses n − 1 in the denominator.'),
    L('σ bilinmezken z tablosu kullanmak: s ile hesaplanan istatistik t(n − 1) dağılır.', 'Using the z table when σ is unknown: the statistic computed with s follows t(n − 1).'),
    L('sd\'yi n almak: tek örneklem ve eşleştirilmiş t testinde sd = n − 1.', 'Taking df = n: for the one-sample and paired t test df = n − 1.'),
    L('Eşleştirilmiş veride bağımsız t testi yapmak: önce farklar alınır, sonra tek örneklem t testi uygulanır.', 'Running an independent t test on paired data: first take the differences, then apply the one-sample t test.'),
    L('Farkı ters almak: d = X − Y yönü H₁\'in yönünü belirler.', 'Taking the difference the wrong way: the direction of d = X − Y sets the direction of H₁.'),
  ],
  rNotes: [
    L('t.test(x, mu = mu0) tek örneklem, t.test(x, y, paired = TRUE) eşleştirilmiş t testidir.', 't.test(x, mu = mu0) is the one-sample and t.test(x, y, paired = TRUE) the paired t test.'),
    L('R\'da tabanda z testi yoktur: BSDA::z.test(x, mu = mu0, sigma.x = sigma) ya da formülle hesaplanır.', 'Base R has no z test: use BSDA::z.test(x, mu = mu0, sigma.x = sigma) or the formula.'),
  ],
  parametric: true,
  nonparametricAlternative: L('Wilcoxon işaret sıralaması / işaret testi', 'Wilcoxon signed-rank / sign test'),
  inputType: 'oneOrPaired',
  controls: {
    methods: [
      { value: 't', label: L('t testi (σ bilinmiyor)', 't test (σ unknown)') },
      { value: 'z', label: L('z testi (σ biliniyor)', 'z test (σ known)') },
    ],
    correct: false,
    param: 'mean',
    sigma: true,
  },
};
