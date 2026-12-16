import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type SwInput } from './compute';
import { L } from '../../i18n';

export const shapiro: TestModule<SwInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Normale yakın: Paket ağırlıkları', 'Close to normal: package weights'),
      story: L('Tek örneklem t testinden önce 12 paketin ağırlıklarının normal dağılıp dağılmadığını kontrol edelim.', 'Before a one-sample t test, let us check whether the weights of 12 packages are normally distributed.'),
      input: { mode: 'one', x: [498, 503, 495, 501, 492, 497, 499, 494, 502, 496, 493, 498], alpha: 0.05, labels: { variable: L('paket ağırlığı', 'package weight') } },
    },
    {
      label: L('Çarpık: Bekleme süreleri', 'Skewed: waiting times'),
      story: L('Bir çağrı merkezinde 12 aramanın bekleme süreleri (dk). Dağılım sağa çarpık görünüyor; normallik varsayılabilir mi?', 'Waiting times (min) of 12 calls at a call centre. The distribution looks right-skewed; can normality be assumed?'),
      input: { mode: 'one', x: [1, 1, 1, 2, 2, 3, 4, 6, 9, 15, 30, 60], alpha: 0.05, labels: { variable: L('bekleme süresi', 'waiting time') } },
    },
  ],
};
