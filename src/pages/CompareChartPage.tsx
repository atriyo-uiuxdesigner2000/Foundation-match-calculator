import { useMemo, useState } from 'react';
import { ArrowLeftRight, ArrowRight, Search } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { useMyShade } from '../context/MyShadeContext';
import shadesData from '../data/shades.json';
import {
  getBrandsList,
  matchShade,
  UNDERTONE_LABELS,
  type Shade,
  type Undertone,
} from '../utils/matcher';
import { usePageSeo } from '../utils/seo';

const ALL_SHADES = shadesData as Shade[];
const ALL_BRANDS = getBrandsList(ALL_SHADES);

export function CompareChartPage() {
  const { pair = 'mac-studio-fix-vs-maybelline-fit-me' } = useParams();
  const navigate = useNavigate();
  const { myShade } = useMyShade();

  const [undertoneFilter, setUndertoneFilter] = useState<'all' | Undertone>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Parse ":brandASlug-vs-:brandBSlug"
  const { brandA, brandB } = useMemo(() => {
    const parts = pair.split('-vs-');
    const aSlug = parts[0] || 'mac-studio-fix';
    const bSlug = parts[1] || 'maybelline-fit-me';
    const foundA = ALL_BRANDS.find((b) => b.brandSlug === aSlug) ?? ALL_BRANDS[0];
    const foundB =
      ALL_BRANDS.find((b) => b.brandSlug === bSlug) ??
      ALL_BRANDS.find((b) => b.brandSlug !== foundA.brandSlug) ??
      ALL_BRANDS[1];
    return { brandA: foundA, brandB: foundB };
  }, [pair]);

  const rows = useMemo(() => {
    return brandA.shades
      .slice()
      .sort((a, b) => a.depth - b.depth)
      .map((source) => {
        const res = matchShade(source, brandB.brandSlug, ALL_SHADES, {
          oliveSafe: source.undertone === 'olive' || source.undertone === 'golden',
        });
        return {
          source,
          match: res?.bestMatch ?? null,
          oxidationAlert: res?.oxidationAlert ?? null,
        };
      });
  }, [brandA, brandB]);

  const filteredRows = useMemo(() => {
    return rows.filter(({ source, match }) => {
      if (undertoneFilter !== 'all' && source.undertone !== undertoneFilter) {
        return false;
      }
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        source.shadeName.toLowerCase().includes(q) ||
        source.shadeCode.toLowerCase().includes(q) ||
        (match?.shade.shadeName.toLowerCase().includes(q) ?? false) ||
        (match?.shade.shadeCode.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rows, undertoneFilter, searchTerm]);

  // If user has saved My Shade, compute their personal equivalent in this chart
  const myShadeInChart = useMemo(() => {
    if (!myShade) return null;
    if (myShade.brandSlug === brandA.brandSlug) {
      const row = rows.find((r) => r.source.id === myShade.id);
      return row ? { inBrandA: row.source, inBrandB: row.match?.shade ?? null } : null;
    }
    const resA = matchShade(myShade, brandA.brandSlug, ALL_SHADES);
    const resB = matchShade(myShade, brandB.brandSlug, ALL_SHADES);
    return {
      inBrandA: resA?.bestMatch.shade ?? null,
      inBrandB: resB?.bestMatch.shade ?? null,
    };
  }, [myShade, brandA, brandB, rows]);

  const faqs = useMemo(
    () => [
      {
        q: `How accurate is the ${brandA.brand} to ${brandB.brand} conversion chart?`,
        a: `Every shade pair is computed in CIELAB (L*a*b*) perceptual color space using CIEDE2000 distance with undertone protection so warm, golden, and olive shades are never matched to cool-pink tones.`,
      },
      {
        q: `Do ${brandA.brand} or ${brandB.brand} foundations oxidize?`,
        a: `${brandA.brand} has ${brandA.oxidation} oxidation, while ${brandB.brand} has ${brandB.oxidation} oxidation. Always check the oxidation column before ordering a shade online.`,
      },
      {
        q: `What if I sit between two shades in ${brandB.brand}?`,
        a: `Click any row in the conversion table to open the full shade match page, which displays your primary match along with Slightly Lighter and Slightly Deeper / Warmer backup options.`,
      },
    ],
    [brandA, brandB]
  );

  usePageSeo({
    title: `${brandA.brand} to ${brandB.brand} Shade Conversion Chart | ShadeMatch`,
    description: `Compare ${brandA.brand} and ${brandB.brand} foundation shades side by side with HEX swatches, undertone tags, oxidation alerts, and confidence scores.`,
    canonicalPath: `/compare/${brandA.brandSlug}-vs-${brandB.brandSlug}`,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: window.location.origin },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Brand Charts',
            item: `${window.location.origin}/brands`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${brandA.brand} vs ${brandB.brand}`,
            item: window.location.href,
          },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  });

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 sm:pt-10">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#6E6861]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/" className="hover:text-[#1A1816] hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/brands" className="hover:text-[#1A1816] hover:underline">
              Brands
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-[#1A1816]">
            {brandA.brand} vs {brandB.brand}
          </li>
        </ol>
      </nav>

      {/* Header & Brand Pair Selector */}
      <section className="mt-4 flex flex-col justify-between gap-6 border-b border-[#E7E3DC] pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
            Tier 1 Brand-to-Brand Conversion Chart
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
            {brandA.brand} to {brandB.brand} Shade Chart
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5C5751] sm:text-base">
            Side-by-side color-science mapping from {brandA.productLine} ({brandA.finish},{' '}
            {brandA.oxidation} oxidation) to {brandB.productLine} ({brandB.finish},{' '}
            {brandB.oxidation} oxidation).
          </p>
        </div>

        {/* Pair Switcher */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E7E3DC] bg-white p-3">
          <select
            aria-label="Source brand"
            value={brandA.brandSlug}
            onChange={(e) =>
              navigate(`/compare/${e.target.value}-vs-${brandB.brandSlug}`)
            }
            className="min-h-[40px] rounded-lg border border-[#DDD7CE] bg-[#FAF9F7] px-2.5 text-xs font-medium text-[#1A1816]"
          >
            {ALL_BRANDS.map((b) => (
              <option key={b.brandSlug} value={b.brandSlug}>
                {b.brand}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-label="Swap brands"
            onClick={() =>
              navigate(`/compare/${brandB.brandSlug}-vs-${brandA.brandSlug}`)
            }
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD7CE] bg-white text-[#5C5751] hover:bg-[#F4F2EE] hover:text-[#1A1816]"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <select
            aria-label="Target brand"
            value={brandB.brandSlug}
            onChange={(e) =>
              navigate(`/compare/${brandA.brandSlug}-vs-${e.target.value}`)
            }
            className="min-h-[40px] rounded-lg border border-[#DDD7CE] bg-[#FAF9F7] px-2.5 text-xs font-medium text-[#1A1816]"
          >
            {ALL_BRANDS.map((b) => (
              <option key={b.brandSlug} value={b.brandSlug}>
                {b.brand}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Personalized "My Shade" Callout Banner */}
      {myShade && myShadeInChart && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#DFC9CF] bg-[#FAF4F6] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span
              className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
              style={{ backgroundColor: myShade.hex }}
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-[#7C2D3E]">
                Highlighted for Your Saved Shade ({myShade.brand} {myShade.shadeCode})
              </p>
              <p className="text-sm font-medium text-[#1A1816]">
                {brandA.brand}:{' '}
                <strong>{myShadeInChart.inBrandA?.shadeName ?? '—'}</strong> →{' '}
                {brandB.brand}:{' '}
                <strong>{myShadeInChart.inBrandB?.shadeName ?? '—'}</strong>
              </p>
            </div>
          </div>
          <Link
            to={`/match/${myShade.slug}-in-${brandB.brandSlug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C2D3E] hover:underline whitespace-nowrap shrink-0"
          >
            Inspect full match
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All Undertones'],
              ['warm-yellow', 'Warm / Yellow'],
              ['golden', 'Golden'],
              ['olive', 'Olive'],
              ['neutral', 'Neutral'],
              ['cool-pink', 'Cool / Pink'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setUndertoneFilter(val)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                undertoneFilter === val
                  ? 'bg-[#1A1816] text-white'
                  : 'border border-[#E7E3DC] bg-white text-[#5C5751] hover:text-[#1A1816]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6861]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter shade code or name..."
            aria-label="Filter conversion chart"
            className="min-h-[40px] w-full rounded-xl border border-[#DDD7CE] bg-white pl-9 pr-3 text-xs text-[#1A1816] placeholder:text-[#8E877E] focus:border-[#7C2D3E] focus:outline-none"
          />
        </div>
      </div>

      {/* Conversion Table */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-[#E7E3DC] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E7E3DC] bg-[#F4F2EE] text-xs font-semibold text-[#4A453F]">
                <th className="px-4 py-3.5">{brandA.brand}</th>
                <th className="px-4 py-3.5">{brandB.brand} Equivalent</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Undertone &amp; Nuance</th>
                <th className="px-4 py-3.5 text-right">Match</th>
                <th className="px-4 py-3.5 text-right">Compare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#6E6861]">
                    No shades match your current filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map(({ source, match }) => {
                  const isHighlighted =
                    myShadeInChart?.inBrandA?.id === source.id ||
                    myShade?.id === source.id;
                  return (
                    <tr
                      key={source.id}
                      className={`transition-colors ${
                        isHighlighted
                          ? 'bg-[#FAF4F6]'
                          : 'hover:bg-[#FAF9F7]'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                            style={{ backgroundColor: source.hex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1A1816]">
                              {source.shadeName}
                            </p>
                            <p className="text-xs text-[#6E6861]">
                              {UNDERTONE_LABELS[source.undertone]} ·{' '}
                              <span className="font-mono">{source.hex}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {match ? (
                          <div className="flex items-center gap-3">
                            <span
                              className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                              style={{ backgroundColor: match.shade.hex }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1A1816]">
                                {match.shade.shadeName}
                              </p>
                              <p className="text-xs text-[#6E6861]">
                                {UNDERTONE_LABELS[match.shade.undertone]} ·{' '}
                                <span className="font-mono">{match.shade.hex}</span>
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#6E6861]">—</span>
                        )}
                      </td>

                      <td className="hidden px-4 py-3.5 text-xs text-[#5C5751] md:table-cell">
                        <p className="font-medium text-[#1A1816]">
                          {match?.nuanceLabel ?? '—'}
                        </p>
                        <p className="mt-0.5 text-[#6E6861]">
                          Oxidation: {match?.shade.oxidation ?? 'Low'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#1A1816] tabular-nums">
                        {match ? `${match.confidence}%` : '—'}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <Link
                          to={`/match/${source.slug}-in-${brandB.brandSlug}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DDD7CE] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1816] hover:border-[#7C2D3E] hover:text-[#7C2D3E] whitespace-nowrap"
                        >
                          <span>Swatches</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AdSense-Safe In-Article Slot (Between Conversion Table and FAQ) */}
      <AdSlot variant="in-article" />

      {/* Brand Chart FAQs */}
      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold text-[#1A1816]">
          Frequently Asked Questions
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-[#E7E3DC] bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-[#1A1816]">{faq.q}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5751]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
