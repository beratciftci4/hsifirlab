import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/kruskal-wallis.json';

// Referanslar: R kruskal.test ile aynı tanım (SciPy stats.kruskal ile üretildi)
describe('Kruskal-Wallis: referans veri setleri', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.statistic.value).toBeCloseTo(f.expected.H, 8);
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
    });
  }
  it('Dunn testi (Bonferroni) beklenen çiftleri bulur', () => {
    const s = compute({ alpha: 0.05, groups: (fixtures as any[])[0].input.groups });
    const dunn = s.steps.find((st) => st.title.startsWith('Çoklu karşılaştırma'))!;
    const row = dunn.table!.rows.find((r) => String(r[0]).includes('Grup 2 – Grup 3'))!;
    expect(row[2]).toBe('3,318');
    expect(row[4]).toBe('0,0027');
    expect(row[5]).toBe('Farklı');
  });
});
