import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#E7E3DC] bg-[#F4F2EE]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="font-display text-xl font-semibold text-[#1A1816]">
              ShadeMatch
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5C5751]">
              Color-Science Foundation &amp; Concealer Shade Matcher — with Undertone Lock,
              Oxidation Alerts &amp; Side-by-Side Swatches across 20 Global and Indian beauty
              brands.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#1A1816]">
              Popular Conversions
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#5C5751]">
              <li>
                <Link
                  to="/compare/mac-studio-fix-vs-maybelline-fit-me"
                  className="hover:text-[#1A1816] hover:underline"
                >
                  MAC vs Maybelline Fit Me
                </Link>
              </li>
              <li>
                <Link
                  to="/compare/estee-lauder-double-wear-vs-loreal-infallible"
                  className="hover:text-[#1A1816] hover:underline"
                >
                  Estée Lauder vs L&apos;Oréal
                </Link>
              </li>
              <li>
                <Link
                  to="/compare/lakme-9to5-vs-kay-beauty"
                  className="hover:text-[#1A1816] hover:underline"
                >
                  Lakmé 9 to 5 vs Kay Beauty
                </Link>
              </li>
              <li>
                <Link to="/brands" className="hover:text-[#1A1816] hover:underline">
                  All 20 Beauty Brands
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#1A1816]">
              Information &amp; Legal
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#5C5751]">
              <li>
                <Link to="/methodology" className="hover:text-[#1A1816] hover:underline">
                  About &amp; Methodology
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#1A1816] hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-[#1A1816] hover:underline">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E7E3DC] pt-6 text-xs text-[#6E6861] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ShadeMatch. 100% client-side color-science tool.</p>
          <p>Brand names and shade trademarks belong to their respective owners.</p>
        </div>
      </div>
    </footer>
  );
}
