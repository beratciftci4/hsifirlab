import type { TestModule, Design } from '../core/types';
import { wilcoxonSignedRank } from './wilcoxon-signed-rank';
import { signTest } from './sign';
import { mannWhitney } from './mann-whitney';
import { chiSquareIndependence } from './chi-square-independence';
import { fisher } from './fisher';
import { kruskalWallis } from './kruskal-wallis';
import { spearman } from './spearman';
import { binomial } from './binomial';
import { chiSquareGof } from './chi-square-gof';
import { mcnemar } from './mcnemar';
import { kendall } from './kendall';
import { medianTest } from './median';
import { friedman } from './friedman';
import { cochranQ } from './cochran-q';
import { runs } from './runs';
import { ksOne } from './ks-one';
import { ksTwo } from './ks-two';
import { tOne } from './t-one';
import { tIndependent } from './t-independent';
import { fTestModule } from './f-test';
import { anova } from './anova';
import { pearson } from './pearson';
import { shapiro } from './shapiro-wilk';
import { leveneTest } from './levene';
import { regression } from './regression';
import { twoProportions } from './two-proportions';
import { anovaTwo } from './anova-two';
import { L } from '../i18n';

/**
 * Yeni test eklemek: src/tests/<id>/ klasörünü oluştur (meta.ts, compute.ts, index.ts, compute.test.ts)
 * ve aşağıdaki listeye bir satır ekle.
 */
export const registry: TestModule[] = [binomial, chiSquareGof, ksOne, runs, signTest, wilcoxonSignedRank, mcnemar, mannWhitney, medianTest, ksTwo, chiSquareIndependence, fisher, kruskalWallis, friedman, cochranQ, spearman, kendall, tOne, tIndependent, fTestModule, anova, anovaTwo, pearson, regression, twoProportions, shapiro, leveneTest];

export function getTest(id: string): TestModule | undefined {
  return registry.find((t) => t.meta.id === id);
}

/** Kütüphanede "yakında" olarak gösterilecek planlı testler */
export const planned: { name: string; design: Design; parametric?: boolean }[] = [];

export const designLabels: Record<Design, string> = {
  one: L('Tek örneklem', 'One sample'),
  paired: L('Bağımlı iki örneklem', 'Two dependent samples'),
  independent2: L('Bağımsız iki örneklem', 'Two independent samples'),
  'k-independent': L('k bağımsız örneklem', 'k independent samples'),
  'k-related': L('k bağımlı örneklem', 'k dependent samples'),
  association: L('İlişki', 'Association'),
};
