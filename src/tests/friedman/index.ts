import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type FriedmanInput } from './compute';

export const friedman: TestModule<FriedmanInput> = {
  meta,
  compute,
  example: [
    {
      label: '3 koşul: Üç ders yöntemi',
      story: '8 öğrenci üç farklı yöntemle (video, okuma, alıştırma) çalıştıktan sonra 1–10 arası anlama puanı verdi. Yöntemler arasında fark var mı?',
      input: {
        data: [[6, 5, 8], [7, 6, 9], [5, 5, 7], [8, 6, 9], [6, 4, 8], [7, 7, 8], [5, 4, 6], [6, 5, 9]],
        treatments: ['Video', 'Okuma', 'Alıştırma'], alpha: 0.05, labels: { variable: 'anlama puanı' },
      },
    },
    {
      label: '4 koşul: Tadım testi',
      story: '12 kişi dört içeceği 1–7 arası puanladı. İçecekler arasında tercih farkı var mı?',
      input: {
        data: [[5, 4, 6, 3], [6, 5, 6, 4], [4, 4, 5, 2], [7, 5, 6, 5], [5, 3, 6, 4], [6, 4, 7, 3], [5, 5, 6, 4], [4, 3, 5, 3], [6, 5, 7, 4], [5, 4, 6, 4], [7, 6, 6, 5], [5, 3, 6, 2]],
        treatments: ['A', 'B', 'C', 'D'], alpha: 0.05, labels: { variable: 'puan' },
      },
    },
  ],
};
