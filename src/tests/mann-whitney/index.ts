import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TwoSampleInput } from './compute';

export const mannWhitney: TestModule<TwoSampleInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Küçük örneklem: İki öğretim yöntemi',
      story: 'Bir derste A yöntemiyle 7, B yöntemiyle 8 öğrenci ders aldı. Final puanlarına göre A yöntemi daha başarılı mı?',
      input: {
        x: [78, 85, 69, 92, 88, 74, 81], y: [65, 72, 70, 80, 68, 61, 75, 73],
        alternative: 'greater', alpha: 0.05, method: 'auto', correct: true,
        labels: { x: 'Yöntem A', y: 'Yöntem B', variable: 'final puanı' },
      },
    },
    {
      label: 'Büyük örneklem: Uygulama kullanım süresi',
      story: 'Bir uygulamanın iki farklı arayüzünü kullanan 24 ve 22 kişinin görev tamamlama puanları karşılaştırılıyor. İki arayüz arasında fark var mı?',
      input: {
        x: [52, 63, 62, 48, 50, 48, 57, 52, 58, 37, 65, 51, 57, 51, 49, 56, 59, 50, 51, 57, 45, 40, 55, 47],
        y: [32, 40, 43, 37, 35, 47, 54, 45, 41, 50, 53, 45, 51, 55, 45, 40, 50, 49, 56, 37, 42, 40],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true,
        labels: { x: 'Yeni arayüz', y: 'Eski arayüz', variable: 'görev puanı' },
      },
    },
  ],
};
