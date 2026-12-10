import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type ProportionInput } from './compute';

export const binomial: TestModule<ProportionInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Küçük örneklem: Kusurlu ürün oranı',
      story: 'Bir üretici kusurlu ürün oranının %30 olduğunu söylüyor. Rastgele seçilen 20 üründen 9\'u kusurlu. Oran %30\'dan yüksek mi?',
      input: { x: 9, n: 20, p0: 0.3, alternative: 'greater', alpha: 0.05, method: 'auto', correct: true, labels: { success: 'kusurlu' } },
    },
    {
      label: 'Büyük örneklem: Seçim anketi',
      story: '160 kişilik ankette 112 kişi yeni düzenlemeyi destekliyor. Destek oranı %60\'tan farklı mı?',
      input: { x: 112, n: 160, p0: 0.6, alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true, labels: { success: 'destekliyor' } },
    },
  ],
};
