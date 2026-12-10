import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/regression.json';

// Referans: SciPy linregress = R summary(lm(y ~ x))
describe('Basit doğrusal regresyon', () => {
  (fixtures as any[]).forEach((f, i) => {
    it(`veri ${i + 1}`, () => {
      const s = compute({ x: f.x, y: f.y, alternative: 'two.sided', alpha: 0.05 });
      expect(s.statistic.value).toBeCloseTo(f.t, 8);
      expect(s.pValue).toBeCloseTo(f.p, 10);
      expect(s.effectSize!.value).toBeCloseTo(f.r2, 10);
      const coef = s.steps.find((x) => x.title === 'Katsayılar tablosu')!.table!.rows;
      expect(Number(String(coef[1][1]).replace(',', '.'))).toBeCloseTo(f.b1, 3);
      const g = compute({ x: f.x, y: f.y, alternative: 'greater', alpha: 0.05 });
      expect(g.pValue).toBeCloseTo(f.pg, 10);
    });
  });
});
