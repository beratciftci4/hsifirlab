import { describe, it, expect } from 'vitest';
import { compute, type WilcoxonInput } from './compute';
import { signrankCritical, psignrank } from '../../core/distributions/wilcoxonExact';
import fixtures from '../../../fixtures/wilcoxon-signed-rank.json';

// Referans değerler R (wilcox.test) ve SciPy (stats.wilcoxon) ile üretildi.
// R ile yeniden üretmek için: scripts/generate-fixtures.R

const base: Omit<WilcoxonInput, 'x'> = {
  mode: 'one', m0: 0, alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true,
};

describe('Wilcoxon kesin dağılım ve kritik değerler', () => {
  // Klasik Wilcoxon T tablosu (Siegel & Castellan; Conover)
  const table: [number, number | null, number | null][] = [
    // n, çift yönlü α=0,05, tek yönlü α=0,05
    [5, null, 0], [6, 0, 2], [10, 8, 10], [15, 25, 30], [20, 52, 60], [25, 89, 100],
  ];
  it.each(table)('n=%i kritik değerler tablo ile aynı', (n, two, one) => {
    expect(signrankCritical(n, 0.025)).toBe(two);
    expect(signrankCritical(n, 0.05)).toBe(one);
  });
  it('olasılıklar toplamı 1', () => {
    expect(psignrank(55, 10)).toBeCloseTo(1, 12);
  });
});

describe('Wilcoxon compute: referans veri setleri', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ ...base, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 6);
      if (f.expected.V !== undefined) {
        // R'daki V = T+; çözüm tablosundaki T+ ile karşılaştır
        const tplusStep = s.steps.find((st) => st.title === 'İşaretli sıra toplamları')!;
        expect(tplusStep.tex).toContain(`= ${String(f.expected.V).replace('.', '{,}')} \\\\`);
      }
      if (f.expected.decision) expect(s.decision).toBe(f.expected.decision);
    });
  }
});

describe('Wilcoxon compute: kenar durumlar', () => {
  it('tüm farklar sıfırsa hata verir', () => {
    expect(() => compute({ ...base, x: [3, 3, 3], m0: 3 })).toThrow();
  });
  it('eşleştirilmişte uzunluklar farklıysa hata verir', () => {
    expect(() => compute({ ...base, mode: 'paired', x: [1, 2, 3], y: [1, 2] })).toThrow();
  });
  it('n=5 çift yönlüde ret bölgesi oluşmaz', () => {
    const s = compute({ ...base, x: [1, 2, 3, 4, 5] });
    expect(s.rejection.critical).toBe('yok');
    expect(s.decision).toBe('fail');
  });
});
