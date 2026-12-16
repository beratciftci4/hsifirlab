import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'levene',
  name: L('Levene Varyans Homojenliği Testi', 'Levene Test for Homogeneity of Variance'),
  shortName: L('Levene (varyans eşitliği)', 'Levene (equal variances)'),
  purpose: L('İki ya da daha fazla bağımsız grubun varyanslarının eşit olup olmadığını sınar. Bağımsız t testi ve ANOVA öncesinde varyans homojenliği varsayımını kontrol etmek için kullanılır; F testine göre normallikten sapmaya çok daha dayanıklıdır.', 'Tests whether the variances of two or more independent groups are equal. Used to check the homogeneity-of-variance assumption before an independent t test or ANOVA; much more robust to non-normality than the F test.'),
  designs: ['independent2', 'k-independent'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('Gruplar bağımsızdır; grup içi gözlemler de bağımsızdır.', 'The groups are independent; observations within groups are also independent.'),
    L('Normallik gerekmez (medyan merkezli Brown-Forsythe sürümü).', 'Normality is not required (median-centred Brown-Forsythe version).'),
  ],
  sampleSize: {
    rule: L('Her grupta en az 2 gözlem gerekir; N = Σ nⱼ.', 'Each group needs at least 2 observations; N = Σ nⱼ.'),
    small: L('Küçük gruplarda gücü düşüktür.', 'Low power for small groups.'),
    large: L('Çok büyük örneklemde önemsiz farklar da anlamlı çıkabilir.', 'With very large samples even trivial differences can be significant.'),
  },
  formulas: [
    { label: L('Mutlak sapmalar', 'Absolute deviations'), tex: 'z_{ij} = |y_{ij} - \\tilde y_j|', note: L('ỹⱼ: j. grubun medyanı (Brown-Forsythe). Orijinal Levene testinde ortalama kullanılır.', 'ỹⱼ: median of group j (Brown-Forsythe). The original Levene test uses the mean.') },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'W = \\frac{(N - k)\\sum_j n_j(\\bar z_j - \\bar z)^2}{(k - 1)\\sum_j \\sum_i (z_{ij} - \\bar z_j)^2} \\;\\sim\\; F_{k-1,\\, N-k}', note: L('zᵢⱼ değerleri üzerinde yapılan tek yönlü ANOVA\'nın F değeridir.', 'It is the F value of a one-way ANOVA on the zᵢⱼ values.') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Grupların varyansları eşittir. H₁: En az bir grubun varyansı farklıdır.', 'H₀: The group variances are equal. H₁: At least one group\'s variance differs.'), symbolic: 'H_0: \\sigma_1^2 = \\dots = \\sigma_k^2 \\qquad H_1: \\exists\\, i \\neq j:\\; \\sigma_i^2 \\neq \\sigma_j^2' },
  },
  pitfalls: [
    L('Varyansları değil standart sapmaları karşılaştırdığını sanmak: aynı hipotezdir ama test sapmaların büyüklükleri üzerinden yapılır.', 'Thinking it compares standard deviations rather than variances: the hypothesis is the same, but the test works with the sizes of the deviations.'),
    L('Normal olmayan veride iki varyans F testini kullanmak: Levene/Brown-Forsythe daha güvenilirdir.', 'Using the two-variance F test on non-normal data: Levene/Brown-Forsythe is more reliable.'),
    L('H₀ reddedilince ANOVA\'yı aynen sürdürmek: Welch ANOVA ya da Kruskal-Wallis düşünülmelidir.', 'Carrying on with ANOVA unchanged when H₀ is rejected: consider Welch\'s ANOVA or Kruskal-Wallis.'),
  ],
  rNotes: [L('car::leveneTest(deger ~ grup, data = df) varsayılan olarak medyan merkezli testi yapar; sonuçlar aynıdır.', 'car::leveneTest(value ~ group, data = df) runs the median-centred test by default; the results are the same.')],
  inputType: 'kSamples',
  controls: { alternative: false, methods: [], correct: false },
};
