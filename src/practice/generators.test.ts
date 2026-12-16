import { describe, it, expect } from 'vitest';
import { generators } from './generators';
import { getTest } from '../tests/registry';

describe('Alıştırma üreticileri', () => {
  for (const [id, g] of Object.entries(generators)) {
    it(`${id}: 120 rastgele soru hatasız çözülür`, () => {
      const test = getTest(g.make().testId)!;
      expect(test).toBeDefined();
      const decisions = new Set<string>();
      for (let i = 0; i < 120; i++) {
        const ex = g.make();
        expect(ex.testId).toBe(test.meta.id);
        const s = test.compute(ex.input);
        expect(Number.isFinite(s.statistic.value)).toBe(true);
        decisions.add(s.decision);
      }
      expect(decisions.size).toBe(2); // hem ret hem kabul çıkabilmeli
    }, 60000);
  }
});
