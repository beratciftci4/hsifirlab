import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type GofInput } from './compute';

export const chiSquareGof: TestModule<GofInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Eşit dağılım: Zar hilesi',
      story: 'Bir zar 60 kez atıldı. Zar hilesiz mi (her yüz eşit olasılıklı mı)?',
      input: {
        categories: [1, 2, 3, 4, 5, 6].map((v, i) => ({ name: String(v), observed: [8, 12, 9, 15, 6, 10][i] })),
        alpha: 0.05, labels: { variable: 'zar sonucu' },
      },
    },
    {
      label: 'Belirli oranlar: Mendel 9:3:3:1',
      story: 'Bezelye çaprazlamasında 556 bitki dört fenotipe ayrıldı. Sonuçlar Mendel\'in 9:3:3:1 oranına uyuyor mu?',
      input: {
        categories: [
          { name: 'Yuvarlak-sarı', observed: 315, p: 9 }, { name: 'Yuvarlak-yeşil', observed: 108, p: 3 },
          { name: 'Buruşuk-sarı', observed: 101, p: 3 }, { name: 'Buruşuk-yeşil', observed: 32, p: 1 },
        ],
        alpha: 0.05, labels: { variable: 'fenotip' },
      },
    },
  ],
};
