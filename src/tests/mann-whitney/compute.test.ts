import { describe, it, expect } from 'vitest';
import { compute, type TwoSampleInput } from './compute';
import { wilcoxCritical, pwilcox } from '../../core/distributions/mannWhitneyExact';
import fixtures from '../../../fixtures/mann-whitney.json';

// Referanslar: R wilcox.test(x, y) ile aynı tanım (SciPy mannwhitneyu ile üretildi)
const base: Omit<TwoSampleInput, 'x' | 'y'> = { alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true };

describe('Mann-Whitney U kritik değerleri (çift yönlü α = 0,05 tablosu)', () => {
  const table: [number, number, number][] = [[5, 8, 6], [7, 8, 10], [10, 10, 23], [20, 20, 127], [4, 4, 0]];
  it.each(table)('n1=%i, n2=%i → %i', (m, n, c) => {
    expect(wilcoxCritical(m, n, 0.025)).toBe(c);
  });
  it('olasılıklar toplamı 1', () => {
    expect(pwilcox(12 * 15, 12, 15)).toBeCloseTo(1, 12);
  });
});

describe('Mann-Whitney U: referans veri setleri', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ ...base, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
      const uStep = s.steps.find((st) => st.title === 'U istatistikleri')!;
      expect(uStep.tex).toContain(`= ${String(f.expected.W).replace('.', '{,}')}, \\qquad U_2`);
    });
  }
});
