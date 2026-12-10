import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'binomial',
  name: 'Binom Testi',
  shortName: 'Binom testi',
  purpose: 'İki kategorili (başarı/başarısızlık) bir değişkende gözlenen başarı oranının, varsayılan bir p₀ oranına eşit olup olmadığını sınar.',
  designs: ['one'],
  scales: ['nominal'],
  parametricAlternative: 'Tek örneklem oran z testi (büyük n)',
  assumptions: [
    'n deneme birbirinden bağımsızdır.',
    'Her denemenin yalnızca iki sonucu vardır (başarı / başarısızlık).',
    'Başarı olasılığı p her denemede aynıdır.',
  ],
  sampleSize: {
    rule: 'Normal yaklaşım için n·p₀ ve n·(1 − p₀) en az 5 olmalıdır.',
    small: 'n ≤ 25 ya da n·p₀ < 5: kesin binom olasılıkları / binom tablosu.',
    large: 'Aksi halde z = (X − np₀) / √(np₀(1 − p₀)), süreklilik düzeltmesiyle.',
  },
  formulas: [
    { label: 'Örnekleme dağılımı', tex: 'X \\sim \\text{Binom}(n, p_0), \\qquad P(X = k) = \\binom{n}{k} p_0^{k} (1 - p_0)^{n-k}' },
    { label: 'Tek yönlü p-değeri', tex: 'p = P(X \\ge x) \\quad \\text{veya} \\quad p = P(X \\le x)' },
    { label: 'Çift yönlü p-değeri', tex: 'p = \\sum_{k:\\, P(k) \\le P(x)} P(k)', note: 'p₀ = 0,5 iken tek yönlü p\'nin iki katına eşittir.' },
    { label: 'Normal yaklaşım', tex: 'z = \\frac{(x \\pm 0{,}5) - n p_0}{\\sqrt{n p_0 (1 - p_0)}}', note: '±0,5 süreklilik düzeltmesi farkı sıfıra yaklaştırır.' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Başarı oranı p₀\'a eşittir. H₁: Başarı oranı p₀\'dan farklıdır.', symbolic: 'H_0: p = p_0 \\qquad H_1: p \\neq p_0' },
    less: { verbal: 'H₀: p = p₀. H₁: Başarı oranı p₀\'dan küçüktür.', symbolic: 'H_0: p = p_0 \\qquad H_1: p < p_0' },
    greater: { verbal: 'H₀: p = p₀. H₁: Başarı oranı p₀\'dan büyüktür.', symbolic: 'H_0: p = p_0 \\qquad H_1: p > p_0' },
  },
  pitfalls: [
    'P(X = x) ile p-değerini karıştırmak: p-değeri gözlenen ve daha uç sonuçların toplam olasılığıdır.',
    'p₀ ≠ 0,5 iken çift yönlü p\'yi tek yönlünün iki katı almak: dağılım simetrik değildir.',
    'Normal yaklaşımı n·p₀ < 5 iken kullanmak.',
    'Başarıyı tanımlamadan yorum yapmak: "başarı" hangi kategori, baştan belirtilmeli.',
  ],
  rNotes: [
    'binom.test(x, n, p = p0) kesin testi yapar; çift yönlü p burada da aynı yöntemle hesaplanır.',
    'Normal yaklaşım için prop.test(x, n, p = p0, correct = TRUE) kullanılır; ki-kare = z² raporlanır.',
  ],
  inputType: 'proportion',
};
