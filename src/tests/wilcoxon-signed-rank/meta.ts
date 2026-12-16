import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'wilcoxon-signed-rank',
  name: L('Wilcoxon İşaret Sıralaması Testi', 'Wilcoxon Signed-Rank Test'),
  shortName: L('Wilcoxon (işaret sıralaması)', 'Wilcoxon (signed-rank)'),
  purpose:
    L('Tek bir örneklemin medyanının belirli bir değere eşit olup olmadığını ya da eşleştirilmiş iki ölçüm arasındaki farkların medyanının sıfır olup olmadığını, farkların hem yönünü hem büyüklüğünü kullanarak sınar.', 'Tests whether the median of one sample equals a given value, or whether the median of the differences between paired measurements is zero, using both the direction and the size of the differences.'),
  designs: ['one', 'paired'],
  scales: ['interval', 'ratio'],
  parametricAlternative: L('Tek örneklem t testi / eşleştirilmiş (bağımlı) t testi', 'One-sample t test / paired (dependent) t test'),
  assumptions: [
    L('Gözlemler (bağımlı tasarımda çiftler) birbirinden bağımsızdır.', 'The observations (pairs in a dependent design) are independent of each other.'),
    L('Veri en az aralıklı ölçektedir: farkların büyüklükleri anlamlı biçimde sıralanabilmelidir.', 'The data are at least interval: the sizes of the differences must be meaningfully rankable.'),
    L('Farkların dağılımı medyan etrafında simetriktir. Simetri yoksa işaret testi daha güvenlidir.', 'The distribution of the differences is symmetric about the median. Without symmetry the sign test is safer.'),
    L('Farklar sürekli bir dağılımdan gelir; teoride eşit değer ve sıfır fark beklenmez.', 'The differences come from a continuous distribution; ties and zero differences are not expected in theory.'),
  ],
  sampleSize: {
    rule: L('n, sıfır farklar atıldıktan sonra kalan gözlem sayısıdır.', 'n is the number of observations left after dropping zero differences.'),
    small: L('n ≤ 25: kesin dağılım / Wilcoxon T tablosu kullanılır.', 'n ≤ 25: the exact distribution / Wilcoxon T table is used.'),
    large: L('n > 25: T istatistiği yaklaşık normal dağılır, z ile karar verilir.', 'n > 25: T is approximately normal and the decision uses z.'),
  },
  formulas: [
    { label: L('Farklar', 'Differences'), tex: L('d_i = X_i - M_0 \\quad \\text{veya} \\quad d_i = X_i - Y_i', 'd_i = X_i - M_0 \\quad \\text{or} \\quad d_i = X_i - Y_i'), note: L('d_i = 0 olanlar atılır, n azalır.', 'Observations with d_i = 0 are dropped and n decreases.') },
    { label: L('Sıralama', 'Ranking'), tex: L('R_i = \\operatorname{sıra}(|d_i|)', 'R_i = \\operatorname{rank}(|d_i|)'), note: L('Eşit |d| değerlerine ortalama sıra verilir.', 'Tied |d| values receive the average rank.') },
    { label: L('İşaretli sıra toplamları', 'Signed rank sums'), tex: 'T^+ = \\sum_{d_i > 0} R_i, \\qquad T^- = \\sum_{d_i < 0} R_i, \\qquad T^+ + T^- = \\frac{n(n+1)}{2}' },
    { label: L('Beklenen değer', 'Expected value'), tex: '\\mu_T = \\frac{n(n+1)}{4}' },
    { label: L('Varyans', 'Variance'), tex: '\\sigma_T^2 = \\frac{n(n+1)(2n+1)}{24} - \\frac{\\sum (t^3 - t)}{48}', note: L('İkinci terim yalnızca eşit değer (t: grup büyüklüğü) varsa eklenir.', 'The second term is added only when there are ties (t: size of a tie group).') },
    { label: L('Büyük örneklem', 'Large sample'), tex: 'z = \\frac{T - \\mu_T}{\\sigma_T} \\;\\sim\\; N(0,1)' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: L('H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan farklıdır.', 'H₀: The median equals M₀. H₁: The median differs from M₀.'),
      symbolic: 'H_0: M = M_0 \\qquad H_1: M \\neq M_0',
    },
    less: {
      verbal: L('H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan küçüktür.', 'H₀: The median equals M₀. H₁: The median is less than M₀.'),
      symbolic: 'H_0: M = M_0 \\qquad H_1: M < M_0',
    },
    greater: {
      verbal: L('H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan büyüktür.', 'H₀: The median equals M₀. H₁: The median is greater than M₀.'),
      symbolic: 'H_0: M = M_0 \\qquad H_1: M > M_0',
    },
  },
  pitfalls: [
    L('Sıfır farkları sıralamaya katmak: d = 0 olanlar atılır ve n buna göre azalır.', 'Including zero differences in the ranking: observations with d = 0 are dropped and n is reduced accordingly.'),
    L('Farkların kendisini sıralamak: sıralama |d| üzerinden yapılır, işaret sonra eklenir.', 'Ranking the differences themselves: ranking uses |d|, the sign is attached afterwards.'),
    L('Ret yönünü ters kurmak: bu testte KÜÇÜK T değeri H₀\'ı reddettirir (T ≤ T_tablo ⇒ ret).', 'Setting up the rejection direction the wrong way: in this test a SMALL T rejects H₀ (T ≤ T_table ⇒ reject).'),
    L('Yanlış T\'yi seçmek: çift yönlüde min(T⁺, T⁻); tek yönlüde H₁ doğruysa küçük çıkması beklenen toplam (H₁: M > M₀ ⇒ T⁻, H₁: M < M₀ ⇒ T⁺).', 'Choosing the wrong T: two-sided uses min(T⁺, T⁻); one-sided uses the sum expected to be small if H₁ is true (H₁: M > M₀ ⇒ T⁻, H₁: M < M₀ ⇒ T⁺).'),
    L('Çift yönlü testte tabloya α ile girmek: tablonun tek/çift yönlü sütununu kontrol et.', 'Entering the table with α in a two-sided test: check the one-/two-sided column of the table.'),
    L('Bağımsız iki grupta kullanmak: o durumda Mann-Whitney U kullanılır.', 'Using it for two independent groups: use Mann-Whitney U instead.'),
    L('Simetri yokken kullanmak: çarpık farklarda işaret testi tercih edilir.', 'Using it without symmetry: for skewed differences the sign test is preferred.'),
  ],
  rNotes: [
    L('R\'daki wilcox.test, istatistik olarak V = T⁺ raporlar; ders kitabındaki gibi küçük olan T\'yi değil.', 'wilcox.test in R reports V = T⁺ as the statistic, not the smaller T as in the textbook.'),
    L('R, n < 50 ise ve eşit değer ya da sıfır fark yoksa kesin p hesaplar; aksi halde süreklilik düzeltmeli (correct = TRUE) normal yaklaşıma geçer.', 'R computes an exact p when n < 50 and there are no ties or zero differences; otherwise it switches to the continuity-corrected (correct = TRUE) normal approximation.'),
    L('Sıfır fark varsa R kesin p hesaplamaz. Kitapla aynı sonucu almak için sıfırları önce at: d <- d[d != 0].', 'With zero differences R does not compute an exact p. To match the textbook, drop the zeros first: d <- d[d != 0].'),
    L('paired = TRUE iken fark x − y\'dir; alternative = "greater", M_D > 0 anlamına gelir.', 'With paired = TRUE the difference is x − y; alternative = "greater" means M_D > 0.'),
  ],
  inputType: 'oneOrPaired',
};
