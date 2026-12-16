import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type AnovaInput } from './compute';
import { L } from '../../i18n';

export const anova: TestModule<AnovaInput> = {
  meta,
  compute,
  example: [
    {
      label: L('3 grup: Öğretim yöntemleri', '3 groups: teaching methods'),
      story: L('Üç farklı öğretim yöntemiyle ders alan öğrencilerin sınav puanları. Yöntemlerin ortalama başarısı farklı mı?', 'Exam scores of students taught with three different methods. Does mean achievement differ between the methods?'),
      input: {
        groups: [
          { name: L('Yöntem A', 'Method A'), values: [72, 78, 69, 75, 80, 74, 77] },
          { name: L('Yöntem B', 'Method B'), values: [81, 85, 79, 88, 83, 86, 84] },
          { name: L('Yöntem C', 'Method C'), values: [70, 73, 68, 76, 71, 74, 72] },
        ],
        alpha: 0.05, labels: { variable: L('sınav puanı', 'exam score') },
      },
    },
  ],
};
