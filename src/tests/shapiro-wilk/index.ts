import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type SwInput } from './compute';

export const shapiro: TestModule<SwInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Normale yakın: Paket ağırlıkları',
      story: 'Tek örneklem t testinden önce 12 paketin ağırlıklarının normal dağılıp dağılmadığını kontrol edelim.',
      input: { mode: 'one', x: [498, 503, 495, 501, 492, 497, 499, 494, 502, 496, 493, 498], alpha: 0.05, labels: { variable: 'paket ağırlığı' } },
    },
    {
      label: 'Çarpık: Bekleme süreleri',
      story: 'Bir çağrı merkezinde 12 aramanın bekleme süreleri (dk). Dağılım sağa çarpık görünüyor; normallik varsayılabilir mi?',
      input: { mode: 'one', x: [1, 1, 1, 2, 2, 3, 4, 6, 9, 15, 30, 60], alpha: 0.05, labels: { variable: 'bekleme süresi' } },
    },
  ],
};
