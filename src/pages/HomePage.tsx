import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { MatcherWidget } from '../components/MatcherWidget';
import shadesData from '../data/shades.json';
import { getBrandsList, type Shade } from '../utils/matcher';
import { usePageSeo } from '../utils/seo';

const ALL_SHADES = shadesData as Shade[];
const ALL_BRANDS = getBrandsList(ALL_SHADES);

const FEATURED_CHARTS = [
  {
    title: 'MAC Studio Fix vs Maybelline Fit Me',
    subtitle: 'Convert NC/NW shades to 128, 220, 310 & 330',
    path: '/compare/mac-studio-fix-vs-maybelline-fit-me',
  },
  {
    title: "Estée Lauder Double Wear vs L'Oréal Infallible",
    subtitle: '2W1 Dawn, 3W1 Tawny & 1N0 Porcelain equivalents',
    path: '/compare/estee-lauder-double-wear-vs-loreal-infallible',
  },
  {
    title: 'Lakmé 9 to 5 vs Kay Beauty',
    subtitle: 'Indian olive, golden & neutral shade matrix',
    path: '/compare/lakme-9to5-vs-kay-beauty',
  },
  {
    title: 'MAC Studio Fix vs Kay Beauty',
    subtitle: 'Find your Kay Beauty match from NC25–NC45',
    path: '/compare/mac-studio-fix-vs-kay-beauty',
  },
  {
    title: 'NARS Natural Radiant vs Armani Luminous Silk',
    subtitle: 'Punjab, Stromboli & Barcelona luxury equivalents',
    path: '/compare/nars-natural-radiant-vs-armani-luminous-silk',
  },
  {
    title: 'Fenty Pro Filt’r vs Huda Beauty FauxFilter',
    subtitle: 'High-oxidation matte formula matching',
    path: '/compare/fenty-pro-filtr-vs-huda-beauty-fauxfilter',
  },
];

const POPULAR_MATCHES = [
  {
    label: 'MAC NC25 in Maybelline Fit Me',
    path: '/match/mac-nc25-in-maybelline-fit-me',
  },
  {
    label: 'Estée Lauder 2W1 Dawn in L’Oréal Infallible',
    path: '/match/estee-lauder-2w1-dawn-in-loreal-infallible',
  },
  {
    label: 'Lakmé Natural Marble in Kay Beauty',
    path: '/match/lakme-natural-marble-in-kay-beauty',
  },
  {
    label: 'MAC NC40 in Maybelline Fit Me',
    path: '/match/mac-nc40-in-maybelline-fit-me',
  },
  {
    label: 'Maybelline 128 Warm Nude in MAC Studio Fix',
    path: '/match/maybelline-128-in-mac-studio-fix',
  },
  {
    label: 'MAC NC25 in Tarte Shape Tape',
    path: '/match/mac-nc25-in-tarte-shape-tape',
  },
];

export function HomePage() {
  usePageSeo({
    title: 'ShadeMatch — Foundation & Concealer Match Calculator',
    description:
      'Color-Science Foundation & Concealer Shade Matcher — with Undertone Lock, Oxidation Alerts & Side-by-Side Swatches across 20 Global & Indian beauty brands.',
    canonicalPath: '/',
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'ShadeMatch',
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'All',
        description:
          'Color-Science Foundation & Concealer Shade Matcher with Undertone Lock, Oxidation Alerts, and Side-by-Side Swatches.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does ShadeMatch match foundation shades using only one current shade?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'ShadeMatch converts every shade HEX value into perceptual CIELAB (L*a*b*) space and computes CIEDE2000 color distance while penalizing clashing undertones such as matching olive skin with cool-pink formulas.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why are MAC NC shades warm and NW shades cool?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'MAC uses an inverted artist color wheel where NC (Neutral Cool) neutralizes cool tones with warm golden-yellow pigment, and NW (Neutral Warm) has cool pink-peach pigment.',
            },
          },
        ],
      },
    ],
  });

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12">
      {/* Editorial Hero */}
      <section className="max-w-3xl">
        <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
          20 Global &amp; Indian Brands · {ALL_SHADES.length} Calibrated Shades
        </p>
        <h1 className="font-display mt-2 text-3xl leading-[1.12] font-semibold tracking-tight text-[#1A1816] sm:text-5xl">
          Find your exact foundation &amp; concealer match in seconds.
        </h1>
        <p className="mt-3.5 text-base leading-relaxed text-[#5C5751] sm:text-lg">
          Color-Science Foundation &amp; Concealer Shade Matcher — with Undertone Lock,
          Oxidation Alerts &amp; Side-by-Side Swatches.
        </p>
      </section>

      {/* Primary Interactive Matcher */}
      <section className="mt-8">
        <MatcherWidget />
      </section>

      {/* AdSense-Safe Leaderboard Slot (Below Result Card) */}
      <AdSlot variant="leaderboard" />

      {/* Featured Brand-to-Brand Conversion Charts */}
      <section className="mt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1A1816] sm:text-3xl">
              Featured Brand-to-Brand Charts
            </h2>
            <p className="mt-1 text-sm text-[#5C5751]">
              Complete side-by-side shade conversion matrices with undertone &amp; oxidation notes.
            </p>
          </div>
          <Link
            to="/brands"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#7C2D3E] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Explore all 20 brands</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_CHARTS.map((chart) => (
            <Link
              key={chart.path}
              to={chart.path}
              className="group flex flex-col justify-between rounded-2xl border border-[#E7E3DC] bg-white p-5 transition-colors hover:border-[#ABA296]"
            >
              <div>
                <h3 className="text-base font-semibold text-[#1A1816] group-hover:text-[#7C2D3E]">
                  {chart.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#5C5751]">{chart.subtitle}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#7C2D3E]">
                Open conversion chart
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Specific Shade Matches + Directory Snapshot */}
      <section className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E7E3DC] pt-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold text-[#1A1816]">
            Most Searched Shade Equivalents
          </h2>
          <p className="mt-1.5 text-sm text-[#5C5751]">
            Jump straight to pre-loaded side-by-side swatches and concealer pairings.
          </p>
          <ul className="mt-4 divide-y divide-[#EAE6DF] rounded-2xl border border-[#E7E3DC] bg-white">
            {POPULAR_MATCHES.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-[#1A1816] transition-colors hover:bg-[#FAF9F7] hover:text-[#7C2D3E]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#8A837A]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1A1816]">
                Global &amp; Indian Brand Directory
              </h2>
              <p className="mt-1.5 text-sm text-[#5C5751]">
                Calibrated across luxury, drugstore, and Indian beauty staples.
              </p>
            </div>
            <Link
              to="/brands"
              className="text-sm font-medium text-[#7C2D3E] hover:underline whitespace-nowrap shrink-0"
            >
              Filter directory
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ALL_BRANDS.map((b) => (
              <Link
                key={b.brandSlug}
                to={`/compare/${b.brandSlug}-vs-${
                  b.brandSlug === 'mac-studio-fix' ? 'maybelline-fit-me' : 'mac-studio-fix'
                }`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E7E3DC] bg-white px-4 py-3 transition-colors hover:border-[#ABA296]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1A1816]">{b.brand}</p>
                  <p className="text-xs text-[#6E6861]">
                    {b.region} · {b.type} · {b.shadeCount} shades
                  </p>
                </div>
                <div className="flex shrink-0 -space-x-1">
                  {b.shades.slice(0, 4).map((s) => (
                    <span
                      key={s.id}
                      className="h-4 w-4 rounded-full border border-white"
                      style={{ backgroundColor: s.hex }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
