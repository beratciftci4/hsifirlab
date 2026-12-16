import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'mann-whitney',
  name: L('Mann-Whitney U Testi', 'Mann-Whitney U Test'),
  shortName: 'Mann-Whitney U',
  purpose:
    L('İki bağımsız örneklemin aynı dağılımdan gelip gelmediğini, özellikle bir grubun değerlerinin diğerinden büyük olma eğiliminde olup olmadığını, tüm gözlemleri birlikte sıralayarak sınar.', 'Tests whether two independent samples come from the same distribution, in particular whether the values of one group tend to be larger than the other\'s, by ranking all observations together.'),
  designs: ['independent2'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Bağımsız iki örneklem t testi', 'Independent two-sample t test'),
  assumptions: [
    L('İki örneklem birbirinden bağımsızdır; her grubun içindeki gözlemler de bağımsızdır.', 'The two samples are independent of each other; observations within each group are also independent.'),
    L('Veri en az sıralayıcı ölçektedir.', 'The data are at least ordinal.'),
    L('Değişken süreklidir; teoride eşit değer beklenmez (oluşursa ortalama sıra verilir).', 'The variable is continuous; ties are not expected in theory (if they occur, average ranks are used).'),
    L('Medyanlar hakkında yorum yapabilmek için iki dağılımın şekli benzer olmalıdır (yalnızca konum kayması).', 'To interpret the result in terms of medians, the two distributions must have a similar shape (location shift only).'),
  ],
  sampleSize: {
    rule: L('n₁ ve n₂ iki grubun gözlem sayılarıdır; N = n₁ + n₂.', 'n₁ and n₂ are the group sizes; N = n₁ + n₂.'),
    small: L('n₁, n₂ ≤ 20: kesin U dağılımı / Mann-Whitney U tablosu kullanılır.', 'n₁, n₂ ≤ 20: the exact U distribution / Mann-Whitney U table is used.'),
    large: L('n₁ veya n₂ > 20: U yaklaşık normal dağılır, z ile karar verilir.', 'n₁ or n₂ > 20: U is approximately normal and the decision uses z.'),
  },
  formulas: [
    { label: L('Birleşik sıralama', 'Combined ranking'), tex: L('R_1 = \\sum \\operatorname{sıra}(X_i), \\qquad R_2 = \\sum \\operatorname{sıra}(Y_j), \\qquad R_1 + R_2 = \\frac{N(N+1)}{2}', 'R_1 = \\sum \\operatorname{rank}(X_i), \\qquad R_2 = \\sum \\operatorname{rank}(Y_j), \\qquad R_1 + R_2 = \\frac{N(N+1)}{2}'), note: L('İki grup birlikte küçükten büyüğe sıralanır; eşitlere ortalama sıra verilir.', 'Both groups are ranked together from smallest to largest; ties receive average ranks.') },
    { label: L('U istatistikleri', 'U statistics'), tex: 'U_1 = R_1 - \\frac{n_1(n_1+1)}{2}, \\qquad U_2 = R_2 - \\frac{n_2(n_2+1)}{2}, \\qquad U_1 + U_2 = n_1 n_2' },
    { label: L('Anlamı', 'Meaning'), tex: 'U_1 = \\#\\{(X_i, Y_j) : X_i > Y_j\\}', note: L('U₁, X\'in Y\'den büyük olduğu çift sayısıdır (eşitlikler ½ sayılır).', 'U₁ is the number of pairs in which X is larger than Y (ties count ½).') },
    { label: L('Beklenen değer', 'Expected value'), tex: '\\mu_U = \\frac{n_1 n_2}{2}' },
    { label: L('Varyans', 'Variance'), tex: '\\sigma_U^2 = \\frac{n_1 n_2}{12}\\left[(N+1) - \\frac{\\sum (t^3 - t)}{N(N-1)}\\right]', note: L('Köşeli parantezdeki ikinci terim yalnızca eşit değer varsa eklenir.', 'The second term in brackets is added only when there are ties.') },
    { label: L('Büyük örneklem', 'Large sample'), tex: 'z = \\frac{U - \\mu_U}{\\sigma_U} \\;\\sim\\; N(0,1)' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki grubun medyanları eşittir (dağılımlar aynıdır). H₁: Medyanlar farklıdır.', 'H₀: The two group medians are equal (the distributions are the same). H₁: The medians differ.'), symbolic: 'H_0: M_1 = M_2 \\qquad H_1: M_1 \\neq M_2' },
    less: { verbal: L('H₀: Medyanlar eşittir. H₁: 1. grubun medyanı 2. gruptan küçüktür.', 'H₀: The medians are equal. H₁: The median of group 1 is less than that of group 2.'), symbolic: 'H_0: M_1 = M_2 \\qquad H_1: M_1 < M_2' },
    greater: { verbal: L('H₀: Medyanlar eşittir. H₁: 1. grubun medyanı 2. gruptan büyüktür.', 'H₀: The medians are equal. H₁: The median of group 1 is greater than that of group 2.'), symbolic: 'H_0: M_1 = M_2 \\qquad H_1: M_1 > M_2' },
  },
  pitfalls: [
    L('Grupları ayrı ayrı sıralamak: tüm gözlemler TEK listede birlikte sıralanır.', 'Ranking the groups separately: all observations are ranked together in ONE list.'),
    L('U tanımını karıştırmak: bazı kitaplar U₁ = n₁n₂ + n₁(n₁+1)/2 − R₁ yazar; bu buradaki U₂\'ye eşittir. Çift yönlüde min(U₁, U₂) alındığı için sonuç değişmez, tek yönlüde yöne dikkat!', 'Mixing up the definition of U: some books write U₁ = n₁n₂ + n₁(n₁+1)/2 − R₁, which equals U₂ here. Two-sided uses min(U₁, U₂) so the result is the same; for one-sided tests watch the direction!'),
    L('Ret yönünü ters kurmak: tablo testinde KÜÇÜK U değeri H₀\'ı reddettirir (U ≤ U_tablo ⇒ ret).', 'Setting up the rejection direction the wrong way: in the table test a SMALL U rejects H₀ (U ≤ U_table ⇒ reject).'),
    L('Kontrolü atlamak: U₁ + U₂ = n₁n₂ ve R₁ + R₂ = N(N+1)/2 olmalı.', 'Skipping the checks: U₁ + U₂ = n₁n₂ and R₁ + R₂ = N(N+1)/2 must hold.'),
    L('Eşleştirilmiş veride kullanmak: aynı birimler iki kez ölçüldüyse Wilcoxon işaret sıralaması testi kullanılır.', 'Using it on paired data: if the same units were measured twice, use the Wilcoxon signed-rank test.'),
    L('Dağılım şekilleri çok farklıyken sonucu "medyanlar farklı" diye yorumlamak: o durumda test genel bir "biri diğerinden büyük eğilimli" farkını sınar.', 'Interpreting the result as "the medians differ" when the distribution shapes are very different: then the test checks a general "one tends to be larger" difference.'),
  ],
  rNotes: [
    L('R\'da wilcox.test(x, y) Mann-Whitney testidir; istatistik olarak W = U₁ = R₁ − n₁(n₁+1)/2 raporlar.', 'In R wilcox.test(x, y) is the Mann-Whitney test; it reports W = U₁ = R₁ − n₁(n₁+1)/2 as the statistic.'),
    L('n₁, n₂ < 50 ve eşit değer yoksa kesin p, aksi halde süreklilik düzeltmeli (correct = TRUE) normal yaklaşım kullanılır.', 'With n₁, n₂ < 50 and no ties an exact p is used, otherwise the continuity-corrected (correct = TRUE) normal approximation.'),
    L('alternative = "greater", x\'in y\'den büyük eğilimli olduğu (M₁ > M₂) anlamına gelir.', 'alternative = "greater" means x tends to be larger than y (M₁ > M₂).'),
  ],
  inputType: 'twoSamples',
};
