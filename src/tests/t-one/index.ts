import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TOneInput } from './compute';
import { L } from '../../i18n';

export const tOne: TestModule<TOneInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Tek örneklem t: Paket ağırlığı', 'One-sample t: package weight'),
      story: L('Bir firma paketlerin ortalama 500 g olduğunu söylüyor. Rastgele seçilen 12 paketin ağırlıkları (g) iddiadan farklı mı?', 'A company says its packages weigh 500 g on average. Do the weights (g) of 12 randomly chosen packages differ from the claim?'),
      input: { mode: 'one', x: [498, 503, 495, 501, 492, 497, 499, 494, 502, 496, 493, 498], m0: 500, alternative: 'two.sided', alpha: 0.05, method: 't', labels: { variable: L('paket ağırlığı', 'package weight'), unit: 'g' } },
    },
    {
      label: L('Eşleştirilmiş t: Diyet programı', 'Paired t: diet programme'),
      story: L('10 kişinin 8 haftalık bir programdan önceki ve sonraki kiloları (kg). Program kiloyu azaltıyor mu?', 'Weights (kg) of 10 people before and after an 8-week programme. Does the programme reduce weight?'),
      input: { mode: 'paired', x: [78.2, 85.1, 69.8, 92.4, 74.6, 81.0, 88.3, 72.5, 95.0, 79.9], y: [80.5, 86.0, 72.1, 95.2, 75.0, 83.4, 89.9, 74.0, 97.8, 81.2], alternative: 'less', alpha: 0.05, method: 't', labels: { x: L('Sonra', 'After'), y: L('Önce', 'Before') } },
    },
    {
      label: L('z testi: σ bilinen IQ', 'z test: IQ with known σ'),
      story: L('Bir okulda 25 öğrencinin IQ ortalaması, anakütle (μ = 100, σ = 15) ortalamasından yüksek mi?', 'Is the mean IQ of 25 students at a school higher than the population mean (μ = 100, σ = 15)?'),
      input: { mode: 'one', x: [108, 112, 95, 104, 118, 99, 106, 110, 101, 97, 115, 103, 109, 92, 107, 111, 100, 105, 98, 114, 102, 108, 96, 113, 104], m0: 100, sigma: 15, alternative: 'greater', alpha: 0.05, method: 'z', labels: { variable: 'IQ' } },
    },
  ],
};
