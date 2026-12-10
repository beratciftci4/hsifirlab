import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KsOneInput } from './compute';

export const ksOne: TestModule<KsOneInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Normal dağılım: Sınav puanları',
      story: 'Bir sınavın puanlarının N(70, 10²) dağıldığı biliniyor. Bu yıl 15 öğrencinin puanları bu dağılıma uyuyor mu?',
      input: { x: [72, 85, 64, 91, 77, 58, 83, 79, 88, 69, 94, 81, 75, 86, 90], dist: 'normal', params: [70, 10], alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { variable: 'puan' } },
    },
    {
      label: 'Düzgün dağılım: Rastgele sayı üreteci',
      story: 'Bir rastgele sayı üretecinin (0, 1) aralığında düzgün sayı ürettiği iddia ediliyor. 12 sayı bu iddiaya uyuyor mu?',
      input: { x: [0.12, 0.47, 0.83, 0.05, 0.66, 0.91, 0.38, 0.22, 0.74, 0.59, 0.97, 0.31], dist: 'uniform', params: [0, 1], alternative: 'two.sided', alpha: 0.05, method: 'auto' },
    },
  ],
};
