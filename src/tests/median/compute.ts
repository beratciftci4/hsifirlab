import { InputError, type Solution, type Step } from '../../core/types';
import { fmt, tex } from '../../core/utils/format';
import { compute as chiSquare } from '../chi-square-independence/compute';
import { compute as fisher } from '../fisher/compute';
import { decisionHead, rStr, rVec } from '../_shared/common';

export interface MedianInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  method?: 'auto' | 'chisq' | 'fisher';
  correct?: boolean;
  labels?: { variable?: string };
}

function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function compute(input: MedianInput): Solution {
  const groups = input.groups.filter((g) => g.values.length);
  const k = groups.length;
  if (k < 2) throw new InputError('En az iki grubun verisi girilmeli.');
  const names = groups.map((g, j) => g.name?.trim() || `Grup ${j + 1}`);
  const varName = input.labels?.variable?.trim() || 'değerler';
  const all = groups.flatMap((g) => g.values);
  const N = all.length;
  const M = median(all);
  const table = groups.map((g) => [g.values.filter((v) => v > M).length, g.values.filter((v) => v <= M).length]);
  const above = table.reduce((s, r) => s + r[0], 0);
  if (above === 0 || above === N) throw new InputError('Tüm gözlemler medyanın aynı tarafında; test uygulanamaz.');

  let method = input.method ?? 'auto';
  const expMin = Math.min(...table.flatMap((r) => { const n = r[0] + r[1]; return [(n * above) / N, (n * (N - above)) / N]; }));
  if (method === 'auto') method = k === 2 && (N < 20 || expMin < 5) ? 'fisher' : 'chisq';
  if (method === 'fisher' && k !== 2) throw new InputError('Fisher kesin testi burada yalnızca iki grup için kullanılabilir.');

  const tableInput = {
    table, rowNames: names, colNames: [`> ${fmt(M)}`, `≤ ${fmt(M)}`], alpha: input.alpha,
    correct: input.correct ?? true, alternative: 'two.sided' as const, design: 'homogeneity' as const,
    labels: { rowVar: 'Grup', colVar: 'medyana göre konum' },
  };
  const inner = method === 'fisher' ? fisher(tableInput) : chiSquare(tableInput);

  const pre: Step[] = [
    {
      title: 'Birleşik medyan',
      tex: `N = ${N}, \\qquad M = \\operatorname{medyan} = ${tex(M)}`,
      text: `Tüm gruplardaki ${N} gözlem birlikte sıralanır ve ortanca değer bulunur. Her gözlem M'den büyükse "> M", değilse "≤ M" sayılır.`,
    },
    {
      title: 'Gruplara göre sayımlar',
      table: {
        headers: ['Grup', 'n', `> ${fmt(M)}`, `≤ ${fmt(M)}`],
        rows: table.map((r, j) => [names[j], r[0] + r[1], r[0], r[1]]),
        rowClass: table.map((_, j) => `g${(j % 6) + 1}`),
      },
    },
  ];
  const innerSteps = inner.steps.filter((s) => s.title !== 'Gözlenen frekanslar (O)' && s.title !== 'Gözlenen tablo ve marjinal toplamlar' && s.title !== 'İlişkinin gücü');

  const rCode = [
    ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
    `M <- median(c(${groups.map((_, j) => `g${j + 1}`).join(', ')}))`,
    `tablo <- rbind(${groups.map((_, j) => `${rStr(names[j])} = c(sum(g${j + 1} > M), sum(g${j + 1} <= M))`).join(',\n               ')})`,
    method === 'fisher' ? 'fisher.test(tablo)' : `chisq.test(tablo${k === 2 ? `, correct = ${input.correct ?? true ? 'TRUE' : 'FALSE'}` : ''})`,
  ].join('\n');

  return {
    ...inner,
    hypotheses: {
      verbal: `H₀: ${names.join(', ')} gruplarının ${varName} medyanları eşittir. H₁: En az bir grubun medyanı farklıdır.`,
      h0: `H_0: M_1 = ${k > 2 ? '\\dots = ' : ''}M_${k}`,
      h1: k === 2 ? 'H_1: M_1 \\neq M_2' : 'H_1: \\text{En az bir } M_j \\text{ farklıdır}',
    },
    testChoice: {
      name: `Medyan testi (${method === 'fisher' ? 'Fisher kesin' : 'ki-kare'})`,
      reason: `${k} bağımsız grubun medyanları karşılaştırılıyor; veri sıralayıcı ya da aykırı değerli. Gözlemler birleşik medyana göre ikiye ayrılıp ${k} × 2 tablo kuruldu. ` +
        (method === 'fisher' ? 'Örneklem küçük olduğu için tablo Fisher kesin testiyle değerlendirildi.' : 'Tablo ki-kare testiyle değerlendirildi.'),
    },
    alphaAndN: { alpha: input.alpha, n: N, text: `α = ${fmt(input.alpha)}; ${names.map((nm, j) => `n(${nm}) = ${groups[j].values.length}`).join(', ')}; N = ${N}.` },
    steps: [...pre, ...innerSteps],
    interpretation: `${decisionHead(input.alpha, inner.pValue, inner.decision === 'reject')} ${names.join(', ')} gruplarının ${varName} medyanlarının farklı olduğunu söylemek için yeterli kanıt ${inner.decision === 'reject' ? 'vardır' : 'yoktur'}. ` +
      `Medyanın üstünde kalan oranlar: ${names.map((nm, j) => `${nm} %${fmt((100 * table[j][0]) / (table[j][0] + table[j][1]), 1)}`).join(', ')}.`,
    effectSize: undefined,
    rCode,
  };
}
