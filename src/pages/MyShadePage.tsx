import { useMemo, useState } from 'react';
import { ArrowRight, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ShadeCombobox } from '../components/ShadeCombobox';
import { useMyShade } from '../context/MyShadeContext';
import shadesData from '../data/shades.json';
import {
  getBrandsList,
  matchShade,
  UNDERTONE_LABELS,
  type ConcealerMode,
  type Shade,
} from '../utils/matcher';
import { usePageSeo } from '../utils/seo';

const ALL_SHADES = shadesData as Shade[];
const ALL_BRANDS = getBrandsList(ALL_SHADES);

export function MyShadePage() {
  const { myShade, saveMyShade, clearMyShade } = useMyShade();
  const [oliveSafe, setOliveSafe] = useState(false);
  const [lockUndertone, setLockUndertone] = useState(false);
  const [concealerMode, setConcealerMode] = useState<ConcealerMode>('foundation');

  usePageSeo({
    title: 'My Shade Profile — Instant Matches Across 20 Brands | ShadeMatch',
    description:
      'Save your base foundation shade privately on your device and see instant color-science equivalents across all 20 Global & Indian beauty brands.',
    canonicalPath: '/my-shade',
  });

  const allBrandMatches = useMemo(() => {
    if (!myShade) return [];
    return ALL_BRANDS.filter((b) => b.brandSlug !== myShade.brandSlug).map((brand) => {
      const res = matchShade(myShade, brand.brandSlug, ALL_SHADES, {
        oliveSafe,
        lockUndertone,
        concealerMode,
      });
      return {
        brand,
        result: res,
      };
    });
  }, [myShade, oliveSafe, lockUndertone, concealerMode]);

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 sm:pt-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
          100% Private · Saved Locally in Your Browser
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
          My Shade Profile
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5C5751] sm:text-base">
          Save one shade you already wear. Every Brand Chart and Brand Directory page will
          automatically highlight your personal match—zero account or login required.
        </p>
      </div>

      {/* Saved Base Shade Selector / Summary */}
      <section className="mt-6 rounded-2xl border border-[#E7E3DC] bg-white p-5 sm:p-6">
        {myShade ? (
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <span
                className="h-16 w-16 shrink-0 rounded-xl border border-black/10"
                style={{ backgroundColor: myShade.hex }}
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-[#7C2D3E]">Saved Base Shade</p>
                <h2 className="font-display mt-0.5 text-2xl font-semibold text-[#1A1816]">
                  {myShade.brand} — {myShade.shadeName}
                </h2>
                <p className="mt-1 text-xs text-[#5C5751]">
                  {UNDERTONE_LABELS[myShade.undertone]} · {myShade.finish} · Depth{' '}
                  {myShade.depth} · <span className="font-mono">{myShade.hex}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="w-full sm:w-72">
                <ShadeCombobox
                  shades={ALL_SHADES}
                  value={myShade}
                  onChange={(s) => saveMyShade(s)}
                  label="Switch Saved Shade"
                />
              </div>
              <button
                type="button"
                onClick={clearMyShade}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDD7CE] bg-[#FAF9F7] px-4 py-2 text-xs font-medium text-[#5C5751] hover:border-[#C2B9AC] hover:text-[#1A1816] sm:mt-5 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-semibold text-[#1A1816]">
              Choose your base shade to unlock your 20-brand matrix
            </h2>
            <p className="mt-1 text-sm text-[#5C5751]">
              Search any shade you already own (e.g., MAC NC25, Maybelline 128, Lakmé Natural
              Marble).
            </p>
            <div className="mt-4">
              <ShadeCombobox
                shades={ALL_SHADES}
                value={null}
                onChange={(s) => saveMyShade(s)}
                label="Select Your Current Shade"
              />
            </div>
          </div>
        )}
      </section>

      {/* Instant Top Matches Across All Other Brands */}
      {myShade && (
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E7E3DC] pb-4 sm:flex-row sm:items-center">
            <h2 className="font-display text-2xl font-semibold text-[#1A1816]">
              Your Instant Matches Across {allBrandMatches.length} Brands
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={lockUndertone}
                onClick={() => setLockUndertone((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  lockUndertone
                    ? 'border-[#7C2D3E] bg-[#7C2D3E] text-white'
                    : 'border-[#DDD7CE] bg-white text-[#5C5751]'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Undertone Lock</span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={oliveSafe}
                onClick={() => setOliveSafe((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  oliveSafe
                    ? 'border-[#3A5A40] bg-[#3A5A40] text-white'
                    : 'border-[#DDD7CE] bg-white text-[#5C5751]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Olive-Safe</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setConcealerMode((m) =>
                    m === 'concealer-brightening' ? 'foundation' : 'concealer-brightening'
                  )
                }
                className={`inline-flex min-h-[38px] items-center rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  concealerMode === 'concealer-brightening'
                    ? 'border-[#1A1816] bg-[#1A1816] text-white'
                    : 'border-[#DDD7CE] bg-white text-[#5C5751]'
                }`}
              >
                {concealerMode === 'concealer-brightening'
                  ? 'Brightening (+1.5) On'
                  : 'Under-Eye Brightening'}
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {allBrandMatches.map(({ brand, result }) => {
              if (!result) return null;
              const best = result.bestMatch;
              return (
                <Link
                  key={brand.brandSlug}
                  to={`/match/${myShade.slug}-in-${brand.brandSlug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E7E3DC] bg-white p-4 transition-colors hover:border-[#ABA296]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-11 w-11 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: best.shade.hex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs text-[#6E6861]">
                          {brand.brand} · {brand.region}
                        </p>
                        <p className="truncate text-base font-semibold text-[#1A1816] group-hover:text-[#7C2D3E]">
                          {best.shade.shadeName}
                        </p>
                        <p className="truncate text-xs text-[#5C5751]">
                          {best.nuanceLabel} ·{' '}
                          <span className="font-mono">{best.shade.hex}</span>
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#7C2D3E] tabular-nums">
                      {best.confidence}%
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#EFECE6] pt-2.5 text-[11px] text-[#6E6861]">
                    <span>
                      {brand.finish} · Oxidation: {brand.oxidation}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#1A1816]">
                      Details <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
