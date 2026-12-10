import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'kendall',
  name: 'Kendall Tau (τ)',
  shortName: 'Kendall τ',
  purpose: 'İki değişken arasındaki monoton ilişkiyi, gözlem çiftlerinin uyumlu (aynı yönde sıralanan) ve uyumsuz olanlarını sayarak ölçer ve ilişkinin anlamlı olup olmadığını sınar.',
  designs: ['association'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Pearson korelasyon katsayısı',
  assumptions: [
    'Gözlem çiftleri birbirinden bağımsızdır.',
    'İki değişken de en az sıralayıcı ölçektedir.',
    'İlişki monotondur; normallik gerekmez.',
  ],
  sampleSize: {
    rule: 'n, gözlem çifti sayısıdır.',
    small: 'n < 50 ve eşit değer yoksa: kesin dağılım / kritik τ tablosu.',
    large: 'Aksi halde z = S / σ_S normal yaklaşımı (eşit değer düzeltmeli varyansla).',
  },
  formulas: [
    { label: 'Uyumlu / uyumsuz çiftler', tex: 'C = \\#\\{i<j: (X_j - X_i)(Y_j - Y_i) > 0\\}, \\qquad D = \\#\\{i<j: (X_j - X_i)(Y_j - Y_i) < 0\\}' },
    { label: 'S istatistiği', tex: 'S = C - D' },
    { label: 'Tau-a (eşit değer yoksa)', tex: '\\tau = \\frac{S}{n(n-1)/2}' },
    { label: 'Tau-b (eşit değer varsa)', tex: '\\tau_b = \\frac{S}{\\sqrt{(n_0 - n_1)(n_0 - n_2)}}, \\quad n_0 = \\tfrac{n(n-1)}{2},\\; n_1 = \\sum \\tfrac{t_i(t_i - 1)}{2},\\; n_2 = \\sum \\tfrac{u_j(u_j - 1)}{2}' },
    { label: 'Büyük örneklem', tex: 'z = \\frac{S}{\\sigma_S}, \\qquad \\sigma_S^2 = \\frac{n(n-1)(2n+5)}{18} \\;\\; (\\text{eşit değer yoksa})' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki değişken arasında ilişki yoktur. H₁: İlişki vardır.', symbolic: 'H_0: \\tau = 0 \\qquad H_1: \\tau \\neq 0' },
    less: { verbal: 'H₀: İlişki yoktur. H₁: Negatif ilişki vardır.', symbolic: 'H_0: \\tau = 0 \\qquad H_1: \\tau < 0' },
    greater: { verbal: 'H₀: İlişki yoktur. H₁: Pozitif ilişki vardır.', symbolic: 'H_0: \\tau = 0 \\qquad H_1: \\tau > 0' },
  },
  pitfalls: [
    'Çiftleri X\'e göre sıralamadan saymak: önce X\'e göre sıralanır, sonra her satır için altındaki Y\'ler karşılaştırılır.',
    'Eşit değerli çiftleri C ya da D\'ye katmak: X veya Y\'de eşitlik olan çiftler ikisine de girmez.',
    'τ ile rₛ\'yi doğrudan karşılaştırmak: aynı veride |τ| genellikle |rₛ|\'den küçüktür; ölçekleri farklıdır.',
    'Kontrolü atlamak: C + D + (eşit çiftler) = n(n − 1)/2.',
  ],
  rNotes: [
    'cor.test(x, y, method = "kendall") n < 50 ve eşit değer yokken kesin p verir; aksi halde z yaklaşımı kullanır.',
    'R eşit değer varken τ_b raporlar; istatistik olarak kesinde T = C, yaklaşımda z verir.',
  ],
  inputType: 'bivariate',
  controls: {
    methods: [
      { value: 'auto', label: 'Otomatik (n < 50 ve eşitlik yok ⇒ kesin)' },
      { value: 'exact', label: 'Kesin dağılım' },
      { value: 'normal', label: 'Normal yaklaşım (z)' },
    ],
    correct: false,
  },
};
