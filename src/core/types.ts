// H₀ Lab: tüm testlerin paylaştığı tipler.
// Hesap motoru (core/ ve tests/*/compute.ts) Svelte'ten bağımsızdır.

export type Alternative = 'two.sided' | 'less' | 'greater';

export type Design =
  | 'one'            // tek örneklem
  | 'paired'         // bağımlı iki örneklem
  | 'independent2'   // bağımsız iki örneklem
  | 'k-independent'  // k bağımsız örneklem
  | 'k-related'      // k bağımlı örneklem
  | 'association';   // ilişki / korelasyon

export type Scale = 'nominal' | 'ordinal' | 'interval' | 'ratio';

/** Giriş bileşenini seçer: aynı tipteki testler aynı formu paylaşır. */
export type InputType = 'oneOrPaired' | 'twoSamples' | 'kSamples' | 'contingency' | 'bivariate' | 'proportion' | 'gof' | 'blocks' | 'sequence' | 'distribution' | 'twoProportions' | 'twoWay';

export interface Hypothesis {
  verbal: string;   // sözel kalıp
  symbolic: string; // TeX
}

export interface TestMeta {
  id: string;
  name: string;
  shortName: string;
  purpose: string;
  designs: Design[];
  scales: Scale[];
  parametricAlternative?: string;
  nonparametricAlternative?: string;  // parametrik testlerde
  parametric?: boolean;
  assumptions: string[];
  sampleSize: { rule: string; small: string; large: string };
  formulas: { label: string; tex: string; note?: string }[];
  hypotheses: Partial<Record<Alternative, Hypothesis>>;
  pitfalls: string[];
  rNotes: string[];   // "R'da bu değer şöyle görünür" notları
  inputType: InputType;
  /** Hesaplayıcıda gösterilecek seçenekler (varsayılan: hepsi) */
  controls?: {
    alternative?: boolean;
    methods?: { value: string; label: string }[];
    correct?: string | false;   // süreklilik düzeltmesi kutusunun etiketi; false ise gizli
    fixedTable?: [number, number]; // kontenjans tablosu boyutu sabitse (ör. Fisher 2×2)
    design?: boolean;           // bağımsızlık / homojenlik seçimi
    altLabels?: Record<Alternative, string>; // H₁ seçeneklerinin teste özel adları
    param?: 'mean' | 'median';  // tek örneklem formunda μ₀ mı M₀ mı
    sigma?: boolean;            // z yönteminde bilinen σ alanı
    noRef?: boolean;            // tek örneklem formunda M₀/μ₀ alanını gizle
  };
}

export interface TableData {
  headers: string[];
  rows: (string | number)[][];
  footer?: (string | number)[];
  /** Satır vurgulama: satır indeksi → css sınıfı */
  rowClass?: (string | undefined)[];
}

export interface Step {
  title: string;
  text?: string;
  tex?: string;
  table?: TableData;
  scatter?: ScatterSpec;
  lines?: LinesSpec;
}

/** Çizgi grafiği (ör. etkileşim grafiği) */
export interface LinesSpec {
  xLabels: string[];
  xTitle: string;
  series: { label: string; ys: number[] }[];
}

/** Saçılım grafiği (regresyon / korelasyon) */
export interface ScatterSpec {
  x: number[];
  y: number[];
  line?: { b0: number; b1: number; label: string };
  xLabel: string;
  yLabel: string;
}

export type ChartSpec =
  | {
      kind: 'discrete';
      xs: number[];           // dağılımın aldığı değerler (artan)
      ps: number[];
      reject: boolean[];
      observed: number;
      xLabel: string;
      rejectLabel?: string;   // varsayılan "Ret bölgesi"
      digits?: number;        // eksen etiketlerinde ondalık
    }
  | {
      kind: 'continuous';
      dist: 'normal' | 't' | 'chisq' | 'f';
      df?: number;
      df2?: number;
      criticalLow?: number;   // F gibi simetrik olmayan dağılımlarda çift yönlü alt kritik değer
      observed: number;
      critical: number;       // pozitif kritik değer (normal/t) ya da üst kritik (ki-kare)
      alternative: Alternative | 'upper';
      xLabel: string;
    }
  | {
      kind: 'ecdf';
      samples: { label: string; xs: number[] }[];   // sıralı örneklemler (basamak fonksiyonu)
      curve?: { label: string; xs: number[]; ys: number[] };  // teorik F₀
      dAt: { x: number; y1: number; y2: number };     // en büyük farkın yeri
      xLabel: string;
    };

/** Hesaplayıcı çıktısı: 6 aşamalı çözüm formatı */
export interface Solution {
  hypotheses: { verbal: string; h0: string; h1: string };            // 1
  testChoice: { name: string; reason: string };                       // 2
  alphaAndN: { alpha: number; n: number; text: string };              // 3
  samplingDist: { text: string; tex?: string; exact: boolean };       // 4
  rejection: { text: string; tex?: string; critical: string };        // 5
  steps: Step[];                                                      // 6
  statistic: { name: string; value: number; tex: string };
  pValue: number;
  decision: 'reject' | 'fail';
  interpretation: string;
  effectSize?: { name: string; value: number; text: string };
  chart?: ChartSpec;
  warnings: string[];
  rCode: string;
}

/** Her test modülünün uyması gereken sözleşme */
export interface TestModule<I = any> {
  meta: TestMeta;
  compute: (input: I) => Solution;
  example?: { label: string; input: I; story: string }[];
}

export class InputError extends Error {}
