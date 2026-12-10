// Alıştırma modu: her test için rastgele, elle çözülebilecek büyüklükte soru üretir.
import type { Alternative } from '../core/types';
import { fmt } from '../core/utils/format';

export interface DataBlock { label: string; values: (number | string)[] }
export interface Exercise {
  testId: string;
  story: string;
  data: DataBlock[];
  table?: { rows: string[]; cols: string[]; cells: number[][] };
  input: any;
  hint?: string;
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const normal = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const sample = (n: number, m: number, s: number, d = 0) => Array.from({ length: n }, () => round(m + s * normal(), d));
const uniqueSample = (n: number, m: number, s: number, d = 0) => {
  for (let k = 0; k < 50; k++) { const x = sample(n, m, s, d); if (new Set(x).size === n) return x; }
  return sample(n, m, s, d);
};
const altText: Record<Alternative, string> = { 'two.sided': 'farklı', greater: 'daha büyük', less: 'daha küçük' };
const ALPHAS = [0.05, 0.05, 0.05, 0.01, 0.1];

export const generators: Record<string, { title: string; make: () => Exercise }> = {
  sign: {
    title: 'İşaret testi (eşleştirilmiş)',
    make() {
      const n = rnd(8, 12), shift = pick([0, 1, 2]);
      const x = Array.from({ length: n }, () => rnd(3, 9));
      const y = x.map((v) => Math.min(10, Math.max(1, v - shift + rnd(-2, 2))));
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'sign', data: [{ label: 'Yeni ambalaj', values: x }, { label: 'Eski ambalaj', values: y }],
        story: `${n} tüketici iki ambalajı 1–10 arasında puanladı. Yeni ambalajın puanı eskisinden ${altText[alt]} mı? İşaret testiyle α = ${fmt(alpha)} düzeyinde sınayın (sıfır farklar atılır).`,
        input: { mode: 'paired', x, y, alternative: alt, alpha, method: 'auto', correct: true, labels: { x: 'Yeni ambalaj', y: 'Eski ambalaj' } },
      };
    },
  },
  'wilcoxon-signed-rank': {
    title: 'Wilcoxon işaret sıralaması (tek örneklem)',
    make() {
      const n = rnd(8, 12), m0 = pick([20, 25, 30]);
      const x = uniqueSample(n, m0 + pick([0, 2, 4]), 4, 1).filter((v) => v !== m0);
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'wilcoxon-signed-rank', data: [{ label: 'Süre (dk)', values: x }],
        story: `Bir kargo firması teslimat hazırlık süresinin medyanının ${m0} dk olduğunu söylüyor. ${x.length} gözlemde medyan ${m0} dk'dan ${altText[alt]} mı? α = ${fmt(alpha)}.`,
        input: { mode: 'one', x, m0, alternative: alt, alpha, method: 'auto', correct: true, labels: { variable: 'hazırlık süresi', unit: 'dk' } },
      };
    },
  },
  'mann-whitney': {
    title: 'Mann-Whitney U',
    make() {
      const n1 = rnd(5, 8), n2 = rnd(5, 8), d = pick([0, 5, 10]);
      const all = uniqueSample(n1 + n2, 60, 10);
      const x = all.slice(0, n1).map((v) => v + d), y = all.slice(n1);
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'mann-whitney', data: [{ label: 'Yöntem A', values: x }, { label: 'Yöntem B', values: y }],
        story: `İki öğretim yöntemiyle eğitilen öğrencilerin sınav puanları. A yönteminin puanları B'ninkinden ${altText[alt]} mı? Mann-Whitney U testiyle α = ${fmt(alpha)}.`,
        input: { x, y, alternative: alt, alpha, method: 'auto', correct: true, labels: { x: 'Yöntem A', y: 'Yöntem B', variable: 'sınav puanı' } },
      };
    },
  },
  'kruskal-wallis': {
    title: 'Kruskal-Wallis H',
    make() {
      const ns = [rnd(4, 6), rnd(4, 6), rnd(4, 6)], shifts = pick([[0, 0, 0], [0, 4, 8], [0, 0, 6]]);
      const all = uniqueSample(ns[0] + ns[1] + ns[2], 30, 5);
      let k = 0;
      const groups = ns.map((n, j) => ({ name: ['Fidan A', 'Fidan B', 'Fidan C'][j], values: all.slice(k, (k += n)).map((v) => v + shifts[j]) }));
      const alpha = pick(ALPHAS);
      return {
        testId: 'kruskal-wallis', data: groups.map((g) => ({ label: g.name, values: g.values })),
        story: `Üç fidan türünün bir aydaki boy uzamaları (cm). Türlerin medyan uzamaları farklı mı? Kruskal-Wallis testiyle (ki-kare yaklaşımı) α = ${fmt(alpha)}.`,
        input: { groups, alpha, method: 'chisq', correct: true, labels: { variable: 'boy uzaması' } },
      };
    },
  },
  spearman: {
    title: 'Spearman sıra korelasyonu',
    make() {
      const n = rnd(7, 10), rho = pick([0, 0.5, 0.8]);
      let base: number[] = [], y: number[] = [];
      for (let k = 0; k < 20; k++) {
        base = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
        const noise = base.map((v) => rho * v + (1 - rho) * Math.random() * n);
        y = noise.map((v) => noise.filter((w) => w < v).length + 1);
        if (y.some((v, i) => v !== base[i]) && y.some((v, i) => v !== n + 1 - base[i])) break;
      }
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'spearman', data: [{ label: '1. jüri', values: base }, { label: '2. jüri', values: y }],
        story: `İki jüri üyesi ${n} yarışmacıyı sıraladı. Sıralamalar arasında ${alt === 'greater' ? 'pozitif' : 'anlamlı'} bir ilişki var mı? α = ${fmt(alpha)}.`,
        input: { x: base, y, alternative: alt, alpha, method: 'auto', labels: { x: '1. jüri', y: '2. jüri' } },
      };
    },
  },
  'chi-square-independence': {
    title: 'Ki-kare bağımsızlık',
    make() {
      const cols = pick([['Evet', 'Hayır'], ['Az', 'Orta', 'Çok']]);
      const dep = Math.random() < 0.6;
      const table = [0, 1].map((r) => cols.map((_, c) => rnd(8, 20) + (dep && r === c ? rnd(8, 15) : 0)));
      const rows = ['Kadın', 'Erkek'], alpha = pick(ALPHAS);
      return {
        testId: 'chi-square-independence', data: [], table: { rows, cols, cells: table },
        story: `Bir ankette cinsiyet ile "${cols.length === 2 ? 'spor yapıyor musunuz?' : 'sosyal medya kullanım düzeyi'}" sorusunun yanıtı çapraz tabloya döküldü. İki değişken bağımsız mı? α = ${fmt(alpha)}${cols.length === 2 ? ' (2×2 tabloda Yates düzeltmesi uygulanır)' : ''}.`,
        input: { table, rowNames: rows, colNames: cols, alpha, correct: true, design: 'independence', labels: { rowVar: 'Cinsiyet', colVar: 'Yanıt' } },
      };
    },
  },
  'chi-square-gof': {
    title: 'Ki-kare uyum iyiliği',
    make() {
      const k = rnd(4, 6), n = pick([60, 90, 120]);
      const fair = Math.random() < 0.5;
      const probs = Array.from({ length: k }, (_, i) => (fair ? 1 : 1 + (i === 0 ? 0.8 : 0)));
      const s = probs.reduce((a, b) => a + b, 0);
      const counts = Array(k).fill(0);
      for (let i = 0; i < n; i++) { let u = Math.random() * s, j = 0; while ((u -= probs[j]) > 0) j++; counts[Math.min(j, k - 1)]++; }
      const cats = ['Pzt', 'Salı', 'Çrş', 'Prş', 'Cuma', 'Cmt'].slice(0, k), alpha = pick(ALPHAS);
      return {
        testId: 'chi-square-gof', data: [{ label: 'Gün', values: cats }, { label: 'Arıza sayısı', values: counts }],
        story: `Bir fabrikada ${n} arızanın iş günlerine dağılımı. Arızalar günlere eşit olasılıkla mı dağılıyor? α = ${fmt(alpha)}.`,
        input: { categories: cats.map((name, i) => ({ name, observed: counts[i] })), alpha, labels: { variable: 'arıza günü' } },
        hint: 'Beklenen frekanslar eşittir: n / k.',
      };
    },
  },
  binomial: {
    title: 'Binom testi',
    make() {
      const n = rnd(10, 20), p0 = pick([0.2, 0.3, 0.5]);
      const pTrue = p0 + pick([0, 0.15, 0.3]);
      const x = Array.from({ length: n }, () => Math.random() < pTrue).filter(Boolean).length;
      const alpha = pick(ALPHAS);
      return {
        testId: 'binomial', data: [],
        story: `Bir ürünün kusurlu oranının %${Math.round(p0 * 100)} olduğu iddia ediliyor. Rastgele seçilen ${n} üründen ${x} tanesi kusurlu çıktı. Gerçek kusurlu oranı iddia edilenden büyük mü? Binom tablosuyla (kesin) α = ${fmt(alpha)}.`,
        input: { x, n, p0, alternative: 'greater', alpha, method: 'exact', correct: true, labels: { success: 'kusurlu' } },
        hint: 'Test istatistiği başarı sayısı X\'tir; karar için P(X ≥ x) hesaplanır.',
      };
    },
  },
  'two-proportions': {
    title: 'İki oran z testi',
    make() {
      const n1 = pick([80, 100, 120, 150]), n2 = pick([80, 100, 120, 150]), p = pick([0.2, 0.3, 0.4]), d = pick([0, 0.08, 0.15]);
      const x1 = Array.from({ length: n1 }, () => Math.random() < p + d).filter(Boolean).length;
      const x2 = Array.from({ length: n2 }, () => Math.random() < p).filter(Boolean).length;
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'two-proportions', data: [],
        story: `Yeni eğitim programına katılan ${n1} çalışandan ${x1}'i, katılmayan ${n2} çalışandan ${x2}'si terfi aldı. Programa katılanların terfi oranı katılmayanlarınkinden ${altText[alt]} mı? Süreklilik düzeltmesi yapmadan z testiyle α = ${fmt(alpha)}.`,
        input: { x1, n1, x2, n2, alternative: alt, alpha, correct: false, labels: { g1: 'Katılan', g2: 'Katılmayan', success: 'terfi' } },
      };
    },
  },
  't-one': {
    title: 'Tek örneklem t testi',
    make() {
      const n = rnd(8, 12), m0 = pick([50, 100, 250]);
      const x = sample(n, m0 + pick([0, 0.5, 1.5]) * 3, 3, 1);
      const alt: Alternative = pick(['two.sided', 'less', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 't-one', data: [{ label: 'Ağırlık (g)', values: x }],
        story: `Paket ağırlıklarının ortalamasının ${m0} g olması gerekiyor. ${n} paketlik örneklemde ortalama ${m0} g'dan ${altText[alt]} mı? Normal dağılım varsayılıyor; α = ${fmt(alpha)}.`,
        input: { mode: 'one', x, m0, alternative: alt, alpha, method: 't', labels: { variable: 'paket ağırlığı', unit: 'g' } },
      };
    },
  },
  't-independent': {
    title: 'Bağımsız iki örneklem t',
    make() {
      const n1 = rnd(6, 10), n2 = rnd(6, 10), d = pick([0, 2, 4]);
      const x = sample(n1, 40 + d, 3, 1), y = sample(n2, 40, 3, 1);
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 't-independent', data: [{ label: 'Şube A', values: x }, { label: 'Şube B', values: y }],
        story: `İki şubenin günlük satışları (bin TL). A şubesinin ortalaması B'ninkinden ${altText[alt]} mı? Normallik ve eşit varyans varsayılıyor (birleşik varyanslı t); α = ${fmt(alpha)}.`,
        input: { x, y, alternative: alt, alpha, method: 'student', labels: { x: 'Şube A', y: 'Şube B', variable: 'günlük satış' } },
      };
    },
  },
  anova: {
    title: 'Tek yönlü ANOVA',
    make() {
      const n = rnd(4, 6), shifts = pick([[0, 0, 0], [0, 3, 6], [0, 0, 5]]);
      const groups = shifts.map((s, j) => ({ name: ['Diyet A', 'Diyet B', 'Diyet C'][j], values: sample(n, 10 + s, 2.5, 0) }));
      const alpha = pick(ALPHAS);
      return {
        testId: 'anova', data: groups.map((g) => ({ label: g.name, values: g.values })),
        story: `Üç diyetle beslenen deneklerin bir aydaki kilo kayıpları (kg). Ortalama kilo kayıpları farklı mı? Varsayımlar sağlanıyor; α = ${fmt(alpha)}.`,
        input: { groups, alpha, labels: { variable: 'kilo kaybı' } },
      };
    },
  },
};

export const PRACTICE_IDS = Object.keys(generators);
