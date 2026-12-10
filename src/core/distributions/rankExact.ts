/**
 * Küçük örneklemler için kesin permütasyon dağılımları (ders kitabı tabloları bu dağılımlardan üretilir).
 * - Kruskal-Wallis: N sıranın gruplara tüm atamaları (N! / Π nⱼ!) eşit olasılıklı.
 * - Friedman: her blokta k sıranın tüm k! düzeni eşit olasılıklı (bloklar bağımsız).
 * Eşit değerlerde ortalama sıralar kullanılır (koşullu kesin dağılım).
 */

const KEY = (x: number) => Math.round(x * 1e7) / 1e7;

/** Dağılım: istatistik değeri → olasılık (artan sırada) */
export type Dist = { values: number[]; probs: number[] };

function toDist(map: Map<number, number>, total: number): Dist {
  const values = [...map.keys()].sort((a, b) => a - b);
  return { values, probs: values.map((v) => map.get(v)! / total) };
}

export function upperTail(d: Dist, x: number): number {
  let s = 0;
  d.values.forEach((v, i) => { if (v >= x - 1e-7) s += d.probs[i]; });
  return Math.min(1, s);
}

/** P(T ≥ c) ≤ α olan en küçük c (yoksa null) */
export function upperCritical(d: Dist, alpha: number): number | null {
  let s = 0, crit: number | null = null;
  for (let i = d.values.length - 1; i >= 0; i--) {
    s += d.probs[i];
    if (s <= alpha + 1e-12) crit = d.values[i]; else break;
  }
  return crit;
}

function multinomialCount(ns: number[]): number {
  let c = 1, used = 0;
  for (const n of ns) {
    for (let i = 1; i <= n; i++) c = (c * (used + i)) / i;
    used += n;
  }
  return Math.round(c);
}

export const KW_EXACT_LIMIT = 2_000_000;

/**
 * Kruskal-Wallis H'nin kesin dağılımı. ranks: tüm gözlemlerin (ortalama) sıraları, ns: grup büyüklükleri.
 * corr: eşit değer düzeltme katsayısı C (H' = H / C). Çok büyükse null.
 */
export function kruskalExact(ranks: number[], ns: number[], corr = 1): Dist | null {
  const N = ranks.length;
  const total = multinomialCount(ns);
  if (total > KW_EXACT_LIMIT) return null;
  const k = ns.length;
  const map = new Map<number, number>();
  const used = new Uint8Array(N);
  const sums = new Float64Array(k);
  const factor = 12 / (N * (N + 1));
  // grup g için, start'tan itibaren artan indislerle 'left' eleman seç
  const rec = (g: number, start: number, left: number) => {
    if (g === k - 1) {
      // son grup kalan elemanlar
      let s = 0;
      for (let i = 0; i < N; i++) if (!used[i]) s += ranks[i];
      sums[g] = s;
      let t = 0;
      for (let j = 0; j < k; j++) t += (sums[j] * sums[j]) / ns[j];
      const H = KEY((factor * t - 3 * (N + 1)) / corr);
      map.set(H, (map.get(H) ?? 0) + 1);
      return;
    }
    if (left === 0) { rec(g + 1, 0, ns[g + 1]); return; }
    for (let i = start; i < N; i++) {
      if (used[i]) continue;
      used[i] = 1; sums[g] += ranks[i];
      rec(g, i + 1, left - 1);
      used[i] = 0; sums[g] -= ranks[i];
    }
  };
  sums.fill(0);
  rec(0, 0, ns[0]);
  return toDist(map, total);
}

/**
 * Friedman istatistiğinin kesin dağılımı. blockRanks: her bloğun (ortalama) sıraları.
 * stat(R) sütun sıra toplamlarından istatistiği hesaplar. Durum sayısı çok büyürse null.
 */
export function friedmanExact(blockRanks: number[][], stat: (R: number[]) => number, maxStates = 300_000): Dist | null {
  const k = blockRanks[0].length;
  let states = new Map<string, { R: number[]; p: number }>();
  states.set(Array(k).fill(0).join(','), { R: Array(k).fill(0), p: 1 });
  for (const ranks of blockRanks) {
    const perms = permutations(ranks);
    const w = 1 / perms.length;
    const next = new Map<string, { R: number[]; p: number }>();
    for (const { R, p } of states.values()) {
      for (const perm of perms) {
        const nr = R.map((v, j) => v + perm[j]);
        const key = nr.map((v) => v * 2).join(',');
        const cur = next.get(key);
        if (cur) cur.p += p * w; else next.set(key, { R: nr, p: p * w });
      }
      if (next.size > maxStates) return null;
    }
    states = next;
  }
  const map = new Map<number, number>();
  for (const { R, p } of states.values()) {
    const v = KEY(stat(R));
    map.set(v, (map.get(v) ?? 0) + p);
  }
  return toDist(map, 1);
}

function permutations(a: number[]): number[][] {
  if (a.length <= 1) return [a.slice()];
  const out: number[][] = [];
  a.forEach((v, i) => {
    for (const p of permutations([...a.slice(0, i), ...a.slice(i + 1)])) out.push([v, ...p]);
  });
  return out;
}

/** Çok sayıda farklı değeri grafikte göstermek için gruplama */
export function binDist(d: Dist, bins = 120): Dist {
  if (d.values.length <= 300) return d;
  const lo = d.values[0], hi = d.values[d.values.length - 1];
  const w = (hi - lo) / bins || 1;
  const probs = new Array(bins).fill(0);
  d.values.forEach((v, i) => { probs[Math.min(bins - 1, Math.floor((v - lo) / w))] += d.probs[i]; });
  return { values: probs.map((_, i) => lo + i * w), probs };
}
