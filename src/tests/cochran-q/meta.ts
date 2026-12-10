import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'cochran-q',
  name: 'Cochran Q Testi',
  shortName: 'Cochran Q',
  purpose: 'Aynı birimlerin k koşulda iki kategorili (0/1, başarılı/başarısız) bir değişkenle ölçüldüğü tasarımda, "1" oranının koşullar arasında eşit olup olmadığını sınar. McNemar testinin k koşula genellemesidir.',
  designs: ['k-related'],
  scales: ['nominal'],
  assumptions: [
    'Bloklar (denekler) birbirinden bağımsızdır; her blok k koşulun hepsinde ölçülür.',
    'Yanıt iki kategorilidir ve 1/0 olarak kodlanır.',
    'Yaklaşım için tüm koşullarda aynı yanıtı veren bloklar çıkarıldıktan sonra b · k ≥ 24 önerilir.',
  ],
  sampleSize: {
    rule: 'Tüm koşullarda hep 1 ya da hep 0 olan bloklar Q\'ya katkı vermez.',
    small: 'Bilgi taşıyan blok sayısı küçükse yaklaşım zayıflar (kesin test kitaplarda ayrıca verilir).',
    large: 'Q yaklaşık χ²(k − 1) dağılır.',
  },
  formulas: [
    { label: 'Toplamlar', tex: 'C_j = \\sum_i x_{ij} \\;(\\text{sütun}), \\qquad R_i = \\sum_j x_{ij} \\;(\\text{satır}), \\qquad N = \\sum_j C_j' },
    { label: 'Test istatistiği', tex: 'Q = \\frac{(k - 1)\\left[k \\sum_j C_j^2 - N^2\\right]}{k N - \\sum_i R_i^2} \\;\\sim\\; \\chi^2_{k-1}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: "1" (başarı) oranı tüm koşullarda eşittir. H₁: En az bir koşulun oranı farklıdır.', symbolic: 'H_0: p_1 = p_2 = \\dots = p_k \\qquad H_1: \\exists\\, i \\neq j:\\; p_i \\neq p_j' },
  },
  pitfalls: [
    'H₀ reddedilince hangi koşulların farklı olduğunu söylemeden bırakmak: ikili McNemar testleri Bonferroni düzeltmesiyle yapılır.',
    'Veriyi 0/1 dışında kodlamak: hücrelerde yalnızca 0 ve 1 olmalı.',
    'Paydadaki ΣRᵢ² yerine (ΣRᵢ)² yazmak.',
    'Bağımsız gruplarda kullanmak: farklı kişilerden oluşan gruplarda ki-kare (k × 2) kullanılır.',
    'k = 2 için ayrı bir test sanmak: k = 2\'de Cochran Q, düzeltmesiz McNemar ki-karesine eşittir.',
  ],
  rNotes: [
    'R tabanında yoktur: DescTools::CochranQTest(veri) ya da RVAideMemoire::cochran.qtest() kullanılır.',
    'İstatistik formülle de kolayca hesaplanır (kod aşağıda üretilir).',
  ],
  inputType: 'blocks',
  controls: { alternative: false, methods: [], correct: false },
};
