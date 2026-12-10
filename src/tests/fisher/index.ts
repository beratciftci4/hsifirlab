import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type FisherInput } from './compute';

export const fisher: TestModule<FisherInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Küçük örneklem: Yeni tedavi',
      story: '20 hastanın 9\'una yeni tedavi, 11\'ine standart tedavi uygulandı. Yeni tedavide iyileşme oranı daha yüksek mi?',
      input: {
        table: [[7, 2], [3, 8]], rowNames: ['Yeni tedavi', 'Standart'], colNames: ['İyileşti', 'İyileşmedi'],
        alpha: 0.05, correct: false, alternative: 'greater', labels: { rowVar: 'Tedavi', colVar: 'Sonuç' },
      },
    },
    {
      label: 'Fisher\'ın çay deneyi',
      story: 'Bir kişi 8 fincanın 4\'ünde sütün önce, 4\'ünde sonra konduğunu biliyor ve tahmin ediyor. Tahminleri şanstan iyi mi?',
      input: {
        table: [[3, 1], [1, 3]], rowNames: ['Gerçek: süt önce', 'Gerçek: çay önce'], colNames: ['Tahmin: süt önce', 'Tahmin: çay önce'],
        alpha: 0.05, correct: false, alternative: 'greater', labels: { rowVar: 'Gerçek', colVar: 'Tahmin' },
      },
    },
  ],
};
