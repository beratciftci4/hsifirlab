import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type SignInput } from './compute';
import { L } from '../../i18n';

export const signTest: TestModule<SignInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Tek örneklem: Ders memnuniyeti', 'One sample: course satisfaction'),
      story:
        L('Bir öğretmen, 1–10 arası ders memnuniyeti puanlarının medyanının 6\'dan yüksek olduğunu düşünüyor. 15 öğrencinin puanları sıralayıcı ölçekte olduğu için işaret testi uygun.', 'A teacher believes that the median of 1–10 course satisfaction scores is above 6. The 15 students\' scores are ordinal, so the sign test is appropriate.'),
      input: {
        mode: 'one', x: [7, 8, 5, 9, 6, 7, 8, 4, 9, 7, 8, 6, 10, 7, 8], m0: 6,
        alternative: 'greater', alpha: 0.05, method: 'auto', correct: true,
        labels: { variable: L('memnuniyet puanı', 'satisfaction score'), unit: '' },
      },
    },
    {
      label: L('Bağımlı örneklem: İki kahve markası', 'Paired samples: two coffee brands'),
      story: L('12 kişi A ve B markası kahveleri 1–10 arası puanlıyor. İki marka arasında tercih farkı var mı?', '12 people rate brand A and brand B coffee from 1 to 10. Is there a preference difference between the brands?'),
      input: {
        mode: 'paired', x: [8, 6, 7, 9, 5, 7, 8, 6, 9, 7, 6, 8], y: [6, 6, 5, 7, 6, 4, 7, 5, 6, 8, 4, 6],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true,
        labels: { x: L('A markası', 'Brand A'), y: L('B markası', 'Brand B') },
      },
    },
  ],
};
