import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'levene',
  name: 'Levene Varyans Homojenliği Testi',
  shortName: 'Levene (varyans eşitliği)',
  purpose: 'İki ya da daha fazla bağımsız grubun varyanslarının eşit olup olmadığını sınar. Bağımsız t testi ve ANOVA öncesinde varyans homojenliği varsayımını kontrol etmek için kullanılır; F testine göre normallikten sapmaya çok daha dayanıklıdır.',
  designs: ['independent2', 'k-independent'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'Gruplar bağımsızdır; grup içi gözlemler de bağımsızdır.',
    'Normallik gerekmez (medyan merkezli Brown-Forsythe sürümü).',
  ],
  sampleSize: {
    rule: 'Her grupta en az 2 gözlem gerekir; N = Σ nⱼ.',
    small: 'Küçük gruplarda gücü düşüktür.',
    large: 'Çok büyük örneklemde önemsiz farklar da anlamlı çıkabilir.',
  },
  formulas: [
    { label: 'Mutlak sapmalar', tex: 'z_{ij} = |y_{ij} - \\tilde y_j|', note: 'ỹⱼ: j. grubun medyanı (Brown-Forsythe). Orijinal Levene testinde ortalama kullanılır.' },
    { label: 'Test istatistiği', tex: 'W = \\frac{(N - k)\\sum_j n_j(\\bar z_j - \\bar z)^2}{(k - 1)\\sum_j \\sum_i (z_{ij} - \\bar z_j)^2} \\;\\sim\\; F_{k-1,\\, N-k}', note: 'zᵢⱼ değerleri üzerinde yapılan tek yönlü ANOVA\'nın F değeridir.' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Grupların varyansları eşittir. H₁: En az bir grubun varyansı farklıdır.', symbolic: 'H_0: \\sigma_1^2 = \\dots = \\sigma_k^2 \\qquad H_1: \\exists\\, i \\neq j:\\; \\sigma_i^2 \\neq \\sigma_j^2' },
  },
  pitfalls: [
    'Varyansları değil standart sapmaları karşılaştırdığını sanmak: aynı hipotezdir ama test sapmaların büyüklükleri üzerinden yapılır.',
    'Normal olmayan veride iki varyans F testini kullanmak: Levene/Brown-Forsythe daha güvenilirdir.',
    'H₀ reddedilince ANOVA\'yı aynen sürdürmek: Welch ANOVA ya da Kruskal-Wallis düşünülmelidir.',
  ],
  rNotes: ['car::leveneTest(deger ~ grup, data = df) varsayılan olarak medyan merkezli testi yapar; sonuçlar aynıdır.'],
  inputType: 'kSamples',
  controls: { alternative: false, methods: [], correct: false },
};
