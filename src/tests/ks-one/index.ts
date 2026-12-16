import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KsOneInput } from './compute';
import { L } from '../../i18n';

export const ksOne: TestModule<KsOneInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Normal dağılım: Sınav puanları', 'Normal distribution: exam scores'),
      story: L('Bir sınavın puanlarının N(70, 10²) dağıldığı biliniyor. Bu yıl 15 öğrencinin puanları bu dağılıma uyuyor mu?', 'Exam scores are known to follow N(70, 10²). Do the scores of 15 students this year fit this distribution?'),
      input: { x: [72, 85, 64, 91, 77, 58, 83, 79, 88, 69, 94, 81, 75, 86, 90], dist: 'normal', params: [70, 10], alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { variable: 'puan' } },
    },
    {
      label: L('Düzgün dağılım: Rastgele sayı üreteci', 'Uniform distribution: random number generator'),
      story: L('Bir rastgele sayı üretecinin (0, 1) aralığında düzgün sayı ürettiği iddia ediliyor. 12 sayı bu iddiaya uyuyor mu?', 'A random number generator is claimed to produce uniform numbers on (0, 1). Do 12 numbers support the claim?'),
      input: { x: [0.12, 0.47, 0.83, 0.05, 0.66, 0.91, 0.38, 0.22, 0.74, 0.59, 0.97, 0.31], dist: 'uniform', params: [0, 1], alternative: 'two.sided', alpha: 0.05, method: 'auto' },
    },
  ],
};
