import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type RegressionInput } from './compute';

export const regression: TestModule<RegressionInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Çalışma saati ve sınav notu',
      story: '10 öğrencinin haftalık çalışma saati ve sınav notu. Çalışma süresi notu ne kadar açıklıyor?',
      input: { x: [2, 4, 5, 6, 8, 9, 10, 12, 14, 15], y: [45, 52, 55, 61, 64, 70, 68, 78, 84, 88], alternative: 'two.sided', alpha: 0.05, labels: { x: 'Çalışma saati', y: 'Sınav notu' } },
    },
  ],
};
