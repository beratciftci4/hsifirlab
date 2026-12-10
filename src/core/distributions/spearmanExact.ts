/**
 * Spearman S = Σd² istatistiğinin H0 altındaki kesin dağılımı (n ≤ 9, tüm permütasyonlar).
 * R'daki cor.test(method = "spearman") n ≤ 9 için kesin hesap yapar.
 */
const cache = new Map<number, Map<number, number>>();

export const SPEARMAN_EXACT_MAX = 9;

export function spearmanDist(n: number): Map<number, number> {
  const hit = cache.get(n);
  if (hit) return hit;
  const counts = new Map<number, number>();
  const perm = Array.from({ length: n }, (_, i) => i);
  const used = new Array(n).fill(false);
  let total = 0;
  const rec = (pos: number, s: number) => {
    if (pos === n) { counts.set(s, (counts.get(s) ?? 0) + 1); total++; return; }
    for (let v = 0; v < n; v++) {
      if (used[v]) continue;
      used[v] = true; perm[pos] = v;
      rec(pos + 1, s + (pos - v) * (pos - v));
      used[v] = false;
    }
  };
  rec(0, 0);
  const probs = new Map<number, number>();
  [...counts.keys()].sort((a, b) => a - b).forEach((k) => probs.set(k, counts.get(k)! / total));
  cache.set(n, probs);
  return probs;
}

/** P(S ≤ s) */
export function pspearmanLower(s: number, n: number): number {
  let c = 0;
  for (const [k, p] of spearmanDist(n)) if (k <= s + 1e-9) c += p;
  return Math.min(1, c);
}
/** P(S ≥ s) */
export function pspearmanUpper(s: number, n: number): number {
  let c = 0;
  for (const [k, p] of spearmanDist(n)) if (k >= s - 1e-9) c += p;
  return Math.min(1, c);
}
