import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/anova-two.json';

// Referans: NumPy/SciPy ile bağımsız hesap = R summary(aov(deger ~ A * B))
describe('İki yönlü ANOVA', () => {
  (fixtures as any[]).forEach((f, i) => {
    for (const k of Object.keys(f.expected) as ('A' | 'B' | 'AB')[]) {
      it(`veri ${i + 1}, ${k}`, () => {
        const s = compute({ aNames: [], bNames: [], cells: f.cells, alpha: 0.05, method: k });
        expect(s.statistic.value).toBeCloseTo(f.expected[k].F, 9);
        expect(s.pValue).toBeCloseTo(f.expected[k].p, 10);
      });
    }
  });
  it('dengesiz tasarım reddedilir', () => {
    expect(() => compute({ aNames: [], bNames: [], cells: [[[1, 2], [3]], [[4, 5], [6, 7]]], alpha: 0.05, method: 'A' })).toThrow(/dengeli/);
  });
});
