import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type ProportionInput } from './compute';
import { L } from '../../i18n';

export const binomial: TestModule<ProportionInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Küçük örneklem: Kusurlu ürün oranı', 'Small sample: defective rate'),
      story: L('Bir üretici kusurlu ürün oranının %30 olduğunu söylüyor. Rastgele seçilen 20 üründen 9\'u kusurlu. Oran %30\'dan yüksek mi?', 'A manufacturer claims that 30% of items are defective. Of 20 randomly chosen items, 9 are defective. Is the rate higher than 30%?'),
      input: { x: 9, n: 20, p0: 0.3, alternative: 'greater', alpha: 0.05, method: 'auto', correct: true, labels: { success: 'kusurlu' } },
    },
    {
      label: L('Büyük örneklem: Seçim anketi', 'Large sample: opinion poll'),
      story: L('160 kişilik ankette 112 kişi yeni düzenlemeyi destekliyor. Destek oranı %60\'tan farklı mı?', 'In a poll of 160 people, 112 support the new regulation. Is the support rate different from 60%?'),
      input: { x: 112, n: 160, p0: 0.6, alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true, labels: { success: 'destekliyor' } },
    },
  ],
};
