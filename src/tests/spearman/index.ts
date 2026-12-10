import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type BivariateInput } from './compute';

export const spearman: TestModule<BivariateInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Küçük örneklem: İki hakemin sıralaması',
      story: 'İki hakem 8 yarışmacıyı sıralıyor. Hakemlerin sıralamaları arasında pozitif bir uyum var mı?',
      input: {
        x: [3, 1, 4, 2, 6, 5, 8, 7], y: [2, 1, 5, 3, 4, 6, 7, 8],
        alternative: 'greater', alpha: 0.05, method: 'auto', labels: { x: '1. hakem', y: '2. hakem' },
      },
    },
    {
      label: 'Eşit değerli: Çalışma saati ve not',
      story: '12 öğrencinin haftalık çalışma saati ve dönem sonu harf notu (1–10 arası sayısal karşılık). İkisi arasında ilişki var mı?',
      input: {
        x: [1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 9], y: [2, 1, 3, 3, 5, 4, 6, 8, 7, 9, 8, 10],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { x: 'Çalışma saati', y: 'Not' },
      },
    },
  ],
};
