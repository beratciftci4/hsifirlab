// Tek örneklem / bağımlı iki örneklem konum testlerinin (işaret, Wilcoxon) ortak parçaları:
// farkların hesaplanması, hipotez cümleleri ve sözel yorum.

import { InputError, type Alternative } from '../../core/types';
import { nearlyEqual } from '../../core/utils/rank';
import { fmt, fmtP, tex } from '../../core/utils/format';
import { L } from '../../i18n';

export interface LocationInput {
  mode: 'one' | 'paired';
  x: number[];
  y?: number[];
  m0?: number;
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  correct: boolean;
  labels?: { variable?: string; unit?: string; x?: string; y?: string };
}

export interface Names {
  varName: string;
  unit: string;   // başında boşlukla, ör. " dk"
  xName: string;
  yName: string;
}

export function names(input: LocationInput): Names {
  const lab = input.labels ?? {};
  return {
    varName: lab.variable?.trim() || L('değişken', 'variable'),
    unit: lab.unit?.trim() ? ' ' + lab.unit.trim() : '',
    xName: lab.x?.trim() || 'X',
    yName: lab.y?.trim() || 'Y',
  };
}

export interface Diffs {
  dAll: number[];      // ham farklar
  d: number[];         // kayan nokta sıfırları temizlenmiş farklar
  nonZero: number[];   // sıfır olmayan farkların indeksleri
  nZero: number;
  n: number;           // sıfırlar atıldıktan sonra
}

export function prepareDiffs(input: LocationInput): Diffs {
  const { mode, x, alpha } = input;
  const y = input.y ?? [];
  const m0 = input.m0 ?? 0;
  const N = names(input);
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (x.length === 0) throw new InputError(L('Veri girilmedi.', 'No data entered.'));
  if (mode === 'paired' && y.length !== x.length)
    throw new InputError(L(`Eşleştirilmiş veride iki sütunun uzunluğu aynı olmalı (${N.xName}: ${x.length}, ${N.yName}: ${y.length}).`, `In paired data both columns must have the same length (${N.xName}: ${x.length}, ${N.yName}: ${y.length}).`));

  const dAll = mode === 'paired' ? x.map((v, i) => v - y[i]) : x.map((v) => v - m0);
  const d = dAll.map((v) => (nearlyEqual(v, 0) ? 0 : v));
  const nonZero = d.map((v, i) => (v !== 0 ? i : -1)).filter((i) => i >= 0);
  const n = nonZero.length;
  if (n === 0) throw new InputError(L('Tüm farklar sıfır; test uygulanamaz.', 'All differences are zero; the test cannot be applied.'));
  return { dAll, d, nonZero, nZero: dAll.length - n, n };
}

export function hypotheses(input: LocationInput) {
  const { mode, alternative } = input;
  const m0 = input.m0 ?? 0;
  const { varName, unit, xName, yName } = names(input);
  const M = mode === 'paired' ? 'M_D' : 'M';
  const ref = mode === 'paired' ? '0' : tex(m0);
  const relTex = { 'two.sided': '\\neq', less: '<', greater: '>' }[alternative];
  let verbal: string;
  if (mode === 'one') {
    const rel = { 'two.sided': L('farklıdır', 'different from'), less: L('küçüktür', 'less than'), greater: L('büyüktür', 'greater than') }[alternative];
    verbal = L(`H₀: ${cap(varName)} medyanı ${fmt(m0)}${unit} değerine eşittir. H₁: ${cap(varName)} medyanı ${fmt(m0)}${unit} değerinden ${rel}.`, `H₀: The median of ${varName} equals ${fmt(m0)}${unit}. H₁: The median of ${varName} is ${rel} ${fmt(m0)}${unit}.`);
  } else {
    const rel = {
      'two.sided': L(`${xName} ile ${yName} arasında fark vardır (farkların medyanı sıfırdan farklıdır)`, `There is a difference between ${xName} and ${yName} (the median of the differences is not zero)`),
      less: L(`${xName} değerleri ${yName} değerlerinden küçüktür (farkların medyanı sıfırdan küçüktür)`, `${xName} values are smaller than ${yName} values (the median of the differences is below zero)`),
      greater: L(`${xName} değerleri ${yName} değerlerinden büyüktür (farkların medyanı sıfırdan büyüktür)`, `${xName} values are greater than ${yName} values (the median of the differences is above zero)`),
    }[alternative];
    verbal = L(`H₀: ${xName} ile ${yName} arasında fark yoktur (farkların medyanı sıfırdır). H₁: ${rel}.`, `H₀: There is no difference between ${xName} and ${yName} (the median of the differences is zero). H₁: ${rel}.`);
  }
  return { verbal, h0: `H_0: ${M} = ${ref}`, h1: `H_1: ${M} ${relTex} ${ref}` };
}

