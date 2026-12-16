// Ders kitabı biçiminde kritik değer tabloları. Hepsi tarayıcıda, uygulamanın kendi
// hesaplarıyla üretilir; kesikli testlerde kural: P(T ≤ c) ≤ α koşulunu sağlayan EN BÜYÜK c.
import { pnorm, qnorm } from '../core/distributions/normal';
import { qt, qchisqUpper, qf } from '../core/distributions/continuous';
import { pbinom } from '../core/distributions/binomial';
import { signrankCritical } from '../core/distributions/wilcoxonExact';
import { wilcoxCritical } from '../core/distributions/mannWhitneyExact';
import { spearmanDist } from '../core/distributions/spearmanExact';
import { dkendallAll } from '../core/distributions/kendallExact';
import { pkolmogorov1x, pkolmogorov2x, criticalD } from '../core/distributions/kolmogorov';
import { qtukey } from '../core/distributions/tukey';
import { runsProb } from '../tests/runs/compute';
import { fmtFixed } from '../core/utils/format';

export interface Table {
  title: string;
  note: string;
  corner: string;
  cols: string[];
  rows: { head: string; cells: string[] }[];
}

export interface TableDef {
  id: string;
  name: string;
  group: 'Sürekli dağılımlar' | 'Parametrik olmayan testler';
  /** Seçenek (ör. α ya da n). Yoksa tek tablo. */
  option?: { label: string; values: { value: string; label: string }[]; default: string };
  build: (opt: string) => Table;
}

const f = (x: number, d: number) => fmtFixed(x, d);
const dash = '—';
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const DF_LIST = [...range(1, 30), 40, 50, 60, 80, 100, 120];

const ALPHA_OPT = (vals: number[], def: number) => ({
  label: 'α',
  values: vals.map((v) => ({ value: String(v), label: f(v, v < 0.01 ? 3 : 2).replace(/,?0+$/, (m) => (m.startsWith(',') ? '' : m)) })),
  default: String(def),
});

