import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/chi-square-independence.json';

// Referanslar: R chisq.test ile aynı tanım (SciPy chi2_contingency ile üretildi)
describe('Ki-kare bağımsızlık: referans tablolar', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.statistic.value).toBeCloseTo(f.expected.chi2, 8);
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
      expect(s.chart && s.chart.kind === 'continuous' && s.chart.df).toBe(f.expected.df);
    });
  }
  it('kritik değer χ²(0,05; 1) = 3,841', () => {
    const s = compute({ table: [[30, 10], [20, 25]], alpha: 0.05, correct: true });
    expect(s.rejection.critical).toBe('χ²_tablo = 3,841');
  });
  it('küçük beklenen frekansta uyarı verir', () => {
    const s = compute({ table: [[3, 1], [1, 3]], alpha: 0.05, correct: true });
    expect(s.warnings.join(' ')).toContain('Fisher');
  });
  it('negatif ya da kesirli hücrede hata', () => {
    expect(() => compute({ table: [[1.5, 2], [3, 4]], alpha: 0.05, correct: true })).toThrow();
  });
});
