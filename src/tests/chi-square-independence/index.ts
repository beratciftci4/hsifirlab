import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type ChiSquareInput } from './compute';

export const chiSquareIndependence: TestModule<ChiSquareInput> = {
  meta,
  compute,
  example: [
    {
      label: '2 × 2: Kurs ve sınav başarısı',
      story: '85 öğrencinin kursa katılıp katılmadığı ve sınavı geçip geçmediği kaydedildi. Kursa katılım ile başarı bağımsız mı?',
      input: {
        table: [[30, 10], [20, 25]], rowNames: ['Kursa katıldı', 'Katılmadı'], colNames: ['Geçti', 'Kaldı'],
        alpha: 0.05, correct: true, design: 'independence', labels: { rowVar: 'Kurs', colVar: 'Sınav sonucu' },
      },
    },
    {
      label: '3 × 3: Fakülte ve ulaşım tercihi (homojenlik)',
      story: 'Üç fakülteden ayrı ayrı seçilen öğrencilerin kampüse ulaşım tercihleri. Fakültelerin tercih dağılımları aynı mı?',
      input: {
        table: [[20, 15, 10], [12, 18, 25], [8, 12, 30]], rowNames: ['Fen', 'Mühendislik', 'İktisat'], colNames: ['Otobüs', 'Tramvay', 'Yürüyüş'],
        alpha: 0.05, correct: true, design: 'homogeneity', labels: { rowVar: 'Fakülte', colVar: 'ulaşım tercihi' },
      },
    },
  ],
};
