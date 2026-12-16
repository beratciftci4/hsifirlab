import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'binomial',
  name: L('Binom Testi', 'Binomial Test'),
  shortName: L('Binom testi', 'Binomial test'),
  purpose: L('İki kategorili (başarı/başarısızlık) bir değişkende gözlenen başarı oranının, varsayılan bir p₀ oranına eşit olup olmadığını sınar.', 'Tests whether the observed proportion of successes of a two-category (success/failure) variable equals a hypothesised proportion p₀.'),
  designs: ['one'],
  scales: ['nominal'],
  parametricAlternative: L('Tek örneklem oran z testi (büyük n)', 'One-sample proportion z test (large n)'),
  assumptions: [
    L('n deneme birbirinden bağımsızdır.', 'The n trials are independent.'),
    L('Her denemenin yalnızca iki sonucu vardır (başarı / başarısızlık).', 'Each trial has only two outcomes (success / failure).'),
    L('Başarı olasılığı p her denemede aynıdır.', 'The probability of success p is the same in every trial.'),
  ],
  sampleSize: {
    rule: L('Normal yaklaşım için n·p₀ ve n·(1 − p₀) en az 5 olmalıdır.', 'For the normal approximation n·p₀ and n·(1 − p₀) must both be at least 5.'),
    small: L('n ≤ 25 ya da n·p₀ < 5: kesin binom olasılıkları / binom tablosu.', 'n ≤ 25 or n·p₀ < 5: exact binomial probabilities / binomial table.'),
    large: L('Aksi halde z = (X − np₀) / √(np₀(1 − p₀)), süreklilik düzeltmesiyle.', 'Otherwise z = (X − np₀) / √(np₀(1 − p₀)), with continuity correction.'),
  },
  formulas: [
    { label: L('Örnekleme dağılımı', 'Sampling distribution'), tex: 'X \\sim \\text{Binom}(n, p_0), \\qquad P(X = k) = \\binom{n}{k} p_0^{k} (1 - p_0)^{n-k}' },
    { label: L('Tek yönlü p-değeri', 'One-sided p-value'), tex: L('p = P(X \\ge x) \\quad \\text{veya} \\quad p = P(X \\le x)', 'p = P(X \\ge x) \\quad \\text{or} \\quad p = P(X \\le x)') },
    { label: L('Çift yönlü p-değeri', 'Two-sided p-value'), tex: 'p = \\sum_{k:\\, P(k) \\le P(x)} P(k)', note: L('p₀ = 0,5 iken tek yönlü p\'nin iki katına eşittir.', 'When p₀ = 0.5 it equals twice the one-sided p.') },
    { label: L('Normal yaklaşım', 'Normal approximation'), tex: L('z = \\frac{(x \\pm 0{,}5) - n p_0}{\\sqrt{n p_0 (1 - p_0)}}', 'z = \\frac{(x \\pm 0.5) - n p_0}{\\sqrt{n p_0 (1 - p_0)}}'), note: L('±0,5 süreklilik düzeltmesi farkı sıfıra yaklaştırır.', 'The ±0.5 continuity correction moves the difference towards zero.') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Başarı oranı p₀\'a eşittir. H₁: Başarı oranı p₀\'dan farklıdır.', 'H₀: The success proportion equals p₀. H₁: The success proportion differs from p₀.'), symbolic: 'H_0: p = p_0 \\qquad H_1: p \\neq p_0' },
    less: { verbal: L('H₀: p = p₀. H₁: Başarı oranı p₀\'dan küçüktür.', 'H₀: p = p₀. H₁: The success proportion is less than p₀.'), symbolic: 'H_0: p = p_0 \\qquad H_1: p < p_0' },
    greater: { verbal: L('H₀: p = p₀. H₁: Başarı oranı p₀\'dan büyüktür.', 'H₀: p = p₀. H₁: The success proportion is greater than p₀.'), symbolic: 'H_0: p = p_0 \\qquad H_1: p > p_0' },
  },
  pitfalls: [
    L('P(X = x) ile p-değerini karıştırmak: p-değeri gözlenen ve daha uç sonuçların toplam olasılığıdır.', 'Confusing P(X = x) with the p-value: the p-value is the total probability of the observed and more extreme outcomes.'),
    L('p₀ ≠ 0,5 iken çift yönlü p\'yi tek yönlünün iki katı almak: dağılım simetrik değildir.', 'Doubling the one-sided p when p₀ ≠ 0.5: the distribution is not symmetric.'),
    L('Normal yaklaşımı n·p₀ < 5 iken kullanmak.', 'Using the normal approximation when n·p₀ < 5.'),
    L('Başarıyı tanımlamadan yorum yapmak: "başarı" hangi kategori, baştan belirtilmeli.', 'Interpreting without defining success: state up front which category is the "success".'),
  ],
  rNotes: [
    L('binom.test(x, n, p = p0) kesin testi yapar; çift yönlü p burada da aynı yöntemle hesaplanır.', 'binom.test(x, n, p = p0) performs the exact test; the two-sided p is computed the same way.'),
    L('Normal yaklaşım için prop.test(x, n, p = p0, correct = TRUE) kullanılır; ki-kare = z² raporlanır.', 'For the normal approximation use prop.test(x, n, p = p0, correct = TRUE); it reports chi-square = z².'),
  ],
  inputType: 'proportion',
};
