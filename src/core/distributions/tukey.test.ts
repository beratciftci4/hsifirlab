import { describe, it, expect } from 'vitest';
import { ptukey, qtukey } from './tukey';
import { compute as anova } from '../../tests/anova/compute';
import { compute as friedman } from '../../tests/friedman/compute';

// Referanslar: SciPy studentized_range, tukey_hsd (R ptukey / TukeyHSD ile aynı)
describe('Studentized range dağılımı', () => {
  it.each([[3.5, 3, 18, 0.941775312401356], [2.0, 4, 10, 0.48103732438762536], [4.2, 5, 30, 0.9572734617798626], [3.0, 3, Infinity, 0.9144574283450421]])(
    'ptukey(%f, %i, %f)', (q, k, df, p) => expect(ptukey(q, k, df)).toBeCloseTo(p, 9));
  it('qtukey', () => {
    expect(qtukey(0.95, 3, 18)).toBeCloseTo(3.609303828706538, 6);
    expect(qtukey(0.95, 3, Infinity)).toBeCloseTo(3.314493155398122, 6);
  });
});

const pCol = (s: ReturnType<typeof anova>, title: string, pair: string, col: number) => {
  const st = s.steps.find((x) => x.title.startsWith(title))!;
  return String(st.table!.rows.find((r) => r[0] === pair)![col]);
};

describe('Çoklu karşılaştırmalar', () => {
  it('ANOVA Tukey HSD', () => {
    const s = anova({ alpha: 0.05, groups: [[72, 78, 69, 75, 80, 74, 77], [81, 85, 79, 88, 83, 86, 84], [70, 73, 68, 76, 71, 74, 72]].map((v, i) => ({ name: 'G' + (i + 1), values: v })) });
    expect(pCol(s, 'Çoklu karşılaştırma (Tukey', 'G1 – G2', 3)).toBe('0,0002');
    expect(pCol(s, 'Çoklu karşılaştırma (Tukey', 'G1 – G3', 3)).toBe('0,2085');
    expect(pCol(s, 'Çoklu karşılaştırma (Tukey', 'G2 – G3', 3)).toBe('< 0,0001');
  });
  it('ANOVA Tukey-Kramer (eşit olmayan n)', () => {
    const s = anova({ alpha: 0.05, groups: [[5.1, 4.8, 6.0, 5.5], [6.2, 5.9, 6.8], [4.1, 4.5, 3.9, 4.8, 4.2], [5.0, 5.3, 4.9, 5.6]].map((v, i) => ({ name: 'G' + (i + 1), values: v })) });
    expect(pCol(s, 'Çoklu karşılaştırma (Tukey', 'G1 – G2', 3)).toBe('0,0454');
    expect(pCol(s, 'Çoklu karşılaştırma (Tukey', 'G3 – G4', 3)).toBe('0,03');
  });
  it('Friedman Nemenyi', () => {
    const s = friedman({ alpha: 0.05, method: 'chisq', treatments: ['A', 'B', 'C'], data: [[6, 5, 8], [7, 6, 9], [5, 5, 7], [8, 6, 9], [6, 4, 8], [7, 7, 8], [5, 4, 6], [6, 5, 9]] });
    expect(pCol(s as any, 'Çoklu karşılaştırma (Nemenyi', 'A – B', 3)).toBe('0,2909');
    expect(pCol(s as any, 'Çoklu karşılaştırma (Nemenyi', 'A – C', 3)).toBe('0,0631');
    expect(pCol(s as any, 'Çoklu karşılaştırma (Nemenyi', 'B – C', 3)).toBe('0,0005');
  });
});
