export type Undertone =
  | 'cool-pink'
  | 'neutral'
  | 'warm-yellow'
  | 'golden'
  | 'olive'
  | 'peach-red';

export type OxidationLevel =
  | 'Low'
  | 'Medium (+0.5 shade deeper)'
  | 'High (+1 shade warmer)';

export type FinishType = 'Matte' | 'Natural' | 'Dewy';
export type ProductType = 'Foundation' | 'Concealer';
export type RegionType = 'Global' | 'Indian';
export type ConcealerMode = 'foundation' | 'concealer-exact' | 'concealer-brightening';

export interface Shade {
  id: string;
  slug: string;
  brand: string;
  brandSlug: string;
  productLine: string;
  shadeCode: string;
  shadeName: string;
  hex: string;
  depth: number;
  undertone: Undertone;
  oxidation: OxidationLevel;
  finish: FinishType;
  type: ProductType;
  region: RegionType;
}

export interface BrandMeta {
  brand: string;
  brandSlug: string;
  productLine: string;
  type: ProductType;
  region: RegionType;
  finish: FinishType;
  oxidation: OxidationLevel;
  shadeCount: number;
  shades: Shade[];
}

export interface MatchOption {
  shade: Shade;
  confidence: number;
  deltaE: number;
  nuanceLabel: string;
}

export interface MacTip {
  code: string;
  title: string;
  message: string;
}

export interface MatchResult {
  sourceShade: Shade;
  targetBrandSlug: string;
  concealerMode: ConcealerMode;
  lockFallbackUsed: boolean;
  bestMatch: MatchOption;
  slightlyLighter: MatchOption;
  slightlyDeeper: MatchOption;
  recommendedConcealer: {
    shade: Shade;
    confidence: number;
    nuanceLabel: string;
  } | null;
  oxidationAlert: string | null;
  macTip: MacTip | null;
}

export interface MatchOptions {
  lockUndertone?: boolean;
  oliveSafe?: boolean;
  concealerMode?: ConcealerMode;
}

export const UNDERTONE_LABELS: Record<Undertone, string> = {
  'cool-pink': 'Cool / Pink',
  neutral: 'Neutral',
  'warm-yellow': 'Warm / Yellow',
  golden: 'Golden',
  olive: 'Olive',
  'peach-red': 'Peach / Warm-Red',
};

export function hexToLab(hex: string): { L: number; a: number; b: number };
export function deltaE2000(
  lab1: { L: number; a: number; b: number },
  lab2: { L: number; a: number; b: number }
): number;
export function getMacUndertoneTip(shade: Shade | null | undefined): MacTip | null;
export function getOxidationAlert(
  sourceShade: Shade | null | undefined,
  targetShade: Shade | null | undefined
): string | null;
export function matchShade(
  sourceShade: Shade | null | undefined,
  targetBrandSlug: string,
  allShades: Shade[],
  options?: MatchOptions
): MatchResult | null;
export function getBrandsList(allShades: Shade[]): BrandMeta[];
