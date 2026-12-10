import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'two-proportions',
  name: 'İki Oran z Testi',
  shortName: 'İki oran z testi',
  purpose: 'İki bağımsız gruptaki başarı oranlarının (p₁ ve p₂) eşit olup olmadığını normal yaklaşımla sınar. Çift yönlü test, 2 × 2 tabloda ki-kare bağımsızlık testine eşdeğerdir (χ² = z²).',
  designs: ['independent2'],
  scales: ['nominal'],
  parametric: true,
  assumptions: [
    'İki örneklem birbirinden bağımsızdır; gözlemler bağımsızdır.',
    'Her gözlem iki kategoriden birine düşer (başarı / başarısızlık).',
    'Normal yaklaşım için her grupta beklenen başarı ve başarısızlık sayıları en az 5 olmalıdır: n·p̂ ≥ 5 ve n·(1 − p̂) ≥ 5.',
  ],
  sampleSize: {
    rule: 'Birleşik oran p̂ ile her grupta nⱼ·p̂ ≥ 5 ve nⱼ·(1 − p̂) ≥ 5 olmalı.',
    small: 'Beklenen sayılar küçükse Fisher kesin testi kullanılır.',
    large: 'Büyük örneklemde z yaklaşımı güvenilirdir.',
  },
  formulas: [
    { label: 'Örneklem oranları', tex: '\\hat p_1 = \\frac{x_1}{n_1}, \\qquad \\hat p_2 = \\frac{x_2}{n_2}, \\qquad \\hat p = \\frac{x_1 + x_2}{n_1 + n_2}' },
    { label: 'Test istatistiği', tex: 'z = \\frac{\\hat p_1 - \\hat p_2}{\\sqrt{\\hat p (1 - \\hat p)\\left(\\frac{1}{n_1} + \\frac{1}{n_2}\\right)}} \\;\\sim\\; N(0, 1)', note: 'H₀ altında oranlar eşit olduğundan standart hatada birleşik oran p̂ kullanılır.' },
    { label: 'Güven aralığı (p₁ − p₂)', tex: '(\\hat p_1 - \\hat p_2) \\pm z_{\\alpha/2} \\sqrt{\\frac{\\hat p_1 (1 - \\hat p_1)}{n_1} + \\frac{\\hat p_2 (1 - \\hat p_2)}{n_2}}', note: 'Güven aralığında birleşik oran değil, ayrı oranlar kullanılır.' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki grubun oranları eşittir. H₁: Oranlar farklıdır.', symbolic: 'H_0: p_1 = p_2 \\qquad H_1: p_1 \\neq p_2' },
    greater: { verbal: 'H₀: p₁ = p₂. H₁: Birinci grubun oranı daha büyüktür.', symbolic: 'H_0: p_1 = p_2 \\qquad H_1: p_1 > p_2' },
    less: { verbal: 'H₀: p₁ = p₂. H₁: Birinci grubun oranı daha küçüktür.', symbolic: 'H_0: p_1 = p_2 \\qquad H_1: p_1 < p_2' },
  },
  pitfalls: [
    'Test istatistiğinde birleşik oran yerine ayrı oranları kullanmak (o formül güven aralığı içindir).',
    'Oranları yüzde olarak yazıp formüle koymak: p̂ 0 ile 1 arasında olmalıdır.',
    'Bağımlı (aynı kişilerde önce-sonra) oranlar için bu testi kullanmak: McNemar testi gerekir.',
    'Beklenen sayılar 5\'ten küçükken z yaklaşımına güvenmek.',
  ],
  rNotes: [
    'prop.test(c(x1, x2), c(n1, n2), correct = FALSE) aynı sonucu verir; R z yerine χ² = z² raporlar.',
    'R\'nin varsayılanı correct = TRUE (Yates düzeltmesi); düzeltme seçeneğini işaretlersen sonuçlar R varsayılanıyla aynı olur.',
  ],
  inputType: 'twoProportions',
  controls: { methods: [], correct: 'Süreklilik (Yates) düzeltmesi (R varsayılanı)', altLabels: { 'two.sided': 'Çift yönlü (p₁ ≠ p₂)', less: 'Sol kuyruk (p₁ < p₂)', greater: 'Sağ kuyruk (p₁ > p₂)' } },
};
