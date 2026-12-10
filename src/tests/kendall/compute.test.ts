import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/kendall.json';

// Referanslar: R cor.test(method = "kendall") tanımı (SciPy kendalltau ile üretildi)
describe('Kendall tau', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.effectSize!.value).toBeCloseTo(f.expected.tau, 10);
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
    });
  }
  it('kritik τ (n = 10, çift yönlü α = 0,05) = 0,511', () => {
    const x = Array.from({ length: 10 }, (_, i) => i + 1);
    const s = compute({ x, y: [...x].reverse(), alternative: 'two.sided', alpha: 0.05, method: 'exact' });
    expect(s.rejection.critical).toBe('±τ_tablo = ±0,511');
  });
});
