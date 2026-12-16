import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type SequenceInput } from './compute';
import { L } from '../../i18n';

export const runs: TestModule<SequenceInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Semboller: Yazı–tura dizisi', 'Symbols: heads–tails sequence'),
      story: L('Bir para 20 kez atıldı ve sonuçlar sırasıyla kaydedildi. Atışlar rastgele mi?', 'A coin was tossed 20 times and the results were recorded in order. Are the tosses random?'),
      input: { symbols: L('Y Y T Y T T T Y Y Y T Y T T Y Y T T T Y', 'H H T H T T T H H H T H T T H H T T T H').split(' '), alternative: 'two.sided', alpha: 0.05, method: 'auto' },
    },
    {
      label: L('Sayısal: Üretim hattı ölçümleri', 'Numeric: production line measurements'),
      story: L('Bir makinenin ürettiği 24 parçanın çapı (mm) üretim sırasıyla ölçüldü. Ölçümler medyana göre rastgele mi, yoksa bir eğilim var mı?', 'The diameters (mm) of 24 parts made by a machine were measured in production order. Are the measurements random with respect to the median, or is there a trend?'),
      input: { values: [10.2, 10.4, 10.1, 10.3, 10.5, 10.6, 10.4, 10.7, 10.8, 10.6, 10.9, 11.0, 10.3, 10.2, 10.5, 10.1, 10.0, 10.2, 9.9, 10.1, 9.8, 10.0, 9.9, 9.7], cutoff: 'median', alternative: 'less', alpha: 0.05, method: 'auto' },
    },
  ],
};
