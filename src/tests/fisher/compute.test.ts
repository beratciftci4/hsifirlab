import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/fisher.json';

// Referanslar: R fisher.test ile aynı tanım (SciPy fisher_exact ile üretildi)
describe('Fisher kesin testi: referans tablolar', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, correct: false, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 10);
    });
  }
  it('2 × 2 olmayan tabloda hata', () => {
    expect(() => compute({ table: [[1, 2, 3], [4, 5, 6]], alpha: 0.05, correct: false })).toThrow();
  });
  it('olasılıklar toplamı 1 ve ret bölgesi p ≤ α ile tutarlı', () => {
    const s = compute({ table: [[7, 2], [3, 8]], alpha: 0.05, correct: false, alternative: 'greater' });
    expect(s.chart?.kind === 'discrete' && s.chart.ps.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(s.decision).toBe('reject');
  });
});
