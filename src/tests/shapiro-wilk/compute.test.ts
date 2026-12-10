import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import { swCritical } from '../../core/distributions/shapiro';

describe('Shapiro-Wilk modülü', () => {
  it('çarpık veride normallik reddedilir (SciPy: W = 0,6460, p = 0,00027)', () => {
    const s = compute({ mode: 'one', x: [1, 1, 1, 2, 2, 3, 4, 6, 9, 15, 30, 60], alpha: 0.05 });
    expect(s.statistic.value).toBeCloseTo(0.6459924504358736, 6);
    expect(s.decision).toBe('reject');
  });
  it('W = b² / SS gösterimi hesaplanan W ile tutarlı', () => {
    const s = compute({ mode: 'one', x: [498, 503, 495, 501, 492, 497, 499, 494, 502, 496, 493, 498], alpha: 0.05 });
    const st = s.steps.find((x) => x.title === 'W istatistiği')!;
    expect(st.tex).toContain('= 0{,}9689');
  });
  it('kritik W, p = α sınırında', () => {
    // Shapiro-Wilk tablosu (α = 0,05): n = 10 → 0,842; n = 20 → 0,905 (Royston yaklaşımı ±0,005)
    expect(swCritical(10, 0.05)).toBeCloseTo(0.842, 1);
    expect(Math.abs(swCritical(20, 0.05) - 0.905)).toBeLessThan(0.01);
  });
});