/** posDominant: pozitif farklar baskın mı (yalnızca çift yönlü yorumda yön belirtmek için) */
export function interpretation(input: LocationInput, pValue: number, reject: boolean, posDominant: boolean): string {
  const { mode, alternative, alpha } = input;
  const m0 = input.m0 ?? 0;
  const { varName, unit, xName, yName } = names(input);
  const pTxt = L(`p ${pValue < 0.0001 ? '< 0,0001' : '= ' + fmtP(pValue)}`, `p ${pValue < 0.0001 ? '< 0.0001' : '= ' + fmtP(pValue)}`);
  const head = L(`α = ${fmt(alpha)} düzeyinde H₀ ${reject ? 'reddedilir' : 'reddedilemez'} (${pTxt}).`, `At α = ${fmt(alpha)}, H₀ is ${reject ? 'rejected' : 'not rejected'} (${pTxt}).`);
  if (mode === 'one') {
    const relTxt = { 'two.sided': L('farklı olduğunu', 'is different from'), less: L('küçük olduğunu', 'is less than'), greater: L('büyük olduğunu', 'is greater than') }[alternative];
    const core = L(`${cap(varName)} medyanının ${fmt(m0)}${unit} değerinden ${relTxt} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `There is ${reject ? 'enough' : 'not enough'} evidence to say that the median of ${varName} ${relTxt} ${fmt(m0)}${unit}.`);
    if (!reject) return L(`${head} ${core} Bu sonuç medyanın tam olarak ${fmt(m0)}${unit} olduğunu kanıtlamaz.`, `${head} ${core} This result does not prove that the median is exactly ${fmt(m0)}${unit}.`);
    return `${head} ${core}` + (alternative === 'two.sided'
      ? L(` Örnekte ${posDominant ? 'pozitif' : 'negatif'} farklar ağır bastığından medyan ${fmt(m0)}${unit} değerinin ${posDominant ? 'üzerinde' : 'altında'} görünmektedir.`, ` Since ${posDominant ? 'positive' : 'negative'} differences dominate the sample, the median appears to be ${posDominant ? 'above' : 'below'} ${fmt(m0)}${unit}.`) : '');
  }
  const relTxt = {
    'two.sided': L(`${xName} ile ${yName} arasında anlamlı bir fark olduğunu`, `there is a significant difference between ${xName} and ${yName}`),
    less: L(`${xName} değerlerinin ${yName} değerlerinden küçük olduğunu`, `${xName} values are smaller than ${yName} values`),
    greater: L(`${xName} değerlerinin ${yName} değerlerinden büyük olduğunu`, `${xName} values are greater than ${yName} values`),
  }[alternative];
  const core = L(`${cap(relTxt)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `There is ${reject ? 'enough' : 'not enough'} evidence to say that ${relTxt}.`);
  return `${head} ${core}` + (reject && alternative === 'two.sided'
    ? L(` Farkların çoğu ${posDominant ? 'pozitif' : 'negatif'} olduğundan ${posDominant ? xName : yName} ölçümleri daha yüksek eğilimdedir.`, ` Since most differences are ${posDominant ? 'positive' : 'negative'}, ${posDominant ? xName : yName} measurements tend to be higher.`) : '');
}

/** Farklar tablosunun ilk sütunları */
export function baseColumns(input: LocationInput) {
  const { xName, yName } = names(input);
  const m0 = input.m0 ?? 0;
  return input.mode === 'paired'
    ? { headers: ['i', xName, yName, `d = ${xName} − ${yName}`], row: (i: number) => [i + 1, fmt(input.x[i]), fmt(input.y![i])] }
    : { headers: ['i', 'X', `d = X − ${fmt(m0)}`], row: (i: number) => [i + 1, fmt(input.x[i])] };
}

export function rVec(v: number[]) {
  return `c(${v.map((n) => String(n)).join(', ')})`;
}

/** R'da fark vektörünü kuran satırlar */
export function rDiffLines(input: LocationInput): string[] {
  const lines = [`x <- ${rVec(input.x)}`];
  if (input.mode === 'paired') {
    lines.push(`y <- ${rVec(input.y ?? [])}`, 'd <- x - y');
  } else {
    lines.push(`d <- x - ${input.m0 ?? 0}`);
  }
  return lines;
}

export function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
