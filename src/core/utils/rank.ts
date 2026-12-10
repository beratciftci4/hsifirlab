/** Eşit değerlere ortalama sıra (midrank) atayan sıralama. R'daki rank(ties.method = "average") ile aynı. */
export function rankAverage(values: number[]): number[] {
  const idx = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(values.length);
  let k = 0;
  while (k < idx.length) {
    let j = k;
    while (j + 1 < idx.length && nearlyEqual(idx[j + 1].v, idx[k].v)) j++;
    const avg = (k + 1 + j + 1) / 2;
    for (let m = k; m <= j; m++) ranks[idx[m].i] = avg;
    k = j + 1;
  }
  return ranks;
}

/** Eşit değer gruplarının boyutları (yalnızca t > 1 olanlar). */
export function tieGroups(values: number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  const groups: number[] = [];
  let k = 0;
  while (k < sorted.length) {
    let j = k;
    while (j + 1 < sorted.length && nearlyEqual(sorted[j + 1], sorted[k])) j++;
    if (j > k) groups.push(j - k + 1);
    k = j + 1;
  }
  return groups;
}

/** Kayan nokta farklarından (ör. 0.1 + 0.2) doğan sahte eşitsizlikleri önler. */
export function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}
