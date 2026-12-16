import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type BivariateInput } from './compute';
import { L } from '../../i18n';

export const spearman: TestModule<BivariateInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Küçük örneklem: İki hakemin sıralaması', 'Small sample: two judges\' rankings'),
      story: L('İki hakem 8 yarışmacıyı sıralıyor. Hakemlerin sıralamaları arasında pozitif bir uyum var mı?', 'Two judges rank 8 contestants. Is there positive agreement between their rankings?'),
      input: {
        x: [3, 1, 4, 2, 6, 5, 8, 7], y: [2, 1, 5, 3, 4, 6, 7, 8],
        alternative: 'greater', alpha: 0.05, method: 'auto', labels: { x: L('1. hakem', 'Judge 1'), y: L('2. hakem', 'Judge 2') },
      },
    },
    {
      label: L('Eşit değerli: Çalışma saati ve not', 'With ties: study hours and grade'),
      story: L('12 öğrencinin haftalık çalışma saati ve dönem sonu harf notu (1–10 arası sayısal karşılık). İkisi arasında ilişki var mı?', 'Weekly study hours and final letter grade (numeric equivalent 1–10) of 12 students. Is there a relationship between them?'),
      input: {
        x: [1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 9], y: [2, 1, 3, 3, 5, 4, 6, 8, 7, 9, 8, 10],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { x: L('Çalışma saati', 'Study hours'), y: L('Not', 'Grade') },
      },
    },
  ],
};
