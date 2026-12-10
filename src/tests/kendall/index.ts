import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KendallInput } from './compute';

export const kendall: TestModule<KendallInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Küçük örneklem: İki hakemin sıralaması',
      story: 'İki hakem 8 yarışmacıyı sıralıyor. Sıralamalar arasında pozitif uyum var mı?',
      input: { x: [3, 1, 4, 2, 6, 5, 8, 7], y: [2, 1, 5, 3, 4, 6, 7, 8], alternative: 'greater', alpha: 0.05, method: 'auto', labels: { x: '1. hakem', y: '2. hakem' } },
    },
    {
      label: 'Eşit değerli: Deneyim ve performans notu',
      story: '12 çalışanın deneyim yılı ve 1–5 arası performans notu. İki değişken arasında ilişki var mı?',
      input: { x: [1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 9], y: [2, 1, 3, 3, 5, 4, 4, 5, 3, 5, 4, 5], alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { x: 'Deneyim (yıl)', y: 'Performans' } },
    },
  ],
};
