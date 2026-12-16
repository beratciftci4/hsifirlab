import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type ChiSquareInput } from './compute';
import { L } from '../../i18n';

export const chiSquareIndependence: TestModule<ChiSquareInput> = {
  meta,
  compute,
  example: [
    {
      label: L('2 × 2: Kurs ve sınav başarısı', '2 × 2: course and exam success'),
      story: L('85 öğrencinin kursa katılıp katılmadığı ve sınavı geçip geçmediği kaydedildi. Kursa katılım ile başarı bağımsız mı?', 'For 85 students it was recorded whether they attended a course and whether they passed the exam. Are attendance and success independent?'),
      input: {
        table: [[30, 10], [20, 25]], rowNames: [L('Kursa katıldı', 'Attended course'), L('Katılmadı', 'Did not attend')], colNames: [L('Geçti', 'Passed'), L('Kaldı', 'Failed')],
        alpha: 0.05, correct: true, design: 'independence', labels: { rowVar: L('Kurs', 'Course'), colVar: L('Sınav sonucu', 'Exam result') },
      },
    },
    {
      label: L('3 × 3: Fakülte ve ulaşım tercihi (homojenlik)', '3 × 3: faculty and transport choice (homogeneity)'),
      story: L('Üç fakülteden ayrı ayrı seçilen öğrencilerin kampüse ulaşım tercihleri. Fakültelerin tercih dağılımları aynı mı?', 'Transport choices of students sampled separately from three faculties. Do the faculties have the same distribution of choices?'),
      input: {
        table: [[20, 15, 10], [12, 18, 25], [8, 12, 30]], rowNames: [L('Fen', 'Science'), L('Mühendislik', 'Engineering'), L('İktisat', 'Economics')], colNames: [L('Otobüs', 'Bus'), L('Tramvay', 'Tram'), L('Yürüyüş', 'Walking')],
        alpha: 0.05, correct: true, design: 'homogeneity', labels: { rowVar: L('Fakülte', 'Faculty'), colVar: L('ulaşım tercihi', 'transport choice') },
      },
    },
  ],
};
