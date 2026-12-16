import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KendallInput } from './compute';
import { L } from '../../i18n';

export const kendall: TestModule<KendallInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Küçük örneklem: İki hakemin sıralaması', 'Small sample: two judges\' rankings'),
      story: L('İki hakem 8 yarışmacıyı sıralıyor. Sıralamalar arasında pozitif uyum var mı?', 'Two judges rank 8 contestants. Is there positive agreement between the rankings?'),
      input: { x: [3, 1, 4, 2, 6, 5, 8, 7], y: [2, 1, 5, 3, 4, 6, 7, 8], alternative: 'greater', alpha: 0.05, method: 'auto', labels: { x: L('1. hakem', 'Judge 1'), y: L('2. hakem', 'Judge 2') } },
    },
    {
      label: L('Eşit değerli: Deneyim ve performans notu', 'With ties: experience and performance rating'),
      story: L('12 çalışanın deneyim yılı ve 1–5 arası performans notu. İki değişken arasında ilişki var mı?', 'Years of experience and 1–5 performance ratings of 12 employees. Is there a relationship between them?'),
      input: { x: [1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 9], y: [2, 1, 3, 3, 5, 4, 4, 5, 3, 5, 4, 5], alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { x: L('Deneyim (yıl)', 'Experience (years)'), y: L('Performans', 'Performance') } },
    },
  ],
};
