import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type RegressionInput } from './compute';
import { L } from '../../i18n';

export const regression: TestModule<RegressionInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Çalışma saati ve sınav notu', 'Study hours and exam score'),
      story: L('10 öğrencinin haftalık çalışma saati ve sınav notu. Çalışma süresi notu ne kadar açıklıyor?', 'Weekly study hours and exam scores of 10 students. How much of the score does study time explain?'),
      input: { x: [2, 4, 5, 6, 8, 9, 10, 12, 14, 15], y: [45, 52, 55, 61, 64, 70, 68, 78, 84, 88], alternative: 'two.sided', alpha: 0.05, labels: { x: L('Çalışma saati', 'Study hours'), y: L('Sınav notu', 'Exam score') } },
    },
  ],
};
