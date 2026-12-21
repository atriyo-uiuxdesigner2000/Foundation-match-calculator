import { Link } from 'react-router-dom';
import { usePageSeo } from '../utils/seo';

export function MethodologyPage() {
  usePageSeo({
    title: 'About & Color-Science Methodology | ShadeMatch',
    description:
      'Learn how ShadeMatch calculates CIELAB (L*a*b*) Delta-E color distance, undertone weighting, MAC NC/NW inversion, and oxidation alerts.',
    canonicalPath: '/methodology',
  });

  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 pb-12 sm:px-6">
      <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">
        About &amp; Color Science
      </p>
      <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
        How ShadeMatch Calculates Shade Equivalents
      </h1>

      <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#4A453F] sm:text-base">
        <section>
          <h2 className="font-display text-xl font-semibold text-[#1A1816]">
            1. Perceptual CIELAB (L*a*b*) &amp; CIEDE2000 Distance
          </h2>
          <p className="mt-2">
            RGB hex values do not reflect how the human eye perceives subtle differences in
            skin warmth or olive greenness. ShadeMatch converts every foundation and
            concealer HEX value into CIELAB (<span className="font-mono">L*a*b*</span>) under
            a D65 standard daylight illuminant and computes CIEDE2000 perceptual Delta-E.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-[#1A1816]">
            2. Undertone Protection &amp; Olive-Safe Weighting
          </h2>
          <p className="mt-2">
            A foundation with identical lightness (<span className="font-mono">L*</span>) can
            still look gray or orange if the undertone clashes. Our matching engine applies
            strict undertone penalties so golden and olive skin tones are never paired with
            cool-pink shades. Enabling <strong>Olive-Safe Mode</strong> hard-blocks rosy
            and peach mismatches.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-[#1A1816]">
            3. MAC NC / NW Inverted Color Wheel Logic
          </h2>
          <p className="mt-2">
            MAC Studio Fix uses an artist-wheel naming convention where <strong>NC</strong>{' '}
            (&ldquo;Neutral Cool&rdquo;) is formulated with warm yellow-golden pigments to
            neutralize cool tones, while <strong>NW</strong> (&ldquo;Neutral Warm&rdquo;) is
            formulated with rosy-cool pigments. ShadeMatch normalizes MAC codes into true
            undertone space automatically.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-[#1A1816]">
            4. Oxidation Alerts &amp; Concealer Brightening
          </h2>
          <p className="mt-2">
            High-matte formulas such as Maybelline Fit Me Matte + Poreless and Fenty Pro
            Filt&apos;r dry down 0.5 to 1 shade deeper after 20 minutes. ShadeMatch flags
            medium and high oxidation formulas inline and lets you shift lightness by +1 to
            1.5 shades for under-eye brightening concealer matches.
          </p>
        </section>
      </div>

      <div className="mt-8 border-t border-[#E7E3DC] pt-6">
        <Link to="/" className="text-sm font-semibold text-[#7C2D3E] hover:underline">
          ← Back to Shade Matcher
        </Link>
      </div>
    </main>
  );
}

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Privacy Policy | ShadeMatch',
    description:
      'ShadeMatch privacy policy covering client-side localStorage shade storage, zero account tracking, and Google AdSense disclosures.',
    canonicalPath: '/privacy',
  });

  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 pb-12 sm:px-6">
      <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">Legal</p>
      <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
        Privacy Policy
      </h1>

      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#4A453F] sm:text-base">
        <p>
          <strong>100% Client-Side Processing:</strong> All foundation and concealer shade
          calculations run locally inside your browser. ShadeMatch does not collect, sell,
          or transmit your skin tone selections to any external server.
        </p>
        <p>
          <strong>Local Storage (&ldquo;My Shade&rdquo;):</strong> When you click
          &ldquo;Save as My Shade,&rdquo; your chosen shade ID is stored exclusively in your
          browser&apos;s <span className="font-mono">localStorage</span> so your matches
          stay highlighted across Brand Charts and Directory pages. You can clear this data
          anytime on the My Shade page.
        </p>
        <p>
          <strong>Advertising &amp; Cookies:</strong> ShadeMatch reserves fixed ad slots for
          third-party advertising partners such as Google AdSense. Third-party vendors may
          use cookies to serve ads based on prior visits to this or other websites. You may
          opt out of personalized advertising through Google Ads Settings.
        </p>
      </div>
    </main>
  );
}

export function DisclaimerPage() {
  usePageSeo({
    title: 'Disclaimer | ShadeMatch',
    description:
      'ShadeMatch accuracy disclaimer, lighting variance guidance, and cosmetic trademark notice.',
    canonicalPath: '/disclaimer',
  });

  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 pb-12 sm:px-6">
      <p className="text-xs font-semibold tracking-wide text-[#7C2D3E]">Legal</p>
      <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#1A1816] sm:text-4xl">
        Disclaimer
      </h1>

      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#4A453F] sm:text-base">
        <p>
          <strong>Screen &amp; Lighting Calibration:</strong> Visual swatches are calibrated
          to sRGB standards, but display brightness, True Tone, night-shift filters, and
          ambient lighting can alter perceived shade depth. Always review the Slightly
          Lighter and Slightly Deeper backups alongside oxidation alerts when ordering
          online.
        </p>
        <p>
          <strong>Formula Variations:</strong> Cosmetic brands occasionally reformulate
          shades across batches or regional markets. Match confidence percentages represent
          colorimetric similarity rather than a guarantee of exact skin-finish wear.
        </p>
        <p>
          <strong>Trademarks:</strong> All brand names, product lines, and shade titles
          (including MAC, Estée Lauder, NARS, Fenty Beauty, Dior, Giorgio Armani, Charlotte
          Tilbury, Rare Beauty, Huda Beauty, Too Faced, Tarte, Maybelline, L&apos;Oréal
          Paris, Kay Beauty, Lakmé, Sugar Cosmetics, Swiss Beauty, Mars, and Forever 52) are
          trademarks of their respective owners. ShadeMatch is an independent reference
          tool.
        </p>
      </div>
    </main>
  );
}
