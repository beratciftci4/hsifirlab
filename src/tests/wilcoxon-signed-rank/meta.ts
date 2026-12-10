import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'wilcoxon-signed-rank',
  name: 'Wilcoxon İşaret Sıralaması Testi',
  shortName: 'Wilcoxon (işaret sıralaması)',
  purpose:
    'Tek bir örneklemin medyanının belirli bir değere eşit olup olmadığını ya da eşleştirilmiş iki ölçüm arasındaki farkların medyanının sıfır olup olmadığını, farkların hem yönünü hem büyüklüğünü kullanarak sınar.',
  designs: ['one', 'paired'],
  scales: ['interval', 'ratio'],
  parametricAlternative: 'Tek örneklem t testi / eşleştirilmiş (bağımlı) t testi',
  assumptions: [
    'Gözlemler (bağımlı tasarımda çiftler) birbirinden bağımsızdır.',
    'Veri en az aralıklı ölçektedir: farkların büyüklükleri anlamlı biçimde sıralanabilmelidir.',
    'Farkların dağılımı medyan etrafında simetriktir. Simetri yoksa işaret testi daha güvenlidir.',
    'Farklar sürekli bir dağılımdan gelir; teoride eşit değer ve sıfır fark beklenmez.',
  ],
  sampleSize: {
    rule: 'n, sıfır farklar atıldıktan sonra kalan gözlem sayısıdır.',
    small: 'n ≤ 25: kesin dağılım / Wilcoxon T tablosu kullanılır.',
    large: 'n > 25: T istatistiği yaklaşık normal dağılır, z ile karar verilir.',
  },
  formulas: [
    { label: 'Farklar', tex: 'd_i = X_i - M_0 \\quad \\text{veya} \\quad d_i = X_i - Y_i', note: 'd_i = 0 olanlar atılır, n azalır.' },
    { label: 'Sıralama', tex: 'R_i = \\operatorname{sıra}(|d_i|)', note: 'Eşit |d| değerlerine ortalama sıra verilir.' },
    { label: 'İşaretli sıra toplamları', tex: 'T^+ = \\sum_{d_i > 0} R_i, \\qquad T^- = \\sum_{d_i < 0} R_i, \\qquad T^+ + T^- = \\frac{n(n+1)}{2}' },
    { label: 'Beklenen değer', tex: '\\mu_T = \\frac{n(n+1)}{4}' },
    { label: 'Varyans', tex: '\\sigma_T^2 = \\frac{n(n+1)(2n+1)}{24} - \\frac{\\sum (t^3 - t)}{48}', note: 'İkinci terim yalnızca eşit değer (t: grup büyüklüğü) varsa eklenir.' },
    { label: 'Büyük örneklem', tex: 'z = \\frac{T - \\mu_T}{\\sigma_T} \\;\\sim\\; N(0,1)' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: 'H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan farklıdır.',
      symbolic: 'H_0: M = M_0 \\qquad H_1: M \\neq M_0',
    },
    less: {
      verbal: 'H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan küçüktür.',
      symbolic: 'H_0: M = M_0 \\qquad H_1: M < M_0',
    },
    greater: {
      verbal: 'H₀: Medyan M₀\'a eşittir. H₁: Medyan M₀\'dan büyüktür.',
      symbolic: 'H_0: M = M_0 \\qquad H_1: M > M_0',
    },
  },
  pitfalls: [
    'Sıfır farkları sıralamaya katmak: d = 0 olanlar atılır ve n buna göre azalır.',
    'Farkların kendisini sıralamak: sıralama |d| üzerinden yapılır, işaret sonra eklenir.',
    'Ret yönünü ters kurmak: bu testte KÜÇÜK T değeri H₀\'ı reddettirir (T ≤ T_tablo ⇒ ret).',
    'Yanlış T\'yi seçmek: çift yönlüde min(T⁺, T⁻); tek yönlüde H₁ doğruysa küçük çıkması beklenen toplam (H₁: M > M₀ ⇒ T⁻, H₁: M < M₀ ⇒ T⁺).',
    'Çift yönlü testte tabloya α ile girmek: tablonun tek/çift yönlü sütununu kontrol et.',
    'Bağımsız iki grupta kullanmak: o durumda Mann-Whitney U kullanılır.',
    'Simetri yokken kullanmak: çarpık farklarda işaret testi tercih edilir.',
  ],
  rNotes: [
    'R\'daki wilcox.test, istatistik olarak V = T⁺ raporlar; ders kitabındaki gibi küçük olan T\'yi değil.',
    'R, n < 50 ise ve eşit değer ya da sıfır fark yoksa kesin p hesaplar; aksi halde süreklilik düzeltmeli (correct = TRUE) normal yaklaşıma geçer.',
    'Sıfır fark varsa R kesin p hesaplamaz. Kitapla aynı sonucu almak için sıfırları önce at: d <- d[d != 0].',
    'paired = TRUE iken fark x − y\'dir; alternative = "greater", M_D > 0 anlamına gelir.',
  ],
  inputType: 'oneOrPaired',
};
