import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'sign',
  name: L('İşaret Testi', 'Sign Test'),
  shortName: L('İşaret testi', 'Sign test'),
  purpose:
    L('Tek bir örneklemin medyanının belirli bir değere eşit olup olmadığını ya da eşleştirilmiş iki ölçüm arasındaki farkların medyanının sıfır olup olmadığını, yalnızca farkların işaretlerini (+/−) kullanarak sınar.', 'Tests whether the median of one sample equals a given value, or whether the median of the differences between paired measurements is zero, using only the signs (+/−) of the differences.'),
  designs: ['one', 'paired'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Tek örneklem t testi / eşleştirilmiş (bağımlı) t testi', 'One-sample t test / paired (dependent) t test'),
  assumptions: [
    L('Gözlemler (bağımlı tasarımda çiftler) birbirinden bağımsızdır.', 'The observations (pairs in a dependent design) are independent of each other.'),
    L('Veri en az sıralayıcı ölçektedir: her gözlem için M₀\'dan büyük/küçük ya da X > Y / X < Y kararı verilebilmelidir.', 'The data are at least ordinal: for each observation one can decide greater/less than M₀, or X > Y / X < Y.'),
    L('Dağılım hakkında başka varsayım yoktur: simetri ve normallik gerekmez.', 'No other assumption about the distribution: symmetry and normality are not needed.'),
    L('Değişken süreklidir; teoride sıfır fark (eşitlik) beklenmez, oluşanlar atılır.', 'The variable is continuous; zero differences (ties) are not expected in theory, and any that occur are dropped.'),
  ],
  sampleSize: {
    rule: L('n, sıfır farklar (eşitlikler) atıldıktan sonra kalan gözlem sayısıdır.', 'n is the number of observations left after dropping zero differences (ties).'),
    small: L('n ≤ 25: S ~ Binom(n, 0,5) kesin dağılımı / binom tablosu kullanılır.', 'n ≤ 25: the exact distribution S ~ Binom(n, 0.5) / binomial table is used.'),
    large: L('n > 25: Binom dağılımına normal yaklaşım, süreklilik düzeltmeli z ile karar verilir.', 'n > 25: the decision uses the normal approximation to the binomial, z with continuity correction.'),
  },
  formulas: [
    { label: L('İşaretler', 'Signs'), tex: L('d_i = X_i - M_0 \\quad \\text{veya} \\quad d_i = X_i - Y_i \\quad\\Rightarrow\\quad +,\\; -', 'd_i = X_i - M_0 \\quad \\text{or} \\quad d_i = X_i - Y_i \\quad\\Rightarrow\\quad +,\; -'), note: L('d_i = 0 olanlar atılır, n azalır.', 'Observations with d_i = 0 are dropped and n decreases.') },
    { label: L('Sayımlar', 'Counts'), tex: 'S^+ = \\#\\{d_i > 0\\}, \\qquad S^- = \\#\\{d_i < 0\\}, \\qquad n = S^+ + S^-' },
    { label: L('Örnekleme dağılımı', 'Sampling distribution'), tex: 'S^+ \\sim \\text{Binom}\\!\\left(n,\\; p = \\tfrac{1}{2}\\right), \\qquad P(S^+ = k) = \\binom{n}{k}\\left(\\tfrac{1}{2}\\right)^{n}' },
    { label: L('Kesin p-değeri', 'Exact p-value'), tex: 'p = P(S \\le k) = \\sum_{i=0}^{k} \\binom{n}{i} \\left(\\tfrac{1}{2}\\right)^{n}', note: L('Çift yönlüde k = min(S⁺, S⁻) ve p iki katına çıkarılır.', 'For two-sided tests k = min(S⁺, S⁻) and p is doubled.') },
    { label: L('Büyük örneklem', 'Large sample'), tex: L('z = \\frac{(k + 0{,}5) - \\frac{n}{2}}{\\frac{\\sqrt{n}}{2}} \\;\\sim\\; N(0,1)', 'z = \\frac{(k + 0.5) - \\frac{n}{2}}{\\frac{\\sqrt{n}}{2}} \;\\sim\; N(0,1)'), note: L('+0,5 süreklilik düzeltmesidir; k küçük olan sayımdır.', '+0.5 is the continuity correction; k is the smaller count.') },
  ],
  hypotheses: {
    'two.sided': {
      verbal: L('H₀: Medyan M₀\'a eşittir (P(+) = P(−) = 0,5). H₁: Medyan M₀\'dan farklıdır.', 'H₀: The median equals M₀ (P(+) = P(−) = 0.5). H₁: The median differs from M₀.'),
      symbolic: 'H_0: M = M_0 \\;\\;(p = 0{,}5) \\qquad H_1: M \\neq M_0',
    },
    less: {
      verbal: L('H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan küçüktür (P(+) < 0,5).', 'H₀: The median equals M₀. H₁: The median is less than M₀ (P(+) < 0.5).'),
      symbolic: 'H_0: M = M_0 \\qquad H_1: M < M_0 \\;\\;(p < 0{,}5)',
    },
    greater: {
      verbal: L('H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan büyüktür (P(+) > 0,5).', 'H₀: The median equals M₀. H₁: The median is greater than M₀ (P(+) > 0.5).'),
      symbolic: 'H_0: M = M_0 \\qquad H_1: M > M_0 \\;\\;(p > 0{,}5)',
    },
  },
  pitfalls: [
    L('Sıfır farkları (eşitlikleri) n\'e katmak: atılır ve n buna göre azalır.', 'Counting zero differences (ties) in n: they are dropped and n is reduced accordingly.'),
    L('Yanlış sayımı test istatistiği yapmak: çift yönlüde küçük olan sayım; H₁: M > M₀ ise S⁻, H₁: M < M₀ ise S⁺ kullanılır.', 'Using the wrong count as the test statistic: two-sided uses the smaller count; for H₁: M > M₀ use S⁻, for H₁: M < M₀ use S⁺.'),
    L('Çift yönlü testte p\'yi iki katına çıkarmayı unutmak.', 'Forgetting to double p in a two-sided test.'),
    L('Binom tablosunda P(X = k) ile P(X ≤ k) sütunlarını karıştırmak: p-değeri birikimli olasılıktır.', 'Mixing up the P(X = k) and P(X ≤ k) columns of the binomial table: the p-value is a cumulative probability.'),
    L('Büyük örneklemde süreklilik düzeltmesini yanlış yöne uygulamak: düzeltme k\'yı n/2\'ye yaklaştırır.', 'Applying the continuity correction in the wrong direction for large samples: the correction moves k towards n/2.'),
    L('Aralıklı veride hep işaret testi kullanmak: dağılım simetrikse Wilcoxon daha güçlüdür, çünkü farkların büyüklüğünü de kullanır.', 'Always using the sign test for interval data: if the distribution is symmetric, Wilcoxon is more powerful because it also uses the size of the differences.'),
  ],
  rNotes: [
    L('R\'da ayrı bir işaret testi fonksiyonu yoktur; binom.test(S⁺, n, p = 0.5) kullanılır.', 'R has no separate sign test function; use binom.test(S⁺, n, p = 0.5).'),
    L('binom.test istatistik olarak S⁺ (\"number of successes\") raporlar; kitaptaki küçük sayımı değil.', 'binom.test reports S⁺ ("number of successes") as the statistic, not the smaller count from the textbook.'),
    L('Normal yaklaşım için prop.test(S⁺, n, p = 0.5, correct = TRUE) aynı süreklilik düzeltmeli z²\'yi ki-kare olarak raporlar.', 'For the normal approximation prop.test(S⁺, n, p = 0.5, correct = TRUE) reports the same continuity-corrected z² as chi-square.'),
    L('BSDA paketindeki SIGN.test() de tek örneklem ve eşleştirilmiş işaret testini doğrudan yapar.', 'SIGN.test() in the BSDA package also runs the one-sample and paired sign test directly.'),
  ],
  inputType: 'oneOrPaired',
};
