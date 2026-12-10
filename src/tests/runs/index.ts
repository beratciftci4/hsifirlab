import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type SequenceInput } from './compute';

export const runs: TestModule<SequenceInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Semboller: Yazı–tura dizisi',
      story: 'Bir para 20 kez atıldı ve sonuçlar sırasıyla kaydedildi. Atışlar rastgele mi?',
      input: { symbols: 'Y Y T Y T T T Y Y Y T Y T T Y Y T T T Y'.split(' '), alternative: 'two.sided', alpha: 0.05, method: 'auto' },
    },
    {
      label: 'Sayısal: Üretim hattı ölçümleri',
      story: 'Bir makinenin ürettiği 24 parçanın çapı (mm) üretim sırasıyla ölçüldü. Ölçümler medyana göre rastgele mi, yoksa bir eğilim var mı?',
      input: { values: [10.2, 10.4, 10.1, 10.3, 10.5, 10.6, 10.4, 10.7, 10.8, 10.6, 10.9, 11.0, 10.3, 10.2, 10.5, 10.1, 10.0, 10.2, 9.9, 10.1, 9.8, 10.0, 9.9, 9.7], cutoff: 'median', alternative: 'less', alpha: 0.05, method: 'auto' },
    },
  ],
};
