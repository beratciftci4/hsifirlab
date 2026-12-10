import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type AnovaInput } from './compute';

export const anova: TestModule<AnovaInput> = {
  meta,
  compute,
  example: [
    {
      label: '3 grup: Öğretim yöntemleri',
      story: 'Üç farklı öğretim yöntemiyle ders alan öğrencilerin sınav puanları. Yöntemlerin ortalama başarısı farklı mı?',
      input: {
        groups: [
          { name: 'Yöntem A', values: [72, 78, 69, 75, 80, 74, 77] },
          { name: 'Yöntem B', values: [81, 85, 79, 88, 83, 86, 84] },
          { name: 'Yöntem C', values: [70, 73, 68, 76, 71, 74, 72] },
        ],
        alpha: 0.05, labels: { variable: 'sınav puanı' },
      },
    },
  ],
};
