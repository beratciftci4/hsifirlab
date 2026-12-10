import { InputError, type Alternative, type Solution, type Step } from '../../core/types';
import { fmt, fmtP, tex } from '../../core/utils/format';
import { pf, pt as pt0, qt } from '../../core/distributions/continuous';
import { shapiroWilk } from '../../core/distributions/shapiro';
import { ALT_TEX, decisionHead, mean, rVec, tTest } from '../_shared/common';

export interface RegressionInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  labels?: { x?: string; y?: string };
}

export function compute(input: RegressionInput): Solution {
  const { x, y, alternative, alpha } = input;
  const xName = input.labels?.x?.trim() || 'X', yName = input.labels?.y?.trim() || 'Y';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  if (x.length !== y.length) throw new InputError(`İki değişkenin gözlem sayısı aynı olmalı (${xName}: ${x.length}, ${yName}: ${y.length}).`);
  const n = x.length;
  if (n < 3) throw new InputError('En az 3 gözlem çifti gerekir.');
  const mx = mean(x), my = mean(y);
  const sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0);
  const syy = y.reduce((s, v) => s + (v - my) ** 2, 0);
  const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0);
  if (sxx === 0) throw new InputError(`${xName} sabit; eğim hesaplanamaz.`);
  const b1 = sxy / sxx, b0 = my - b1 * mx;
  const yhat = x.map((v) => b0 + b1 * v);
  const e = y.map((v, i) => v - yhat[i]);
  const sse = e.reduce((s, v) => s + v * v, 0);
  const ssr = syy - sse;
  const df = n - 2;
  const mse = sse / df;
  const s = Math.sqrt(mse);
  const se1 = s / Math.sqrt(sxx);
  const se0 = s * Math.sqrt(1 / n + (mx * mx) / sxx);
  const t = se1 === 0 ? Math.sign(b1) * 1e12 : b1 / se1;
  const F = t * t;
  const r2 = syy === 0 ? 1 : ssr / syy;
  const res = tTest(t, df, alternative, alpha);
  const tc2 = qt(1 - alpha / 2, df);
  const ci = [b1 - tc2 * se1, b1 + tc2 * se1];
  const pF = 1 - pf(F, 1, df);
  const p0 = 2 * (1 - pt0(Math.abs(b0 / se0), df));

  const warnings: string[] = [];
  let normTxt = '';
  if (n >= 3 && sse > 1e-12 * (syy || 1)) {
    const sw = shapiroWilk(e);
    const ok = sw.p > 0.05;
    normTxt = `Artıklar için Shapiro-Wilk: W = ${fmt(sw.W, 4)}, p = ${fmtP(sw.p)} → ${ok ? 'normallik varsayılabilir' : 'normallik şüpheli'}.`;
    if (!ok) warnings.push(`Artıklar normal dağılmıyor olabilir (Shapiro-Wilk p = ${fmtP(sw.p)}). Küçük örneklemde t ve F testlerinin sonuçları dikkatle yorumlanmalı; Spearman korelasyonu alternatif olabilir.`);
  }
  if (n < 5) warnings.push('Çok az gözlem var; tahminler ve testler güvenilir değildir.');

  const steps: Step[] = [];
  steps.push({
    title: 'Saçılım grafiği ve regresyon doğrusu',
    text: 'Noktaların doğrusal bir eğilim izleyip izlemediğine ve aykırı değer olup olmadığına bakılır.',
    scatter: { x, y, line: { b0, b1, label: `Ŷ = ${fmt(b0, 4)} ${b1 < 0 ? '−' : '+'} ${fmt(Math.abs(b1), 4)}·X` }, xLabel: xName, yLabel: yName },
  });
  steps.push({
    title: 'Kareler toplamları ve katsayılar',
    tex: `\\bar x = ${tex(mx, 4)}, \\quad \\bar y = ${tex(my, 4)}, \\quad S_{xx} = ${tex(sxx, 4)}, \\quad S_{xy} = ${tex(sxy, 4)} \\\\ b_1 = \\frac{S_{xy}}{S_{xx}} = \\frac{${tex(sxy, 4)}}{${tex(sxx, 4)}} = ${tex(b1, 4)}, \\qquad b_0 = \\bar y - b_1 \\bar x = ${tex(b0, 4)} \\\\ \\hat y = ${tex(b0, 4)} ${b1 < 0 ? '-' : '+'} ${tex(Math.abs(b1), 4)}\\,x`,
  });
  if (n <= 25) steps.push({
    title: 'Tahminler ve artıklar',
    table: {
      headers: ['i', xName, yName, 'ŷ', 'e = y − ŷ', 'e²'],
      rows: [...x.map((v, i) => [i + 1, fmt(v), fmt(y[i]), fmt(yhat[i], 4), fmt(e[i], 4), fmt(e[i] ** 2, 4)]), ['Σ', '', '', '', fmt(0, 4), fmt(sse, 4)]],
      rowClass: [...x.map((_, i) => (e[i] >= 0 ? 'pos' : 'neg')), 'total'],
    },
  });
  steps.push({
    title: 'Regresyon ANOVA tablosu',
    table: {
      headers: ['Kaynak', 'KT', 'sd', 'KO', 'F', 'p'],
      rows: [
        ['Regresyon', fmt(ssr, 4), 1, fmt(ssr, 4), fmt(F, 4), fmtP(pF)],
        ['Hata', fmt(sse, 4), df, fmt(mse, 4), '', ''],
        ['Toplam', fmt(syy, 4), n - 1, '', '', ''],
      ],
      rowClass: ['', '', 'total'],
    },
    tex: `R^2 = \\frac{KT_R}{KT_T} = \\frac{${tex(ssr, 4)}}{${tex(syy, 4)}} = ${tex(r2, 4)}, \\qquad s = \\sqrt{KO_H} = ${tex(s, 4)}`,
  });
  steps.push({
    title: 'Katsayılar tablosu',
    table: {
      headers: ['Katsayı', 'Tahmin', 'Std. hata', 't', 'p (çift yönlü)'],
      rows: [
        ['b₀ (sabit)', fmt(b0, 4), fmt(se0, 4), fmt(b0 / se0, 3), fmtP(p0)],
        ['b₁ (eğim)', fmt(b1, 4), fmt(se1, 4), fmt(t, 3), fmtP(Math.min(1, 2 * Math.min(pt0(t, df), 1 - pt0(t, df))))],
      ],
      rowClass: ['muted', 'hl'],
    },
  });
  steps.push({
    title: 'Eğim testi',
    tex: `SH(b_1) = \\frac{s}{\\sqrt{S_{xx}}} = \\frac{${tex(s, 4)}}{\\sqrt{${tex(sxx, 4)}}} = ${tex(se1, 4)}, \\qquad t = \\frac{b_1}{SH(b_1)} = ${tex(t, 4)} \\\\ ${res.pTex}`,
  });
  if (normTxt) steps.push({ title: 'Varsayım kontrolü (artıklar)', text: normTxt });

  const yDir = b1 > 0 ? 'artmaktadır' : 'azalmaktadır';
  return {
    hypotheses: {
      verbal: alternative === 'two.sided' ? `H₀: ${xName}, ${yName} değişkenini doğrusal olarak açıklamaz (β₁ = 0). H₁: Eğim sıfırdan farklıdır.` : `H₀: β₁ = 0. H₁: ${xName} arttıkça ${yName} ${alternative === 'greater' ? 'artar' : 'azalır'} (β₁ ${alternative === 'greater' ? '>' : '<'} 0).`,
      h0: 'H_0: \\beta_1 = 0', h1: `H_1: \\beta_1 ${ALT_TEX[alternative]} 0`,
    },
    testChoice: { name: 'Basit doğrusal regresyon, eğim için t testi', reason: `${yName} (bağımlı) ile ${xName} (bağımsız) sayısal; ${yName} değişkeninin ${xName} ile doğrusal olarak açıklanıp açıklanmadığı sınanıyor.` },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n} gözlem çifti, sd = n − 2 = ${df}.` },
    samplingDist: { exact: true, text: 'Hatalar normal dağılıyorsa ve H₀ doğruysa t istatistiği n − 2 serbestlik dereceli t dağılımına uyar.', tex: `t = \\frac{b_1}{SH(b_1)} \;\\sim\; t_{${df}}` },
    rejection: { text: alternative === 'two.sided' ? 'Çift yönlü test: ret bölgesi iki kuyrukta.' : `Tek yönlü test: ret bölgesi ${alternative === 'greater' ? 'sağ' : 'sol'} kuyrukta.`, tex: `\\text{Ret bölgesi: } ${res.rejectionTex}`, critical: res.critical },
    steps,
    statistic: { name: 't', value: t, tex: `t = ${tex(t, 3)}` },
    pValue: res.p,
    decision: res.reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, res.p, res.reject)} ${res.reject ? `${xName} ${yName} değişkenini anlamlı biçimde açıklamaktadır: ${xName} 1 birim arttıkça ${yName} ortalama ${fmt(Math.abs(b1), 4)} birim ${yDir}.` : `${xName} ile ${yName} arasında anlamlı bir doğrusal ilişki gösterilemedi.`} R² = ${fmt(r2, 4)}: ${yName} değişkenliğinin %${fmt(r2 * 100, 1)} kadarı ${xName} ile açıklanmaktadır. β₁ için %${fmt((1 - alpha) * 100)} güven aralığı: [${fmt(ci[0], 4)}; ${fmt(ci[1], 4)}].`,
    effectSize: { name: 'R²', value: r2, text: `R² = ${fmt(r2, 4)} (r = ${fmt(Math.sign(b1) * Math.sqrt(Math.max(0, r2)), 4)})` },
    chart: { kind: 'continuous', dist: 't', df, observed: t, critical: res.tc, alternative, xLabel: 't' },
    warnings,
    rCode: [
      `x <- ${rVec(x)}   # ${xName}`,
      `y <- ${rVec(y)}   # ${yName}`,
      'model <- lm(y ~ x)',
      'summary(model)   # katsayılar, t, p, R²',
      'anova(model)     # regresyon ANOVA tablosu',
      `confint(model, level = ${1 - alpha})`,
      'shapiro.test(residuals(model))   # artıkların normalliği',
      'plot(x, y); abline(model, col = "red")',
    ].join('\n'),
  };
}
