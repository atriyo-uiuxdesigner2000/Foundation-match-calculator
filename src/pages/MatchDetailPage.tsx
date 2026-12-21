import { useMemo, useState } from 'react';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { ResultCard } from '../components/ResultCard';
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

export function MatchDetailPage() {
  const { slug = 'mac-nc25-in-maybelline-fit-me' } = useParams();

  const [concealerMode, setConcealerMode] = useState<ConcealerMode>('foundation');
  const [lockUndertone, setLockUndertone] = useState<boolean>(false);
  const [oliveSafe, setOliveSafe] = useState<boolean>(false);

  // Unambiguously parse ":shadeSlug-in-:targetBrandSlug" by matching known target brandSlugs
  const { sourceShade, targetBrand } = useMemo(() => {
    const matchedBrand = ALL_BRANDS.find((b) =>
      slug.endsWith(`-in-${b.brandSlug}`)
    );
    if (matchedBrand) {
      const shadeSlug = slug.slice(0, slug.length - `-in-${matchedBrand.brandSlug}`.length);
      const foundShade = ALL_SHADES.find((s) => s.slug === shadeSlug) ?? ALL_SHADES[3];
      return { sourceShade: foundShade, targetBrand: matchedBrand };
    }
    const [shadeSlug, targetSlug] = slug.split('-in-');
    const foundShade = ALL_SHADES.find((s) => s.slug === shadeSlug) ?? ALL_SHADES[3];
    const foundBrand =
      ALL_BRANDS.find((b) => b.brandSlug === targetSlug) ??
      ALL_BRANDS.find((b) => b.brandSlug !== foundShade.brandSlug) ??
      ALL_BRANDS[1];
    return { sourceShade: foundShade, targetBrand: foundBrand };
  }, [slug]);

  const result = useMemo(
    () =>
      matchShade(sourceShade, targetBrand.brandSlug, ALL_SHADES, {
        lockUndertone,
        oliveSafe,
        concealerMode,
      }),
    [sourceShade, targetBrand.brandSlug, lockUndertone, oliveSafe, concealerMode]
  );

  const otherBrands = useMemo(
    () =>
      ALL_BRANDS.filter(
        (b) => b.brandSlug !== sourceShade.brandSlug && b.brandSlug !== targetBrand.brandSlug
      ),
    [sourceShade.brandSlug, targetBrand.brandSlug]
  );

  const faqs = useMemo(() => {
    const bestName = result?.bestMatch.shade.shadeName ?? 'the top match';
    return [
      {
        q: `What is ${sourceShade.brand} ${sourceShade.shadeCode} in ${targetBrand.brand}?`,
        a: `Using CIELAB perceptual color matching, ${sourceShade.brand} ${sourceShade.shadeName} matches closest to ${targetBrand.brand} ${bestName} (${result?.bestMatch.confidence ?? 95}% Match, ${result?.bestMatch.nuanceLabel ?? 'Exact Undertone'}).`,
      },
      {
        q: `Does ${targetBrand.brand} ${bestName} oxidize or turn orange?`,
        a: `${targetBrand.brand} has ${targetBrand.oxidation} oxidation. ${
          targetBrand.oxidation === 'Low'
            ? 'It dries down true to swatch without noticeable darkening.'
            : 'Allow 15–20 minutes on skin before locking in your depth, or choose the Slightly Lighter backup if you live in humid climates.'
        }`,
      },
      {
        q: `Which concealer pairs best with ${sourceShade.brand} ${sourceShade.shadeCode}?`,
        a: result?.recommendedConcealer
          ? `For seamless under-eye brightening without gray cast, pair with ${result.recommendedConcealer.shade.brand} ${result.recommendedConcealer.shade.shadeName} (${result.recommendedConcealer.nuanceLabel}).`
          : `Switch the Result Card toggle to Concealer (Under-Eye Brightening) to shift target lightness +1 to 1.5 shades brighter.`,
      },
    ];
  }, [sourceShade, targetBrand, result]);

  const bestLabel = result?.bestMatch.shade.shadeName ?? '';

  usePageSeo({
    title: `${sourceShade.brand} ${sourceShade.shadeCode} in ${targetBrand.brand} (${bestLabel}) | ShadeMatch`,
    description: `${sourceShade.brand} ${sourceShade.shadeName} matches ${targetBrand.brand} ${bestLabel}. Compare side-by-side swatches, oxidation alerts, backup shades & concealer pairings.`,
    canonicalPath: `/match/${sourceShade.slug}-in-${targetBrand.brandSlug}`,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: window.location.origin },
          {
            '@type': 'ListItem',
            position: 2,
            name: `${sourceShade.brand} vs ${targetBrand.brand}`,
            item: `${window.location.origin}/compare/${sourceShade.brandSlug}-vs-${targetBrand.brandSlug}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${sourceShade.shadeCode} in ${targetBrand.brand}`,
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

  if (!result) return null;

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
            <Link
              to={`/compare/${sourceShade.brandSlug}-vs-${targetBrand.brandSlug}`}
              className="hover:text-[#1A1816] hover:underline"
            >
              {sourceShade.brand} vs {targetBrand.brand}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-[#1A1816]">
            {sourceShade.shadeCode} in {targetBrand.brand}
          </li>
        </ol>
      </nav>

      {/* Hero Headline */}
      <section className="mt-4 max-w-3xl">
        <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
          Tier 2 Shade Equivalent Guide
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
          {sourceShade.brand} {sourceShade.shadeName} in {targetBrand.brand}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5C5751] sm:text-base">
          Your closest equivalent is{' '}
          <strong className="font-semibold text-[#1A1816]">
            {result.bestMatch.shade.shadeName}
          </strong>{' '}
          ({result.bestMatch.confidence}% CIELAB Match · {result.bestMatch.nuanceLabel}).
        </p>

        {/* Undertone Lock & Olive-Safe Controls */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={lockUndertone}
            onClick={() => setLockUndertone((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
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
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              oliveSafe
                ? 'border-[#3A5A40] bg-[#3A5A40] text-white'
                : 'border-[#DDD7CE] bg-white text-[#3F3A35] hover:border-[#ABA296]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Olive-Safe Mode</span>
          </button>
        </div>
      </section>

      {/* Pre-loaded Side-by-Side Swatch Result Card */}
      <div className="mt-6">
        <ResultCard
          result={result}
          concealerMode={concealerMode}
          onConcealerModeChange={setConcealerMode}
          showFullPageLink={false}
        />
      </div>

      {/* AdSense-Safe Leaderboard Slot */}
      <AdSlot variant="leaderboard" />

      {/* Oxidation & Finish Comparison + Recommended Concealer Pairing */}
      <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E7E3DC] bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#1A1816]">
            Oxidation &amp; Finish Comparison
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2.5">
              <dt className="text-[#5C5751]">Source Finish</dt>
              <dd className="font-medium text-[#1A1816]">
                {sourceShade.brand} ({sourceShade.finish})
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2.5">
              <dt className="text-[#5C5751]">Target Finish</dt>
              <dd className="font-medium text-[#1A1816]">
                {targetBrand.brand} ({targetBrand.finish})
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2.5">
              <dt className="text-[#5C5751]">Target Oxidation</dt>
              <dd className="font-medium text-[#1A1816]">{targetBrand.oxidation}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#5C5751]">Undertone Alignment</dt>
              <dd className="font-medium text-[#1A1816]">
                {UNDERTONE_LABELS[sourceShade.undertone]} →{' '}
                {UNDERTONE_LABELS[result.bestMatch.shade.undertone]}
              </dd>
            </div>
          </dl>
        </div>

        {result.recommendedConcealer && (
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7E3DC] bg-white p-6">
            <div>
              <p className="text-xs font-semibold text-[#7C2D3E]">
                Recommended Concealer Pairing
              </p>
              <h2 className="font-display mt-1 text-xl font-semibold text-[#1A1816]">
                {result.recommendedConcealer.shade.brand} —{' '}
                {result.recommendedConcealer.shade.shadeName}
              </h2>
              <div className="mt-4 flex items-center gap-4">
                <span
                  className="h-14 w-14 shrink-0 rounded-xl border border-black/10"
                  style={{ backgroundColor: result.recommendedConcealer.shade.hex }}
                  aria-hidden="true"
                />
                <div className="text-xs text-[#5C5751]">
                  <p className="text-sm font-semibold text-[#1A1816]">
                    {result.recommendedConcealer.confidence}% Match ·{' '}
                    {result.recommendedConcealer.nuanceLabel}
                  </p>
                  <p className="mt-1">
                    {UNDERTONE_LABELS[result.recommendedConcealer.shade.undertone]} ·{' '}
                    {result.recommendedConcealer.shade.finish} ·{' '}
                    <span className="font-mono">
                      {result.recommendedConcealer.shade.hex}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <Link
              to={`/match/${sourceShade.slug}-in-${result.recommendedConcealer.shade.brandSlug}`}
              className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#7C2D3E] hover:underline"
            >
              <span>
                Compare {sourceShade.shadeCode} in {result.recommendedConcealer.shade.brand}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* Brand-Specific FAQs */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold text-[#1A1816]">
          Shade Match FAQs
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

      {/* Internal Linking Grid: See [Shade] equivalents in 18 other brands */}
      <section className="mt-12 border-t border-[#E7E3DC] pt-8">
        <h2 className="font-display text-2xl font-semibold text-[#1A1816]">
          See {sourceShade.brand} {sourceShade.shadeCode} equivalents in {otherBrands.length}{' '}
          other brands
        </h2>
        <p className="mt-1 text-sm text-[#5C5751]">
          Instant CIELAB color matches across all Global and Indian formulas.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {otherBrands.map((b) => {
            const m = matchShade(sourceShade, b.brandSlug, ALL_SHADES, {
              oliveSafe:
                sourceShade.undertone === 'olive' || sourceShade.undertone === 'golden',
            });
            if (!m) return null;
            return (
              <Link
                key={b.brandSlug}
                to={`/match/${sourceShade.slug}-in-${b.brandSlug}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E3DC] bg-white p-3.5 transition-colors hover:border-[#ABA296]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                    style={{ backgroundColor: m.bestMatch.shade.hex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[#6E6861]">
                      {b.brand}
                    </p>
                    <p className="truncate text-sm font-semibold text-[#1A1816]">
                      {m.bestMatch.shade.shadeName}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold text-[#7C2D3E] tabular-nums">
                  {m.bestMatch.confidence}%
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
