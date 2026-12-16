import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'kendall',
  name: L('Kendall Tau (τ)', 'Kendall\'s Tau (τ)'),
  shortName: 'Kendall τ',
  purpose: L('İki değişken arasındaki monoton ilişkiyi, gözlem çiftlerinin uyumlu (aynı yönde sıralanan) ve uyumsuz olanlarını sayarak ölçer ve ilişkinin anlamlı olup olmadığını sınar.', 'Measures the monotonic relationship between two variables by counting concordant (ordered in the same direction) and discordant pairs of observations, and tests whether it is significant.'),
  designs: ['association'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Pearson korelasyon katsayısı', 'Pearson correlation coefficient'),
  assumptions: [
    L('Gözlem çiftleri birbirinden bağımsızdır.', 'The observation pairs are independent of each other.'),
    L('İki değişken de en az sıralayıcı ölçektedir.', 'Both variables are at least ordinal.'),
    L('İlişki monotondur; normallik gerekmez.', 'The relationship is monotonic; normality is not required.'),
  ],
  sampleSize: {
    rule: L('n, gözlem çifti sayısıdır.', 'n is the number of observation pairs.'),
    small: L('n < 50 ve eşit değer yoksa: kesin dağılım / kritik τ tablosu.', 'n < 50 and no ties: exact distribution / critical τ table.'),
    large: L('Aksi halde z = S / σ_S normal yaklaşımı (eşit değer düzeltmeli varyansla).', 'Otherwise the normal approximation z = S / σ_S (with a tie-corrected variance).'),
  },
  formulas: [
    { label: L('Uyumlu / uyumsuz çiftler', 'Concordant / discordant pairs'), tex: 'C = \\#\\{i<j: (X_j - X_i)(Y_j - Y_i) > 0\\}, \\qquad D = \\#\\{i<j: (X_j - X_i)(Y_j - Y_i) < 0\\}' },
    { label: L('S istatistiği', 'S statistic'), tex: 'S = C - D' },
    { label: L('Tau-a (eşit değer yoksa)', 'Tau-a (no ties)'), tex: '\\tau = \\frac{S}{n(n-1)/2}' },
    { label: L('Tau-b (eşit değer varsa)', 'Tau-b (with ties)'), tex: '\\tau_b = \\frac{S}{\\sqrt{(n_0 - n_1)(n_0 - n_2)}}, \\quad n_0 = \\tfrac{n(n-1)}{2},\\; n_1 = \\sum \\tfrac{t_i(t_i - 1)}{2},\\; n_2 = \\sum \\tfrac{u_j(u_j - 1)}{2}' },
    { label: L('Büyük örneklem', 'Large sample'), tex: L('z = \\frac{S}{\\sigma_S}, \\qquad \\sigma_S^2 = \\frac{n(n-1)(2n+5)}{18} \\;\\; (\\text{eşit değer yoksa})', 'z = \\frac{S}{\\sigma_S}, \\qquad \\sigma_S^2 = \\frac{n(n-1)(2n+5)}{18} \;\; (\\text{no ties})') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki değişken arasında ilişki yoktur. H₁: İlişki vardır.', 'H₀: There is no relationship between the two variables. H₁: There is a relationship.'), symbolic: 'H_0: \\tau = 0 \\qquad H_1: \\tau \\neq 0' },
    less: { verbal: L('H₀: İlişki yoktur. H₁: Negatif ilişki vardır.', 'H₀: No relationship. H₁: There is a negative relationship.'), symbolic: 'H_0: \\tau = 0 \\qquad H_1: \\tau < 0' },
    greater: { verbal: L('H₀: İlişki yoktur. H₁: Pozitif ilişki vardır.', 'H₀: No relationship. H₁: There is a positive relationship.'), symbolic: 'H_0: \\tau = 0 \\qquad H_1: \\tau > 0' },
  },
  pitfalls: [
    L('Çiftleri X\'e göre sıralamadan saymak: önce X\'e göre sıralanır, sonra her satır için altındaki Y\'ler karşılaştırılır.', 'Counting pairs without sorting by X: first sort by X, then for each row compare the Y values below it.'),
    L('Eşit değerli çiftleri C ya da D\'ye katmak: X veya Y\'de eşitlik olan çiftler ikisine de girmez.', 'Counting tied pairs as C or D: pairs tied in X or Y belong to neither.'),
    L('τ ile rₛ\'yi doğrudan karşılaştırmak: aynı veride |τ| genellikle |rₛ|\'den küçüktür; ölçekleri farklıdır.', 'Comparing τ directly with rₛ: on the same data |τ| is usually smaller than |rₛ|; they are on different scales.'),
    L('Kontrolü atlamak: C + D + (eşit çiftler) = n(n − 1)/2.', 'Skipping the check: C + D + (tied pairs) = n(n − 1)/2.'),
  ],
  rNotes: [
    L('cor.test(x, y, method = "kendall") n < 50 ve eşit değer yokken kesin p verir; aksi halde z yaklaşımı kullanır.', 'cor.test(x, y, method = "kendall") gives an exact p for n < 50 without ties; otherwise it uses the z approximation.'),
    L('R eşit değer varken τ_b raporlar; istatistik olarak kesinde T = C, yaklaşımda z verir.', 'With ties R reports τ_b; as the statistic it gives T = C for the exact test and z for the approximation.'),
  ],
  inputType: 'bivariate',
  controls: {
    methods: [
      { value: 'auto', label: L('Otomatik (n < 50 ve eşitlik yok ⇒ kesin)', 'Automatic (n < 50 and no ties ⇒ exact)') },
      { value: 'exact', label: L('Kesin dağılım', 'Exact distribution') },
      { value: 'normal', label: L('Normal yaklaşım (z)', 'Normal approximation (z)') },
    ],
    correct: false,
  },
};
