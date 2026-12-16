import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'two-proportions',
  name: L('İki Oran z Testi', 'Two-Proportion z Test'),
  shortName: L('İki oran z testi', 'Two-proportion z test'),
  purpose: L('İki bağımsız gruptaki başarı oranlarının (p₁ ve p₂) eşit olup olmadığını normal yaklaşımla sınar. Çift yönlü test, 2 × 2 tabloda ki-kare bağımsızlık testine eşdeğerdir (χ² = z²).', 'Tests with the normal approximation whether the success proportions (p₁ and p₂) in two independent groups are equal. The two-sided test is equivalent to the chi-square test of independence for a 2 × 2 table (χ² = z²).'),
  designs: ['independent2'],
  scales: ['nominal'],
  parametric: true,
  assumptions: [
    L('İki örneklem birbirinden bağımsızdır; gözlemler bağımsızdır.', 'The two samples are independent of each other; the observations are independent.'),
    L('Her gözlem iki kategoriden birine düşer (başarı / başarısızlık).', 'Each observation falls in one of two categories (success / failure).'),
    L('Normal yaklaşım için her grupta beklenen başarı ve başarısızlık sayıları en az 5 olmalıdır: n·p̂ ≥ 5 ve n·(1 − p̂) ≥ 5.', 'For the normal approximation the expected numbers of successes and failures must be at least 5 in each group: n·p̂ ≥ 5 and n·(1 − p̂) ≥ 5.'),
  ],
  sampleSize: {
    rule: L('Birleşik oran p̂ ile her grupta nⱼ·p̂ ≥ 5 ve nⱼ·(1 − p̂) ≥ 5 olmalı.', 'With the pooled proportion p̂, nⱼ·p̂ ≥ 5 and nⱼ·(1 − p̂) ≥ 5 in each group.'),
    small: L('Beklenen sayılar küçükse Fisher kesin testi kullanılır.', 'If the expected counts are small, use Fisher\'s exact test.'),
    large: L('Büyük örneklemde z yaklaşımı güvenilirdir.', 'For large samples the z approximation is reliable.'),
  },
  formulas: [
    { label: L('Örneklem oranları', 'Sample proportions'), tex: '\\hat p_1 = \\frac{x_1}{n_1}, \\qquad \\hat p_2 = \\frac{x_2}{n_2}, \\qquad \\hat p = \\frac{x_1 + x_2}{n_1 + n_2}' },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'z = \\frac{\\hat p_1 - \\hat p_2}{\\sqrt{\\hat p (1 - \\hat p)\\left(\\frac{1}{n_1} + \\frac{1}{n_2}\\right)}} \\;\\sim\\; N(0, 1)', note: L('H₀ altında oranlar eşit olduğundan standart hatada birleşik oran p̂ kullanılır.', 'Since the proportions are equal under H₀, the pooled proportion p̂ is used in the standard error.') },
    { label: L('Güven aralığı (p₁ − p₂)', 'Confidence interval (p₁ − p₂)'), tex: '(\\hat p_1 - \\hat p_2) \\pm z_{\\alpha/2} \\sqrt{\\frac{\\hat p_1 (1 - \\hat p_1)}{n_1} + \\frac{\\hat p_2 (1 - \\hat p_2)}{n_2}}', note: L('Güven aralığında birleşik oran değil, ayrı oranlar kullanılır.', 'The confidence interval uses the separate proportions, not the pooled one.') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki grubun oranları eşittir. H₁: Oranlar farklıdır.', 'H₀: The two group proportions are equal. H₁: The proportions differ.'), symbolic: 'H_0: p_1 = p_2 \\qquad H_1: p_1 \\neq p_2' },
    greater: { verbal: L('H₀: p₁ = p₂. H₁: Birinci grubun oranı daha büyüktür.', 'H₀: p₁ = p₂. H₁: The proportion of group 1 is larger.'), symbolic: 'H_0: p_1 = p_2 \\qquad H_1: p_1 > p_2' },
    less: { verbal: L('H₀: p₁ = p₂. H₁: Birinci grubun oranı daha küçüktür.', 'H₀: p₁ = p₂. H₁: The proportion of group 1 is smaller.'), symbolic: 'H_0: p_1 = p_2 \\qquad H_1: p_1 < p_2' },
  },
  pitfalls: [
    L('Test istatistiğinde birleşik oran yerine ayrı oranları kullanmak (o formül güven aralığı içindir).', 'Using the separate proportions instead of the pooled one in the test statistic (that formula is for the confidence interval).'),
    L('Oranları yüzde olarak yazıp formüle koymak: p̂ 0 ile 1 arasında olmalıdır.', 'Plugging the proportions into the formula as percentages: p̂ must be between 0 and 1.'),
    L('Bağımlı (aynı kişilerde önce-sonra) oranlar için bu testi kullanmak: McNemar testi gerekir.', 'Using this test for dependent proportions (before/after on the same people): the McNemar test is needed.'),
    L('Beklenen sayılar 5\'ten küçükken z yaklaşımına güvenmek.', 'Trusting the z approximation when expected counts are below 5.'),
  ],
  rNotes: [
    L('prop.test(c(x1, x2), c(n1, n2), correct = FALSE) aynı sonucu verir; R z yerine χ² = z² raporlar.', 'prop.test(c(x1, x2), c(n1, n2), correct = FALSE) gives the same result; R reports χ² = z² instead of z.'),
    L('R\'nin varsayılanı correct = TRUE (Yates düzeltmesi); düzeltme seçeneğini işaretlersen sonuçlar R varsayılanıyla aynı olur.', 'R\'s default is correct = TRUE (Yates correction); tick the correction option to match R\'s default.'),
  ],
  inputType: 'twoProportions',
  controls: { methods: [], correct: L('Süreklilik (Yates) düzeltmesi (R varsayılanı)', 'Continuity (Yates) correction (R default)'), altLabels: { 'two.sided': L('Çift yönlü (p₁ ≠ p₂)', 'Two-sided (p₁ ≠ p₂)'), less: L('Sol kuyruk (p₁ < p₂)', 'Left-tailed (p₁ < p₂)'), greater: L('Sağ kuyruk (p₁ > p₂)', 'Right-tailed (p₁ > p₂)') } },
};
