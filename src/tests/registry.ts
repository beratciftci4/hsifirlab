import type { TestModule, Design } from '../core/types';
import { wilcoxonSignedRank } from './wilcoxon-signed-rank';
import { signTest } from './sign';
import { mannWhitney } from './mann-whitney';
import { chiSquareIndependence } from './chi-square-independence';
import { fisher } from './fisher';
import { kruskalWallis } from './kruskal-wallis';
import { spearman } from './spearman';

/**
 * Yeni test eklemek: src/tests/<id>/ klasörünü oluştur (meta.ts, compute.ts, index.ts, compute.test.ts)
 * ve aşağıdaki listeye bir satır ekle.
 */
export const registry: TestModule[] = [signTest, wilcoxonSignedRank, mannWhitney, chiSquareIndependence, fisher, kruskalWallis, spearman];

export function getTest(id: string): TestModule | undefined {
  return registry.find((t) => t.meta.id === id);
}

/** Kütüphanede "yakında" olarak gösterilecek planlı testler */
export const planned: { name: string; design: Design; parametric?: boolean }[] = [
  { name: 'Binom testi', design: 'one' },
  { name: 'Ki-kare uyum iyiliği', design: 'one' },
  { name: 'Kolmogorov-Smirnov (tek örneklem)', design: 'one' },
  { name: 'Diziler (runs) testi', design: 'one' },
  { name: 'Medyan testi', design: 'independent2' },
  { name: 'İki örneklem Kolmogorov-Smirnov', design: 'independent2' },
  { name: 'McNemar', design: 'paired' },
  { name: 'Friedman', design: 'k-related' },
  { name: 'Cochran Q', design: 'k-related' },
  { name: 'Kendall tau', design: 'association' },
  { name: 'z ve t testleri', design: 'one', parametric: true },
  { name: 'F testi, tek yönlü ANOVA', design: 'k-independent', parametric: true },
  { name: 'Pearson korelasyonu', design: 'association', parametric: true },
];

export const designLabels: Record<Design, string> = {
  one: 'Tek örneklem',
  paired: 'Bağımlı iki örneklem',
  independent2: 'Bağımsız iki örneklem',
  'k-independent': 'k bağımsız örneklem',
  'k-related': 'k bağımlı örneklem',
  association: 'İlişki',
};
