import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type SignInput } from './compute';

export const signTest: TestModule<SignInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Tek örneklem: Ders memnuniyeti',
      story:
        'Bir öğretmen, 1–10 arası ders memnuniyeti puanlarının medyanının 6\'dan yüksek olduğunu düşünüyor. 15 öğrencinin puanları sıralayıcı ölçekte olduğu için işaret testi uygun.',
      input: {
        mode: 'one', x: [7, 8, 5, 9, 6, 7, 8, 4, 9, 7, 8, 6, 10, 7, 8], m0: 6,
        alternative: 'greater', alpha: 0.05, method: 'auto', correct: true,
        labels: { variable: 'memnuniyet puanı', unit: '' },
      },
    },
    {
      label: 'Bağımlı örneklem: İki kahve markası',
      story: '12 kişi A ve B markası kahveleri 1–10 arası puanlıyor. İki marka arasında tercih farkı var mı?',
      input: {
        mode: 'paired', x: [8, 6, 7, 9, 5, 7, 8, 6, 9, 7, 6, 8], y: [6, 6, 5, 7, 6, 4, 7, 5, 6, 8, 4, 6],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true,
        labels: { x: 'A markası', y: 'B markası' },
      },
    },
  ],
};
