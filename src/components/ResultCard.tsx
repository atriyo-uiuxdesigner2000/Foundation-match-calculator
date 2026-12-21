import { AlertTriangle, ArrowRight, Bookmark, Check, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMyShade } from '../context/MyShadeContext';
import {
  UNDERTONE_LABELS,
  type ConcealerMode,
  type MatchResult,
  type Shade,
} from '../utils/matcher';

interface ResultCardProps {
  result: MatchResult;
  concealerMode: ConcealerMode;
  onConcealerModeChange: (mode: ConcealerMode) => void;
  showFullPageLink?: boolean;
  onSelectTargetShade?: (shade: Shade) => void;
}

const MODE_OPTIONS: { value: ConcealerMode; label: string; shortLabel: string }[] = [
  { value: 'foundation', label: 'Foundation Match', shortLabel: 'Foundation' },
  {
    value: 'concealer-exact',
    label: 'Concealer (Exact Match)',
    shortLabel: 'Spot Conceal',
  },
  {
    value: 'concealer-brightening',
    label: 'Concealer (Under-Eye Brightening)',
    shortLabel: 'Brighten (+1.5)',
  },
];

export function ResultCard({
  result,
  concealerMode,
  onConcealerModeChange,
  showFullPageLink = true,
}: ResultCardProps) {
  const { myShade, saveMyShade } = useMyShade();
  const isSaved = myShade?.id === result.sourceShade.id;
  const { sourceShade, bestMatch, slightlyLighter, slightlyDeeper, oxidationAlert, macTip } =
    result;

  const targetMatchUrl = `/match/${sourceShade.slug}-in-${bestMatch.shade.brandSlug}`;
  const chartUrl = `/compare/${sourceShade.brandSlug}-vs-${bestMatch.shade.brandSlug}`;

  return (
    <section
      aria-label="Shade match comparison"
      className="rounded-2xl border border-[#E7E3DC] bg-white p-5 sm:p-8"
    >
      {/* Top Action & Concealer Mode Row */}
      <div className="flex flex-col gap-4 border-b border-[#EFECE6] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
            Color-Science Result
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#1A1816] sm:text-[28px]">
            {bestMatch.shade.brand} — {bestMatch.shade.shadeName}
          </h2>
        </div>

        {/* 1-Click Concealer Brightening Toggle */}
        <div
          role="group"
          aria-label="Match mode"
          className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F4F2EE] p-1"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = concealerMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onConcealerModeChange(opt.value)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1A1816] text-white shadow-sm'
                    : 'text-[#5C5751] hover:text-[#1A1816]'
                }`}
              >
                <span className="hidden sm:inline">{opt.label}</span>
                <span className="sm:hidden">{opt.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Visual Swatch Comparison */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch">
        {/* Seamless Touching Swatch Block for Real Eye Comparison */}
        <div className="md:col-span-7 flex flex-col">
          <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-black/10">
            <div
              className="flex min-h-[148px] flex-col justify-between p-4 sm:min-h-[172px]"
              style={{ backgroundColor: sourceShade.hex }}
            >
              <span className="inline-block w-fit rounded bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-[#1A1816] backdrop-blur-sm">
                Your Shade
              </span>
              <div className="rounded-lg bg-white/90 px-2.5 py-1.5 backdrop-blur-sm">
                <p className="truncate text-xs font-semibold text-[#1A1816]">
                  {sourceShade.shadeName}
                </p>
                <p className="font-mono text-[11px] text-[#5C5751]">
                  {sourceShade.hex} · Depth {sourceShade.depth}
                </p>
              </div>
            </div>

            <div
              className="flex min-h-[148px] flex-col justify-between p-4 sm:min-h-[172px]"
              style={{ backgroundColor: bestMatch.shade.hex }}
            >
              <span className="inline-block w-fit rounded bg-[#1A1816]/85 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                Best Match
              </span>
              <div className="rounded-lg bg-white/90 px-2.5 py-1.5 backdrop-blur-sm">
                <p className="truncate text-xs font-semibold text-[#1A1816]">
                  {bestMatch.shade.shadeName}
                </p>
                <p className="font-mono text-[11px] text-[#5C5751]">
                  {bestMatch.shade.hex} · Depth {bestMatch.shade.depth}
                </p>
              </div>
            </div>
          </div>

          {/* Unboxed Swatch Specs */}
          <div className="mt-3 grid grid-cols-2 gap-4 text-xs text-[#5C5751]">
            <div>
              <p className="font-medium text-[#1A1816]">{sourceShade.brand}</p>
              <p className="mt-0.5">
                {UNDERTONE_LABELS[sourceShade.undertone]} · {sourceShade.finish}
              </p>
            </div>
            <div>
              <p className="font-medium text-[#1A1816]">{bestMatch.shade.brand}</p>
              <p className="mt-0.5">
                {UNDERTONE_LABELS[bestMatch.shade.undertone]} · {bestMatch.shade.finish}
              </p>
            </div>
          </div>
        </div>

        {/* Confidence & Nuance Summary */}
        <div className="md:col-span-5 flex flex-col justify-between rounded-xl bg-[#FAF9F7] p-5 border border-[#EFECE6]">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#5C5751]">Match Confidence</span>
              <span className="font-mono text-xs text-[#6E6861] tabular-nums">
                ΔE {bestMatch.deltaE}
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-display text-4xl font-semibold text-[#1A1816] tabular-nums">
                {bestMatch.confidence}%
              </span>
              <span className="text-sm font-medium text-[#7C2D3E]">Match</span>
            </div>

            <p className="mt-2.5 text-sm font-medium text-[#1A1816]">
              {bestMatch.nuanceLabel}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#5C5751]">
              {concealerMode === 'concealer-brightening'
                ? 'Target lightness shifted +1 to 1.5 shades brighter for under-eye lift while preserving your undertone.'
                : concealerMode === 'concealer-exact'
                  ? 'Matched to your exact skin depth for seamless spot concealing without chalkiness.'
                  : 'Matched in CIELAB perceptual color space with undertone protection.'}
            </p>

            {result.lockFallbackUsed && (
              <p className="mt-2.5 text-xs text-[#7C2D3E]">
                Note: Target brand has no exact undertone label in this range; showing closest
                compatible shade.
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => saveMyShade(sourceShade)}
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isSaved
                  ? 'bg-[#F4F2EE] text-[#1A1816] border border-[#D8D1C7]'
                  : 'bg-[#1A1816] text-white hover:bg-[#322E2A]'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="h-4 w-4 text-[#7C2D3E]" />
                  <span>Saved as My Shade</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  <span>Save as My Shade</span>
                </>
              )}
            </button>

            {showFullPageLink && (
              <div className="flex items-center justify-between gap-2 pt-1 text-xs font-medium">
                <Link
                  to={targetMatchUrl}
                  className="inline-flex items-center gap-1 text-[#7C2D3E] hover:underline whitespace-nowrap"
                >
                  <span>Full Shade Breakdown</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to={chartUrl}
                  className="text-[#5C5751] hover:text-[#1A1816] hover:underline whitespace-nowrap"
                >
                  Full Brand Chart
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Oxidation Alert & MAC Tip */}
      {(oxidationAlert || macTip) && (
        <div className="mt-5 space-y-2.5">
          {oxidationAlert && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E6D5B8] bg-[#FDF9F2] px-4 py-3 text-xs leading-relaxed text-[#5E4520]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9C6B21]" />
              <p>
                <strong className="font-semibold">Oxidation Alert:</strong>{' '}
                {oxidationAlert.replace(/^Oxidation (Alert|Note):\s*/i, '')}
              </p>
            </div>
          )}

          {macTip && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E5DCE0] bg-[#FAF6F7] px-4 py-3 text-xs leading-relaxed text-[#4C2A34]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C2D3E]" />
              <p>
                <strong className="font-semibold">{macTip.title}:</strong> {macTip.message}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2 Backup Options: Slightly Lighter & Slightly Deeper / Warmer */}
      <div className="mt-6 border-t border-[#EFECE6] pt-5">
        <p className="text-xs font-semibold text-[#5C5751]">
          Backup Options in {bestMatch.shade.brand}
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { label: 'Slightly Lighter', item: slightlyLighter },
            { label: 'Slightly Deeper / Warmer', item: slightlyDeeper },
          ].map(({ label, item }) => (
            <Link
              key={label + item.shade.id}
              to={`/match/${sourceShade.slug}-in-${item.shade.brandSlug}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[#EAE6DF] bg-[#FAF9F7] p-3.5 transition-colors hover:border-[#C9C1B5] hover:bg-white"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="h-10 w-10 shrink-0 rounded-lg border border-black/10"
                  style={{ backgroundColor: item.shade.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#7C2D3E]">{label}</p>
                  <p className="truncate text-sm font-semibold text-[#1A1816] group-hover:underline">
                    {item.shade.shadeName}
                  </p>
                  <p className="truncate text-xs text-[#6E6861]">
                    {UNDERTONE_LABELS[item.shade.undertone]} ·{' '}
                    <span className="font-mono">{item.shade.hex}</span>
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold text-[#1A1816] tabular-nums">
                {item.confidence}%
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
