import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'mann-whitney',
  name: 'Mann-Whitney U Testi',
  shortName: 'Mann-Whitney U',
  purpose:
    'İki bağımsız örneklemin aynı dağılımdan gelip gelmediğini, özellikle bir grubun değerlerinin diğerinden büyük olma eğiliminde olup olmadığını, tüm gözlemleri birlikte sıralayarak sınar.',
  designs: ['independent2'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Bağımsız iki örneklem t testi',
  assumptions: [
    'İki örneklem birbirinden bağımsızdır; her grubun içindeki gözlemler de bağımsızdır.',
    'Veri en az sıralayıcı ölçektedir.',
    'Değişken süreklidir; teoride eşit değer beklenmez (oluşursa ortalama sıra verilir).',
    'Medyanlar hakkında yorum yapabilmek için iki dağılımın şekli benzer olmalıdır (yalnızca konum kayması).',
  ],
  sampleSize: {
    rule: 'n₁ ve n₂ iki grubun gözlem sayılarıdır; N = n₁ + n₂.',
    small: 'n₁, n₂ ≤ 20: kesin U dağılımı / Mann-Whitney U tablosu kullanılır.',
    large: 'n₁ veya n₂ > 20: U yaklaşık normal dağılır, z ile karar verilir.',
  },
  formulas: [
    { label: 'Birleşik sıralama', tex: 'R_1 = \\sum \\operatorname{sıra}(X_i), \\qquad R_2 = \\sum \\operatorname{sıra}(Y_j), \\qquad R_1 + R_2 = \\frac{N(N+1)}{2}', note: 'İki grup birlikte küçükten büyüğe sıralanır; eşitlere ortalama sıra verilir.' },
    { label: 'U istatistikleri', tex: 'U_1 = R_1 - \\frac{n_1(n_1+1)}{2}, \\qquad U_2 = R_2 - \\frac{n_2(n_2+1)}{2}, \\qquad U_1 + U_2 = n_1 n_2' },
    { label: 'Anlamı', tex: 'U_1 = \\#\\{(X_i, Y_j) : X_i > Y_j\\}', note: 'U₁, X\'in Y\'den büyük olduğu çift sayısıdır (eşitlikler ½ sayılır).' },
    { label: 'Beklenen değer', tex: '\\mu_U = \\frac{n_1 n_2}{2}' },
    { label: 'Varyans', tex: '\\sigma_U^2 = \\frac{n_1 n_2}{12}\\left[(N+1) - \\frac{\\sum (t^3 - t)}{N(N-1)}\\right]', note: 'Köşeli parantezdeki ikinci terim yalnızca eşit değer varsa eklenir.' },
    { label: 'Büyük örneklem', tex: 'z = \\frac{U - \\mu_U}{\\sigma_U} \\;\\sim\\; N(0,1)' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki grubun medyanları eşittir (dağılımlar aynıdır). H₁: Medyanlar farklıdır.', symbolic: 'H_0: M_1 = M_2 \\qquad H_1: M_1 \\neq M_2' },
    less: { verbal: 'H₀: Medyanlar eşittir. H₁: 1. grubun medyanı 2. gruptan küçüktür.', symbolic: 'H_0: M_1 = M_2 \\qquad H_1: M_1 < M_2' },
    greater: { verbal: 'H₀: Medyanlar eşittir. H₁: 1. grubun medyanı 2. gruptan büyüktür.', symbolic: 'H_0: M_1 = M_2 \\qquad H_1: M_1 > M_2' },
  },
  pitfalls: [
    'Grupları ayrı ayrı sıralamak: tüm gözlemler TEK listede birlikte sıralanır.',
    'U tanımını karıştırmak: bazı kitaplar U₁ = n₁n₂ + n₁(n₁+1)/2 − R₁ yazar; bu buradaki U₂\'ye eşittir. Çift yönlüde min(U₁, U₂) alındığı için sonuç değişmez, tek yönlüde yöne dikkat!',
    'Ret yönünü ters kurmak: tablo testinde KÜÇÜK U değeri H₀\'ı reddettirir (U ≤ U_tablo ⇒ ret).',
    'Kontrolü atlamak: U₁ + U₂ = n₁n₂ ve R₁ + R₂ = N(N+1)/2 olmalı.',
    'Eşleştirilmiş veride kullanmak: aynı birimler iki kez ölçüldüyse Wilcoxon işaret sıralaması testi kullanılır.',
    'Dağılım şekilleri çok farklıyken sonucu "medyanlar farklı" diye yorumlamak: o durumda test genel bir "biri diğerinden büyük eğilimli" farkını sınar.',
  ],
  rNotes: [
    'R\'da wilcox.test(x, y) Mann-Whitney testidir; istatistik olarak W = U₁ = R₁ − n₁(n₁+1)/2 raporlar.',
    'n₁, n₂ < 50 ve eşit değer yoksa kesin p, aksi halde süreklilik düzeltmeli (correct = TRUE) normal yaklaşım kullanılır.',
    'alternative = "greater", x\'in y\'den büyük eğilimli olduğu (M₁ > M₂) anlamına gelir.',
  ],
  inputType: 'twoSamples',
};
