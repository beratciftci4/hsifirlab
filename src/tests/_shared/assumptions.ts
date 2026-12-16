// Parametrik testlerde otomatik varsayım kontrolleri: Shapiro-Wilk (normallik), Levene (varyans homojenliği)
import type { Step } from '../../core/types';
import { shapiroWilk } from '../../core/distributions/shapiro';
import { pf } from '../../core/distributions/continuous';
import { fmt, fmtP } from '../../core/utils/format';
import { pText } from './common';
import { L } from '../../i18n';

export function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Brown-Forsythe (medyan merkezli) Levene testi: |y − medyan| üzerinde tek yönlü ANOVA */
export function levene(groups: number[][]) {
  const z = groups.map((g) => { const m = median(g); return g.map((v) => Math.abs(v - m)); });
  const k = z.length, N = z.reduce((s, g) => s + g.length, 0);
  const means = z.map((g) => g.reduce((a, b) => a + b, 0) / g.length);
  const grand = z.flat().reduce((a, b) => a + b, 0) / N;
  const ssb = z.reduce((s, g, j) => s + g.length * (means[j] - grand) ** 2, 0);
  const ssw = z.reduce((s, g, j) => s + g.reduce((a, v) => a + (v - means[j]) ** 2, 0), 0);
  const df1 = k - 1, df2 = N - k;
  const F = ssw === 0 ? (ssb === 0 ? 0 : Infinity) : (ssb / df1) / (ssw / df2);
  const p = Number.isFinite(F) ? Math.max(0, 1 - pf(F, df1, df2)) : 0;
  return { F, p, df1, df2, z, means, ssb, ssw };
}

/**
 * Normallik (her grup) ve isteğe bağlı varyans homojenliği kontrolü.
 * Döner: çözüm adımı + ihlal uyarıları.
 */
export function assumptionCheck(groups: { name: string; values: number[] }[], opts: { levene?: boolean; alternative: string; alpha?: number }) {
  const a = 0.05;
  const rows: (string | number)[][] = [];
  const rowClass: (string | undefined)[] = [];
  const warnings: string[] = [];
  const bad: string[] = [];
  for (const g of groups) {
    if (g.values.length < 3 || g.values.length > 5000 || new Set(g.values).size === 1) {
      rows.push([g.name, g.values.length, '—', '—', L('hesaplanamadı', 'could not be computed')]); rowClass.push(undefined); continue;
    }
    const r = shapiroWilk(g.values);
    const ok = r.p >= a;
    if (!ok) bad.push(g.name);
    rows.push([`Shapiro-Wilk: ${g.name}`, g.values.length, fmt(r.W, 4), fmtP(r.p), ok ? L('normal varsayılabilir', 'normality can be assumed') : L('normallik reddedildi', 'normality rejected')]);
    rowClass.push(ok ? undefined : 'hl');
  }
  let lev: ReturnType<typeof levene> | null = null;
  if (opts.levene && groups.length >= 2 && groups.every((g) => g.values.length >= 2)) {
    lev = levene(groups.map((g) => g.values));
    const ok = lev.p >= a;
    rows.push([L(`Levene (medyan): varyans eşitliği`, `Levene (median): equal variances`), groups.reduce((s, g) => s + g.values.length, 0), `F = ${fmt(lev.F, 3)}`, fmtP(lev.p), ok ? L('varyanslar eşit varsayılabilir', 'equal variances can be assumed') : L('varyanslar farklı', 'variances differ')]);
    rowClass.push(ok ? undefined : 'hl');
    if (!ok) warnings.push(L(`Levene testi varyansların eşit olmadığını gösteriyor (${pText(lev.p)}).`, `The Levene test indicates unequal variances (${pText(lev.p)}).`));
  }
  if (bad.length) warnings.push(L(`Shapiro-Wilk testine göre ${bad.join(', ')} için normallik varsayımı sağlanmıyor (α = 0,05). ${opts.alternative} daha güvenli olabilir.`, `According to Shapiro-Wilk, normality does not hold for ${bad.join(', ')} (α = 0.05). ${opts.alternative} may be safer.`));
  const step: Step = {
    title: L('Varsayım kontrolü', 'Assumption check'),
    text: L('Testin varsayımları veriden kontrol edildi (α = 0,05). n büyükse (≥ 30) normallikten küçük sapmalar sonucu genellikle etkilemez.', 'The test\'s assumptions were checked from the data (α = 0.05). For large n (≥ 30) small departures from normality usually do not affect the result.'),
    table: { headers: [L('Kontrol', 'Check'), 'n', L('İstatistik', 'Statistic'), 'p', L('Sonuç', 'Result')], rows, rowClass },
  };
  return { step, warnings, levene: lev };
}
