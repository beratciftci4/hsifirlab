import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'anova-two',
  name: 'İki Yönlü Varyans Analizi (ANOVA)',
  shortName: 'İki yönlü ANOVA',
  purpose: 'İki faktörün (A ve B) bir sayısal değişken üzerindeki ana etkilerini ve, her hücrede tekrarlı gözlem varsa, A × B etkileşimini F testleriyle sınar. Her hücrede tek gözlem varsa etkileşimsiz model (rastgele blok tasarımı) kurulur.',
  designs: ['k-independent'],
  scales: ['interval', 'ratio'],
  parametric: true,
  nonparametricAlternative: 'Friedman testi (tekrarsız blok tasarımı)',
  assumptions: [
    'Gözlemler bağımsızdır.',
    'Her hücrede bağımlı değişken normal dağılır.',
    'Hücre varyansları eşittir.',
    'Dengeli tasarım: her hücrede aynı sayıda gözlem (r) vardır.',
  ],
  sampleSize: {
    rule: 'a × b hücre, her hücrede r gözlem; N = abr. Etkileşimi sınamak için r ≥ 2 gerekir.',
    small: 'r = 1 ise etkileşim hata terimine karışır; yalnızca ana etkiler sınanabilir.',
    large: 'Dengeli ve yeterli tekrarla F testleri normallikten küçük sapmalara dayanıklıdır.',
  },
  formulas: [
    { label: 'Kareler toplamları', tex: 'KT_A = br\\sum_i (\\bar y_{i\\cdot\\cdot} - \\bar y)^2, \\quad KT_B = ar\\sum_j (\\bar y_{\\cdot j\\cdot} - \\bar y)^2, \\quad KT_{AB} = r\\sum_{i,j} (\\bar y_{ij\\cdot} - \\bar y_{i\\cdot\\cdot} - \\bar y_{\\cdot j\\cdot} + \\bar y)^2' },
    { label: 'Hata ve toplam', tex: 'KT_H = \\sum_{i,j,k} (y_{ijk} - \\bar y_{ij\\cdot})^2, \\qquad KT_T = KT_A + KT_B + KT_{AB} + KT_H' },
    { label: 'Serbestlik dereceleri', tex: 'sd_A = a - 1, \\quad sd_B = b - 1, \\quad sd_{AB} = (a-1)(b-1), \\quad sd_H = ab(r-1)' },
    { label: 'F istatistikleri', tex: 'F_A = \\frac{KO_A}{KO_H}, \\qquad F_B = \\frac{KO_B}{KO_H}, \\qquad F_{AB} = \\frac{KO_{AB}}{KO_H}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'Üç hipotez çifti: A faktörünün etkisi yoktur / vardır; B faktörünün etkisi yoktur / vardır; A × B etkileşimi yoktur / vardır.', symbolic: 'H_0^A: \\alpha_i = 0 \\;\\forall i, \\qquad H_0^B: \\beta_j = 0 \\;\\forall j, \\qquad H_0^{AB}: (\\alpha\\beta)_{ij} = 0 \\;\\forall i,j' },
  },
  pitfalls: [
    'Etkileşim anlamlıyken ana etkileri tek başına yorumlamak: bir faktörün etkisi diğerinin düzeyine bağlıdır; hücre ortalamalarına bakılmalı.',
    'Tekrarsız (r = 1) tasarımda etkileşim testi yapmaya çalışmak: hata serbestlik derecesi kalmaz.',
    'Dengesiz tasarımda kareler toplamlarını bu formüllerle hesaplamak: sıralı (Tip I) ve Tip III KT farklı sonuç verir.',
    'Her F için paydada KO_H yerine başka bir kareler ortalaması kullanmak (sabit etkiler modelinde payda her zaman KO_H).',
  ],
  rNotes: [
    'summary(aov(deger ~ A * B, data = df)) aynı ANOVA tablosunu verir (dengeli tasarımda Tip I = Tip III).',
    'Tekrarsız tasarımda model aov(deger ~ A + B) olarak kurulur.',
    'interaction.plot(df$A, df$B, df$deger) etkileşim grafiğini çizer.',
  ],
  inputType: 'twoWay',
  controls: {
    alternative: false, correct: false,
    methods: [
      { value: 'AB', label: 'Odak: A × B etkileşimi' },
      { value: 'A', label: 'Odak: A ana etkisi' },
      { value: 'B', label: 'Odak: B ana etkisi' },
    ],
  },
};
