import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'friedman',
  name: 'Friedman Testi',
  shortName: 'Friedman',
  purpose: 'Aynı birimlerin (blokların) k farklı koşulda ölçüldüğü tasarımda, koşulların medyanlarının eşit olup olmadığını, her bloğu kendi içinde sıralayarak sınar.',
  designs: ['k-related'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Tekrarlı ölçümler ANOVA',
  assumptions: [
    'Bloklar (denekler) birbirinden bağımsızdır.',
    'Her blok tüm k koşulda bir kez ölçülür.',
    'Veri en az sıralayıcı ölçektedir; blok içinde sıralanabilir.',
  ],
  sampleSize: {
    rule: 'b: blok (denek) sayısı, k: koşul sayısı.',
    small: 'k = 3, b ≤ 9 ya da k = 4, b ≤ 4: kesin Friedman dağılımı / tablosu (burada tüm sıralamalardan hesaplanır).',
    large: 'Diğer durumlarda F_r yaklaşık χ²(k − 1) dağılır.',
  },
  formulas: [
    { label: 'Blok içi sıralama', tex: 'R_j = \\sum_{i=1}^{b} r_{ij}, \\qquad \\sum_j R_j = \\frac{b\\,k(k+1)}{2}', note: 'Her satır kendi içinde 1\'den k\'ya sıralanır.' },
    { label: 'Test istatistiği', tex: 'F_r = \\frac{12}{b\\,k(k+1)} \\sum_{j=1}^{k} R_j^2 - 3b(k+1)' },
    { label: 'Eşit değer düzeltmeli', tex: 'F_r = \\frac{12 \\sum_j \\left(R_j - \\frac{b(k+1)}{2}\\right)^2}{b\\,k(k+1) - \\frac{\\sum (t^3 - t)}{k - 1}}' },
    { label: 'Nemenyi çoklu karşılaştırma', tex: 'CD = \\frac{q_{\\alpha;\\,k,\\,\\infty}}{\\sqrt{2}}\\sqrt{\\frac{k(k+1)}{6b}}', note: 'İki koşulun ortalama sıraları arasındaki fark CD\'yi aşarsa çift farklıdır.' },
    { label: 'Kendall uyum katsayısı', tex: 'W = \\frac{F_r}{b(k - 1)}', note: 'Etki büyüklüğü: 0 (uyum yok) – 1 (tam uyum).' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: k koşulun medyanları eşittir. H₁: En az bir koşulun medyanı farklıdır.', symbolic: 'H_0: M_1 = M_2 = \\dots = M_k \\qquad H_1: \\exists\\, i \\neq j:\\; M_i \\neq M_j' },
  },
  pitfalls: [
    'Tüm veriyi birlikte sıralamak: sıralama HER SATIR (blok) İÇİNDE ayrı yapılır.',
    'b ile k\'yı karıştırmak: formülde b blok (satır), k koşul (sütun) sayısıdır.',
    'sd\'yi b − 1 almak: sd = k − 1.',
    'Bağımsız gruplarda kullanmak: farklı kişilerden oluşan gruplar için Kruskal-Wallis kullanılır.',
  ],
  rNotes: [
    'friedman.test(veri) satırları blok, sütunları koşul kabul eder; eşit değer düzeltmeli istatistiği raporlar.',
    'Çoklu karşılaştırma için PMCMRplus::frdAllPairsConoverTest() ya da Bonferroni düzeltmeli ikili Wilcoxon testleri kullanılabilir.',
  ],
  inputType: 'blocks',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: 'Otomatik (k = 3, b ≤ 9 ya da k = 4, b ≤ 4 ⇒ kesin)' },
      { value: 'exact', label: 'Kesin dağılım (tablo)' },
      { value: 'chisq', label: 'Ki-kare yaklaşımı' },
    ],
    correct: false,
  },
};
