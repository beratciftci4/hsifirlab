import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TwoSampleInput } from './compute';
import { L } from '../../i18n';

export const mannWhitney: TestModule<TwoSampleInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Küçük örneklem: İki öğretim yöntemi', 'Small sample: two teaching methods'),
      story: L('Bir derste A yöntemiyle 7, B yöntemiyle 8 öğrenci ders aldı. Final puanlarına göre A yöntemi daha başarılı mı?', 'In a course 7 students were taught with method A and 8 with method B. Based on final scores, is method A more successful?'),
      input: {
        x: [78, 85, 69, 92, 88, 74, 81], y: [65, 72, 70, 80, 68, 61, 75, 73],
        alternative: 'greater', alpha: 0.05, method: 'auto', correct: true,
        labels: { x: L('Yöntem A', 'Method A'), y: L('Yöntem B', 'Method B'), variable: L('final puanı', 'final score') },
      },
    },
    {
      label: L('Büyük örneklem: Uygulama kullanım süresi', 'Large sample: app usage'),
      story: L('Bir uygulamanın iki farklı arayüzünü kullanan 24 ve 22 kişinin görev tamamlama puanları karşılaştırılıyor. İki arayüz arasında fark var mı?', 'Task completion scores of 24 and 22 people using two different interfaces of an app are compared. Is there a difference between the interfaces?'),
      input: {
        x: [52, 63, 62, 48, 50, 48, 57, 52, 58, 37, 65, 51, 57, 51, 49, 56, 59, 50, 51, 57, 45, 40, 55, 47],
        y: [32, 40, 43, 37, 35, 47, 54, 45, 41, 50, 53, 45, 51, 55, 45, 40, 50, 49, 56, 37, 42, 40],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true,
        labels: { x: L('Yeni arayüz', 'New interface'), y: L('Eski arayüz', 'Old interface'), variable: L('görev puanı', 'task score') },
      },
    },
  ],
};