export const TABLES: TableDef[] = [
  {
    id: 'z', name: 'Standart normal Φ(z)', group: 'Sürekli dağılımlar',
    build: () => ({
      title: 'Standart normal dağılım: Φ(z) = P(Z ≤ z)',
      note: 'Satır z\'nin tam kısmı ve ilk ondalığı, sütun ikinci ondalığı verir. Negatif z için Φ(−z) = 1 − Φ(z).',
      corner: 'z',
      cols: range(0, 9).map((j) => f(j / 100, 2)),
      rows: range(0, 34).map((i) => ({ head: f(i / 10, 1), cells: range(0, 9).map((j) => f(pnorm(i / 10 + j / 100), 4)) })),
    }),
  },
  {
    id: 'z-crit', name: 'z kritik değerleri', group: 'Sürekli dağılımlar',
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005, 0.001];
      return {
        title: 'Standart normal kritik değerleri z(α) (sağ kuyruk alanı α)',
        note: 'Çift yönlü testte α/2 sütunu kullanılır: ör. α = 0,05 için z = 1,96.',
        corner: 'α',
        cols: al.map((a) => f(a, 3)),
        rows: [{ head: 'z(α)', cells: al.map((a) => f(qnorm(1 - a), 3)) }],
      };
    },
  },
  {
    id: 't', name: 't kritik değerleri', group: 'Sürekli dağılımlar',
    build: () => {
      const al = [0.25, 0.1, 0.05, 0.025, 0.01, 0.005, 0.001];
      return {
        title: 't dağılımı kritik değerleri t(α; sd) (sağ kuyruk alanı α)',
        note: 'Çift yönlü testte α/2 sütunu kullanılır. Son satır (∞) standart normale eşittir.',
        corner: 'sd \\ α',
        cols: al.map((a) => f(a, 3)),
        rows: [...DF_LIST.map((df) => ({ head: String(df), cells: al.map((a) => f(qt(1 - a, df), 3)) })), { head: '∞', cells: al.map((a) => f(qnorm(1 - a), 3)) }],
      };
    },
  },
  {
    id: 'chisq', name: 'χ² kritik değerleri', group: 'Sürekli dağılımlar',
    build: () => {
      const al = [0.995, 0.99, 0.975, 0.95, 0.9, 0.1, 0.05, 0.025, 0.01, 0.005];
      return {
        title: 'Ki-kare dağılımı kritik değerleri χ²(α; sd) (sağ kuyruk alanı α)',
        note: 'Sağ kuyruk testinde (ki-kare uyum, bağımsızlık) küçük α sütunları kullanılır; sol kuyruk için 1 − α sütunu.',
        corner: 'sd \\ α',
        cols: al.map((a) => f(a, 3)),
        rows: DF_LIST.map((df) => ({ head: String(df), cells: al.map((a) => f(qchisqUpper(a, df), 3)) })),
      };
    },
  },
  {
    id: 'f', name: 'F kritik değerleri', group: 'Sürekli dağılımlar',
    option: ALPHA_OPT([0.1, 0.05, 0.025, 0.01], 0.05),
    build: (o) => {
      const a = +o, d1s = [...range(1, 10), 12, 15, 20, 24, 30, 60, 120];
      return {
        title: `F dağılımı kritik değerleri F(α; sd₁, sd₂) (α = ${f(a, 3)})`,
        note: 'Sütun pay (sd₁), satır payda (sd₂) serbestlik derecesidir. Sol kuyruk: F(1−α; sd₁, sd₂) = 1 / F(α; sd₂, sd₁).',
        corner: 'sd₂ \\ sd₁',
        cols: d1s.map(String),
        rows: DF_LIST.map((d2) => ({ head: String(d2), cells: d1s.map((d1) => f(qf(1 - a, d1, d2), 2)) })),
      };
    },
  },
  {
    id: 'tukey', name: 'Studentized range q (Tukey)', group: 'Sürekli dağılımlar',
    option: ALPHA_OPT([0.05, 0.01], 0.05),
    build: (o) => {
      const a = +o, ks = range(2, 10), dfs = [...range(5, 20), 24, 30, 40, 60, 120];
      return {
        title: `Studentized range dağılımı kritik değerleri q(α; k, sd) (α = ${f(a, 2)})`,
        note: 'Tukey HSD: k grup sayısı, sd hata serbestlik derecesi. HSD = q · √(KO_H / n).',
        corner: 'sd \\ k',
        cols: ks.map(String),
        rows: [...dfs.map((df) => ({ head: String(df), cells: ks.map((k) => f(qtukey(1 - a, k, df), 2)) })), { head: '∞', cells: ks.map((k) => f(qtukey(1 - a, k, Infinity), 2)) }],
      };
    },
  },
  {
    id: 'binom', name: 'Binom birikimli P(X ≤ x)', group: 'Parametrik olmayan testler',
    option: { label: 'n', values: range(1, 25).map((n) => ({ value: String(n), label: String(n) })), default: '10' },
    build: (o) => {
      const n = +o, ps = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95];
      return {
        title: `Binom dağılımı birikimli olasılıklar P(X ≤ x), n = ${n}`,
        note: 'İşaret testi ve binom testi için kullanılır. İşaret testinde p = 0,5 sütunu.',
        corner: 'x \\ p',
        cols: ps.map((p) => f(p, 2)),
        rows: range(0, n).map((x) => ({ head: String(x), cells: ps.map((p) => f(pbinom(x, n, p), 4)) })),
      };
    },
  },
  {
    id: 'wilcoxon', name: 'Wilcoxon işaret sıralaması T', group: 'Parametrik olmayan testler',
    build: () => {
      const one = [0.05, 0.025, 0.01, 0.005];
      return {
        title: 'Wilcoxon işaret sıralaması testi alt kritik değerleri T(α)',
        note: 'T = min(T⁺, T⁻) (çift yönlü) ya da ilgili toplam (tek yönlü). Kural: P(T ≤ c) ≤ α olan en büyük c; T ≤ c ise H₀ reddedilir. "—": bu n ile o α düzeyinde ret mümkün değil.',
        corner: 'n \\ α',
        cols: one.map((a) => `tek ${f(a, 3)} · çift ${f(2 * a, 2)}`),
        rows: range(5, 50).map((n) => ({ head: String(n), cells: one.map((a) => { const c = signrankCritical(n, a); return c === null ? dash : String(c); }) })),
      };
    },
  },
  {
    id: 'mann-whitney', name: 'Mann-Whitney U', group: 'Parametrik olmayan testler',
    option: { label: 'α (çift yönlü)', values: [{ value: '0.05', label: '0,10 çift · 0,05 tek' }, { value: '0.025', label: '0,05 çift · 0,025 tek' }, { value: '0.01', label: '0,02 çift · 0,01 tek' }, { value: '0.005', label: '0,01 çift · 0,005 tek' }], default: '0.025' },
    build: (o) => {
      const q = +o, ns = range(2, 20);
      return {
        title: `Mann-Whitney U testi alt kritik değerleri (tek yönlü α = ${f(q, 3)}, çift yönlü α = ${f(2 * q, 2)})`,
        note: 'U = min(U₁, U₂) (çift yönlü). Kural: P(U ≤ c) ≤ α olan en büyük c; U ≤ c ise H₀ reddedilir. Tablo simetriktir (n₁ ↔ n₂).',
        corner: 'n₁ \\ n₂',
        cols: ns.map(String),
        rows: ns.map((m) => ({ head: String(m), cells: ns.map((n) => { const c = wilcoxCritical(m, n, q); return c === null ? dash : String(c); }) })),
      };
    },
  },
  {
    id: 'spearman', name: 'Spearman r_s', group: 'Parametrik olmayan testler',
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005];
      const rows = range(4, 30).map((n) => ({
        head: String(n) + (n > 9 ? '*' : ''),
        cells: al.map((a) => {
          if (n <= 9) {
            const d = [...spearmanDist(n).entries()].sort((x, y) => x[0] - y[0]);
            const tot = d.reduce((s, e) => s + e[1], 0);
            let cum = 0, best: number | null = null;
            for (const [S, c] of d) { cum += c / tot; if (cum <= a + 1e-12) best = S; else break; }
            return best === null ? dash : f(1 - (6 * best) / (n * (n * n - 1)), 3);
          }
          const t = qt(1 - a, n - 2);
          return f(t / Math.sqrt(n - 2 + t * t), 3);
        }),
      }));
      return {
        title: 'Spearman sıra korelasyonu sağ kuyruk kritik değerleri r_s',
        note: 'r_s ≥ değer ise H₀ (ilişki yok) reddedilir; çift yönlü testte α/2 sütunu ve |r_s| kullanılır. n ≤ 9 kesin dağılım; * işaretli satırlar t yaklaşımıdır (R ile aynı).',
        corner: 'n \\ α (tek)',
        cols: al.map((a) => f(a, 3)),
        rows,
      };
    },
  },
  {
    id: 'kendall', name: 'Kendall τ', group: 'Parametrik olmayan testler',
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005];
      return {
        title: 'Kendall τ sağ kuyruk kritik değerleri (kesin dağılım)',
        note: 'τ ≥ değer ise H₀ reddedilir; çift yönlü testte α/2 sütunu ve |τ| kullanılır. Eşit değer olmadığı varsayılır.',
        corner: 'n \\ α (tek)',
        cols: al.map((a) => f(a, 3)),
        rows: range(4, 40).map((n) => {
          const d = dkendallAll(n), M = (n * (n - 1)) / 2;
          return {
            head: String(n),
            cells: al.map((a) => {
              let cum = 0, best: number | null = null;
              for (let T = M; T >= 0; T--) { cum += d[T]; if (cum <= a + 1e-12) best = T; else break; }
              return best === null ? dash : f((2 * best - M) / M, 3);
            }),
          };
        }),
      };
    },
  },
  {
    id: 'ks-one', name: 'Kolmogorov-Smirnov D (tek örneklem)', group: 'Parametrik olmayan testler',
    build: () => {
      const al = [0.2, 0.1, 0.05, 0.02, 0.01];
      return {
        title: 'Tek örneklem Kolmogorov-Smirnov çift yönlü kritik değerleri D_α',
        note: 'D ≥ değer ise H₀ (veri bu dağılımdan gelir) reddedilir. Kesin dağılım (Marsaglia-Tsang-Wang); n > 40 için yaklaşık 1,36/√n (α = 0,05).',
        corner: 'n \\ α',
        cols: al.map((a) => f(a, 2)),
        rows: range(1, 40).map((n) => ({ head: String(n), cells: al.map((a) => f(criticalD((d) => 1 - pkolmogorov2x(d, n), a), 3)) })),
      };
    },
  },
  {
    id: 'ks-one-sided', name: 'Kolmogorov-Smirnov D⁺ (tek yönlü)', group: 'Parametrik olmayan testler',
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005];
      return {
        title: 'Tek örneklem Kolmogorov-Smirnov tek yönlü kritik değerleri D⁺_α',
        note: 'D⁺ (ya da D⁻) ≥ değer ise H₀ reddedilir (Birnbaum-Tingey kesin dağılımı).',
        corner: 'n \\ α',
        cols: al.map((a) => f(a, 3)),
        rows: range(1, 40).map((n) => ({ head: String(n), cells: al.map((a) => f(criticalD((d) => 1 - pkolmogorov1x(d, n), a), 3)) })),
      };
    },
  },
  {
    id: 'runs', name: 'Diziler (runs) testi r', group: 'Parametrik olmayan testler',
    option: { label: 'Sınır', values: [{ value: 'low', label: 'Alt kritik değer' }, { value: 'high', label: 'Üst kritik değer' }], default: 'low' },
    build: (o) => {
      const ns = range(2, 20), q = 0.025;
      const crit = (n1: number, n2: number) => {
        const rmax = 2 * Math.min(n1, n2) + (n1 === n2 ? 0 : 1);
        if (o === 'low') {
          let cum = 0, best: number | null = null;
          for (let r = 2; r <= rmax; r++) { cum += runsProb(r, n1, n2); if (cum <= q + 1e-12) best = r; else break; }
          return best === null ? dash : String(best);
        }
        let cum = 0, best: number | null = null;
        for (let r = rmax; r >= 2; r--) { cum += runsProb(r, n1, n2); if (cum <= q + 1e-12) best = r; else break; }
        return best === null ? dash : String(best);
      };
      return {
        title: `Diziler testi ${o === 'low' ? 'alt' : 'üst'} kritik değerleri (çift yönlü α = 0,05; her kuyruk 0,025)`,
        note: o === 'low' ? 'r ≤ değer ise H₀ (rastgelelik) reddedilir: çok az dizi (kümelenme).' : 'r ≥ değer ise H₀ (rastgelelik) reddedilir: çok fazla dizi (ardışık değişim).',
        corner: 'n₁ \\ n₂',
        cols: ns.map(String),
        rows: ns.map((n1) => ({ head: String(n1), cells: ns.map((n2) => crit(n1, n2)) })),
      };
    },
  },
];
