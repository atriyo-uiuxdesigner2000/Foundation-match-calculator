import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMyShade } from '../context/MyShadeContext';
import shadesData from '../data/shades.json';
import {
  getBrandsList,
  matchShade,
  type ProductType,
  type RegionType,
  type Shade,
} from '../utils/matcher';
import { usePageSeo } from '../utils/seo';

const ALL_SHADES = shadesData as Shade[];
const ALL_BRANDS = getBrandsList(ALL_SHADES);

export function BrandsDirectoryPage() {
  const { myShade } = useMyShade();
  const [regionFilter, setRegionFilter] = useState<'All' | RegionType>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | ProductType>('All');

  const filteredBrands = useMemo(() => {
    return ALL_BRANDS.filter((b) => {
      if (regionFilter !== 'All' && b.region !== regionFilter) return false;
      if (typeFilter !== 'All' && b.type !== typeFilter) return false;
      return true;
    });
  }, [regionFilter, typeFilter]);

  usePageSeo({
    title: 'All 20 Global & Indian Beauty Brands Directory | ShadeMatch',
    description:
      'Browse all 20 Global Luxury, Drugstore, and Indian foundation and concealer brands calibrated in ShadeMatch. Filter by region or product type.',
    canonicalPath: '/brands',
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: window.location.origin },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'All Brands',
            item: `${window.location.origin}/brands`,
          },
        ],
      },
    ],
  });

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 sm:pt-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
          20 Calibrated Brands · {ALL_SHADES.length} Shades
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
          Foundation &amp; Concealer Brand Directory
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5C5751] sm:text-base">
          Filter across Global luxury icons, drugstore favorites, and Indian beauty brands
          to open conversion charts or inspect top shade equivalents.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E3DC] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#5C5751]">Region:</span>
          {(['All', 'Global', 'Indian'] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setRegionFilter(region)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                regionFilter === region
                  ? 'bg-[#1A1816] text-white'
                  : 'border border-[#DDD7CE] bg-white text-[#5C5751] hover:text-[#1A1816]'
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#5C5751]">Formula:</span>
          {(['All', 'Foundation', 'Concealer'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === t
                  ? 'bg-[#7C2D3E] text-white'
                  : 'border border-[#DDD7CE] bg-white text-[#5C5751] hover:text-[#1A1816]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Brands Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredBrands.map((brand) => {
          const defaultCompareTarget =
            brand.brandSlug === 'mac-studio-fix' ? 'maybelline-fit-me' : 'mac-studio-fix';
          const popularShade = brand.shades[Math.min(3, brand.shades.length - 1)];

          const personalMatch = myShade
            ? myShade.brandSlug === brand.brandSlug
              ? myShade
              : matchShade(myShade, brand.brandSlug, ALL_SHADES)?.bestMatch.shade ?? null
            : null;

          return (
            <article
              key={brand.brandSlug}
              className="flex flex-col justify-between rounded-2xl border border-[#E7E3DC] bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#6E6861]">
                      {brand.region} · {brand.type} · {brand.finish}
                    </p>
                    <h2 className="font-display mt-1 text-xl font-semibold text-[#1A1816]">
                      {brand.brand}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#5C5751]">
                      {brand.productLine} · {brand.shadeCount} calibrated shades · Oxidation:{' '}
                      {brand.oxidation}
                    </p>
                  </div>
                </div>

                {/* Spectrum Swatch Strip */}
                <div className="mt-4 flex overflow-hidden rounded-lg border border-black/10">
                  {brand.shades
                    .slice()
                    .sort((a, b) => a.depth - b.depth)
                    .map((s) => (
                      <div
                        key={s.id}
                        title={`${s.shadeName} (${s.hex})`}
                        className="h-6 flex-1"
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                </div>

                {/* Highlight Saved My Shade Match if present */}
                {personalMatch && (
                  <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#DFC9CF] bg-[#FAF4F6] px-3 py-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-5 w-5 shrink-0 rounded border border-black/10"
                        style={{ backgroundColor: personalMatch.hex }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[#1A1816]">
                        Your match: <strong>{personalMatch.shadeName}</strong>
                      </span>
                    </div>
                    {myShade && myShade.brandSlug !== brand.brandSlug && (
                      <Link
                        to={`/match/${myShade.slug}-in-${brand.brandSlug}`}
                        className="font-semibold text-[#7C2D3E] hover:underline whitespace-nowrap shrink-0"
                      >
                        Compare
                      </Link>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] pt-3.5 text-xs font-medium">
                <Link
                  to={`/compare/${brand.brandSlug}-vs-${defaultCompareTarget}`}
                  className="inline-flex items-center gap-1 text-[#7C2D3E] hover:underline whitespace-nowrap"
                >
                  <span>Full conversion chart</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {popularShade && (
                  <Link
                    to={`/match/${popularShade.slug}-in-${defaultCompareTarget}`}
                    className="text-[#5C5751] hover:text-[#1A1816] hover:underline whitespace-nowrap"
                  >
                    Match {popularShade.shadeCode}
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
