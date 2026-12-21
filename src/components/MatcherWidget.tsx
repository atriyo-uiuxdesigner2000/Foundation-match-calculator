import { useMemo, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import shadesData from '../data/shades.json';
import {
  getBrandsList,
  matchShade,
  type ConcealerMode,
  type Shade,
} from '../utils/matcher';
import { ShadeCombobox } from './ShadeCombobox';
import { ResultCard } from './ResultCard';

const ALL_SHADES = shadesData as Shade[];
const ALL_BRANDS = getBrandsList(ALL_SHADES);

const ANCHOR_CHIPS: { label: string; slug: string; defaultTarget: string }[] = [
  { label: 'MAC NC25', slug: 'mac-nc25', defaultTarget: 'maybelline-fit-me' },
  { label: 'MAC NC40', slug: 'mac-nc40', defaultTarget: 'maybelline-fit-me' },
  { label: 'Maybelline 128', slug: 'maybelline-128', defaultTarget: 'mac-studio-fix' },
  {
    label: 'Estée Lauder 2W1 Dawn',
    slug: 'estee-lauder-2w1-dawn',
    defaultTarget: 'loreal-infallible',
  },
  {
    label: 'Lakmé Natural Marble',
    slug: 'lakme-natural-marble',
    defaultTarget: 'kay-beauty',
  },
];

interface MatcherWidgetProps {
  initialSourceSlug?: string;
  initialTargetBrandSlug?: string;
}

export function MatcherWidget({
  initialSourceSlug = 'mac-nc25',
  initialTargetBrandSlug = 'maybelline-fit-me',
}: MatcherWidgetProps) {
  const initialSource =
    ALL_SHADES.find((s) => s.slug === initialSourceSlug) ?? ALL_SHADES[3];

  const [sourceShade, setSourceShade] = useState<Shade>(initialSource);
  const [targetBrandSlug, setTargetBrandSlug] = useState<string>(initialTargetBrandSlug);
  const [lockUndertone, setLockUndertone] = useState<boolean>(false);
  const [oliveSafe, setOliveSafe] = useState<boolean>(false);
  const [concealerMode, setConcealerMode] = useState<ConcealerMode>('foundation');

  const globalBrands = useMemo(
    () => ALL_BRANDS.filter((b) => b.region === 'Global'),
    []
  );
  const indianBrands = useMemo(
    () => ALL_BRANDS.filter((b) => b.region === 'Indian'),
    []
  );

  const result = useMemo(
    () =>
      matchShade(sourceShade, targetBrandSlug, ALL_SHADES, {
        lockUndertone,
        oliveSafe,
        concealerMode,
      }),
    [sourceShade, targetBrandSlug, lockUndertone, oliveSafe, concealerMode]
  );

  const handleAnchorClick = (chip: (typeof ANCHOR_CHIPS)[number]) => {
    const found = ALL_SHADES.find((s) => s.slug === chip.slug);
    if (!found) return;
    setSourceShade(found);
    if (targetBrandSlug === found.brandSlug) {
      setTargetBrandSlug(chip.defaultTarget);
    }
  };

  const handleSourceChange = (shade: Shade) => {
    setSourceShade(shade);
    if (shade.brandSlug === targetBrandSlug) {
      const nextBrand = ALL_BRANDS.find((b) => b.brandSlug !== shade.brandSlug);
      if (nextBrand) setTargetBrandSlug(nextBrand.brandSlug);
    }
  };

  return (
    <div className="space-y-6">
      {/* Popular Anchor Shade Quick-Test Chips */}
      <div>
        <p className="mb-2 text-xs font-medium text-[#6E6861]">
          Quick-test popular anchor shades:
        </p>
        <div className="flex flex-wrap gap-2">
          {ANCHOR_CHIPS.map((chip) => {
            const isActive = sourceShade.slug === chip.slug;
            return (
              <button
                key={chip.slug}
                type="button"
                onClick={() => handleAnchorClick(chip)}
                className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#1A1816] bg-[#1A1816] text-white'
                    : 'border-[#DDD7CE] bg-white text-[#3F3A35] hover:border-[#9E9589] hover:bg-[#F4F2EE]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matcher Input Panel */}
      <div className="rounded-2xl border border-[#E7E3DC] bg-[#F4F2EE]/75 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <ShadeCombobox
              shades={ALL_SHADES}
              value={sourceShade}
              onChange={handleSourceChange}
              label="1. Your Current Shade (Works with just 1 shade)"
            />
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="target-brand-select"
              className="mb-1.5 block text-xs font-semibold text-[#4A453F]"
            >
              2. Find My Match In
            </label>
            <select
              id="target-brand-select"
              value={targetBrandSlug}
              onChange={(e) => setTargetBrandSlug(e.target.value)}
              className="min-h-[52px] w-full rounded-xl border border-[#DDD7CE] bg-white px-3.5 text-sm font-medium text-[#1A1816] focus:border-[#7C2D3E] focus:outline-none focus:ring-2 focus:ring-[#7C2D3E]/20"
            >
              <optgroup label="Global Luxury &amp; Drugstore">
                {globalBrands.map((b) => (
                  <option key={b.brandSlug} value={b.brandSlug}>
                    {b.brand} ({b.type})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Indian Beauty Brands">
                {indianBrands.map((b) => (
                  <option key={b.brandSlug} value={b.brandSlug}>
                    {b.brand} ({b.type})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Undertone Lock & Olive-Safe Mode Toggles */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E4DFD6] pt-4">
          <button
            type="button"
            role="switch"
            aria-checked={lockUndertone}
            onClick={() => setLockUndertone((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              lockUndertone
                ? 'border-[#7C2D3E] bg-[#7C2D3E] text-white'
                : 'border-[#DDD7CE] bg-white text-[#3F3A35] hover:border-[#ABA296]'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock Exact Undertone</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={oliveSafe}
            onClick={() => setOliveSafe((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              oliveSafe
                ? 'border-[#3A5A40] bg-[#3A5A40] text-white'
                : 'border-[#DDD7CE] bg-white text-[#3F3A35] hover:border-[#ABA296]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Olive-Safe Mode</span>
          </button>

          <span className="text-xs text-[#6E6861]">
            {oliveSafe
              ? 'Blocks cool-pink & peach mismatches on olive/golden skin.'
              : 'Prevents ashy pink/orange undertones using CIEDE2000 weighting.'}
          </span>
        </div>
      </div>

      {/* Live Result Card */}
      {result && (
        <ResultCard
          result={result}
          concealerMode={concealerMode}
          onConcealerModeChange={setConcealerMode}
        />
      )}
    </div>
  );
}
