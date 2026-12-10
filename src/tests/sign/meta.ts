import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'sign',
  name: 'İşaret Testi',
  shortName: 'İşaret testi',
  purpose:
    'Tek bir örneklemin medyanının belirli bir değere eşit olup olmadığını ya da eşleştirilmiş iki ölçüm arasındaki farkların medyanının sıfır olup olmadığını, yalnızca farkların işaretlerini (+/−) kullanarak sınar.',
  designs: ['one', 'paired'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Tek örneklem t testi / eşleştirilmiş (bağımlı) t testi',
  assumptions: [
    'Gözlemler (bağımlı tasarımda çiftler) birbirinden bağımsızdır.',
    'Veri en az sıralayıcı ölçektedir: her gözlem için M₀\'dan büyük/küçük ya da X > Y / X < Y kararı verilebilmelidir.',
    'Dağılım hakkında başka varsayım yoktur: simetri ve normallik gerekmez.',
    'Değişken süreklidir; teoride sıfır fark (eşitlik) beklenmez, oluşanlar atılır.',
  ],
  sampleSize: {
    rule: 'n, sıfır farklar (eşitlikler) atıldıktan sonra kalan gözlem sayısıdır.',
    small: 'n ≤ 25: S ~ Binom(n, 0,5) kesin dağılımı / binom tablosu kullanılır.',
    large: 'n > 25: Binom dağılımına normal yaklaşım, süreklilik düzeltmeli z ile karar verilir.',
  },
  formulas: [
    { label: 'İşaretler', tex: 'd_i = X_i - M_0 \\quad \\text{veya} \\quad d_i = X_i - Y_i \\quad\\Rightarrow\\quad +,\\; -', note: 'd_i = 0 olanlar atılır, n azalır.' },
    { label: 'Sayımlar', tex: 'S^+ = \\#\\{d_i > 0\\}, \\qquad S^- = \\#\\{d_i < 0\\}, \\qquad n = S^+ + S^-' },
    { label: 'Örnekleme dağılımı', tex: 'S^+ \\sim \\text{Binom}\\!\\left(n,\\; p = \\tfrac{1}{2}\\right), \\qquad P(S^+ = k) = \\binom{n}{k}\\left(\\tfrac{1}{2}\\right)^{n}' },
    { label: 'Kesin p-değeri', tex: 'p = P(S \\le k) = \\sum_{i=0}^{k} \\binom{n}{i} \\left(\\tfrac{1}{2}\\right)^{n}', note: 'Çift yönlüde k = min(S⁺, S⁻) ve p iki katına çıkarılır.' },
    { label: 'Büyük örneklem', tex: 'z = \\frac{(k + 0{,}5) - \\frac{n}{2}}{\\frac{\\sqrt{n}}{2}} \\;\\sim\\; N(0,1)', note: '+0,5 süreklilik düzeltmesidir; k küçük olan sayımdır.' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: 'H₀: Medyan M₀\'a eşittir (P(+) = P(−) = 0,5). H₁: Medyan M₀\'dan farklıdır.',
      symbolic: 'H_0: M = M_0 \\;\\;(p = 0{,}5) \\qquad H_1: M \\neq M_0',
    },
    less: {
      verbal: 'H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan küçüktür (P(+) < 0,5).',
      symbolic: 'H_0: M = M_0 \\qquad H_1: M < M_0 \\;\\;(p < 0{,}5)',
    },
    greater: {
      verbal: 'H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan büyüktür (P(+) > 0,5).',
      symbolic: 'H_0: M = M_0 \\qquad H_1: M > M_0 \\;\\;(p > 0{,}5)',
    },
  },
  pitfalls: [
    'Sıfır farkları (eşitlikleri) n\'e katmak: atılır ve n buna göre azalır.',
    'Yanlış sayımı test istatistiği yapmak: çift yönlüde küçük olan sayım; H₁: M > M₀ ise S⁻, H₁: M < M₀ ise S⁺ kullanılır.',
    'Çift yönlü testte p\'yi iki katına çıkarmayı unutmak.',
    'Binom tablosunda P(X = k) ile P(X ≤ k) sütunlarını karıştırmak: p-değeri birikimli olasılıktır.',
    'Büyük örneklemde süreklilik düzeltmesini yanlış yöne uygulamak: düzeltme k\'yı n/2\'ye yaklaştırır.',
    'Aralıklı veride hep işaret testi kullanmak: dağılım simetrikse Wilcoxon daha güçlüdür, çünkü farkların büyüklüğünü de kullanır.',
  ],
  rNotes: [
    'R\'da ayrı bir işaret testi fonksiyonu yoktur; binom.test(S⁺, n, p = 0.5) kullanılır.',
    'binom.test istatistik olarak S⁺ (\"number of successes\") raporlar; kitaptaki küçük sayımı değil.',
    'Normal yaklaşım için prop.test(S⁺, n, p = 0.5, correct = TRUE) aynı süreklilik düzeltmeli z²\'yi ki-kare olarak raporlar.',
    'BSDA paketindeki SIGN.test() de tek örneklem ve eşleştirilmiş işaret testini doğrudan yapar.',
  ],
  inputType: 'oneOrPaired',
};
