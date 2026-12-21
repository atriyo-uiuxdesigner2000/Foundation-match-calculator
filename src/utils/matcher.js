/**
 * Client-side CIELAB (L*a*b*) & CIEDE2000 Color-Science Shade Matcher
 * Handles Undertone Weighting, Olive-Safe Mode, MAC NC/NW Inverted Logic,
 * Oxidation Alerts, and Concealer Smart Mode (Exact vs Under-Eye Brightening).
 */

export const UNDERTONE_LABELS = {
  'cool-pink': 'Cool / Pink',
  neutral: 'Neutral',
  'warm-yellow': 'Warm / Yellow',
  golden: 'Golden',
  olive: 'Olive',
  'peach-red': 'Peach / Warm-Red',
};

const UNDERTONE_GROUPS = {
  'cool-pink': 'cool',
  'peach-red': 'peach',
  neutral: 'neutral',
  'warm-yellow': 'warm',
  golden: 'warm',
  olive: 'olive',
};

/**
 * Convert sRGB HEX (#RRGGBB) to CIELAB { L, a, b } using D65 illuminant.
 */
export function hexToLab(hex) {
  const clean = hex.replace('#', '').trim();
  const r8 = parseInt(clean.slice(0, 2), 16) / 255;
  const g8 = parseInt(clean.slice(2, 4), 16) / 255;
  const b8 = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const r = toLinear(r8);
  const g = toLinear(g8);
  const b = toLinear(b8);

  // sRGB to XYZ (D65)
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1.0;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;

  const f = (t) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

/**
 * Perceptual CIEDE2000 color difference between two CIELAB colors.
 */
export function deltaE2000(lab1, lab2) {
  const rad2deg = (rad) => (rad * 180) / Math.PI;
  const deg2rad = (deg) => (deg * Math.PI) / 180;

  const C1 = Math.sqrt(lab1.a * lab1.a + lab1.b * lab1.b);
  const C2 = Math.sqrt(lab2.a * lab2.a + lab2.b * lab2.b);
  const Cbar = (C1 + C2) / 2;

  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));

  const a1Prime = (1 + G) * lab1.a;
  const a2Prime = (1 + G) * lab2.a;

  const C1Prime = Math.sqrt(a1Prime * a1Prime + lab1.b * lab1.b);
  const C2Prime = Math.sqrt(a2Prime * a2Prime + lab2.b * lab2.b);

  const calcHPrime = (bVal, aPrime) => {
    if (bVal === 0 && aPrime === 0) return 0;
    const angle = rad2deg(Math.atan2(bVal, aPrime));
    return angle >= 0 ? angle : angle + 360;
  };

  const h1Prime = calcHPrime(lab1.b, a1Prime);
  const h2Prime = calcHPrime(lab2.b, a2Prime);

  const dLPrime = lab2.L - lab1.L;
  const dCPrime = C2Prime - C1Prime;

  let dhPrime = 0;
  if (C1Prime * C2Prime !== 0) {
    const diff = h2Prime - h1Prime;
    if (Math.abs(diff) <= 180) dhPrime = diff;
    else if (diff > 180) dhPrime = diff - 360;
    else dhPrime = diff + 360;
  }

  const dHPrime =
    2 * Math.sqrt(C1Prime * C2Prime) * Math.sin(deg2rad(dhPrime / 2));

  const LbarPrime = (lab1.L + lab2.L) / 2;
  const CbarPrime = (C1Prime + C2Prime) / 2;

  let hbarPrime = h1Prime + h2Prime;
  if (C1Prime * C2Prime !== 0) {
    if (Math.abs(h1Prime - h2Prime) <= 180) {
      hbarPrime = (h1Prime + h2Prime) / 2;
    } else if (h1Prime + h2Prime < 360) {
      hbarPrime = (h1Prime + h2Prime + 360) / 2;
    } else {
      hbarPrime = (h1Prime + h2Prime - 360) / 2;
    }
  }

  const T =
    1 -
    0.17 * Math.cos(deg2rad(hbarPrime - 30)) +
    0.24 * Math.cos(deg2rad(2 * hbarPrime)) +
    0.32 * Math.cos(deg2rad(3 * hbarPrime + 6)) -
    0.2 * Math.cos(deg2rad(4 * hbarPrime - 63));

  const dTheta = 30 * Math.exp(-Math.pow((hbarPrime - 275) / 25, 2));
  const CbarPrime7 = Math.pow(CbarPrime, 7);
  const RC = 2 * Math.sqrt(CbarPrime7 / (CbarPrime7 + Math.pow(25, 7)));

  const LbarMinus50Sq = Math.pow(LbarPrime - 50, 2);
  const SL = 1 + (0.015 * LbarMinus50Sq) / Math.sqrt(20 + LbarMinus50Sq);
  const SC = 1 + 0.045 * CbarPrime;
  const SH = 1 + 0.015 * CbarPrime * T;
  const RT = -Math.sin(deg2rad(2 * dTheta)) * RC;

  return Math.sqrt(
    Math.pow(dLPrime / SL, 2) +
      Math.pow(dCPrime / SC, 2) +
      Math.pow(dHPrime / SH, 2) +
      RT * (dCPrime / SC) * (dHPrime / SH)
  );
}

/**
 * Detect MAC NC/NW inverted naming system and return an accurate beginner tip.
 */
export function getMacUndertoneTip(shade) {
  if (!shade || shade.brandSlug !== 'mac-studio-fix') return null;
  const code = shade.shadeCode.toUpperCase();
  if (code.startsWith('NC')) {
    return {
      code,
      title: `MAC ${code} Naming Tip`,
      message:
        'In MAC’s inverted color wheel, NC ("Neutral Cool") actually has Warm / Yellow / Golden undertones (think "Not Cool"). We automatically match your warm-golden undertone accurately.',
    };
  }
  if (code.startsWith('NW')) {
    return {
      code,
      title: `MAC ${code} Naming Tip`,
      message:
        'In MAC’s inverted color wheel, NW ("Neutral Warm") actually has Cool / Pink / Peach undertones (think "Not Warm"). We automatically match your rosy-cool undertone accurately.',
    };
  }
  return null;
}

/**
 * Check if an undertone is clashing or olive-unsafe.
 */
function getUndertonePenalty(sourceUt, targetUt, options = {}) {
  const { lockUndertone = false, oliveSafe = false } = options;

  if (sourceUt === targetUt) return 0;

  // Hard reject incompatible cool/pink shades when Olive-Safe Mode is active
  if (oliveSafe) {
    const warmOrOlive = ['olive', 'golden', 'warm-yellow'];
    if (
      warmOrOlive.includes(sourceUt) &&
      (targetUt === 'cool-pink' || targetUt === 'peach-red')
    ) {
      return 999;
    }
  }

  // When Lock Exact Undertone is active
  if (lockUndertone) {
    // Allow golden <-> warm-yellow as close warm siblings only if needed, otherwise penalize strictly
    if (
      (sourceUt === 'warm-yellow' && targetUt === 'golden') ||
      (sourceUt === 'golden' && targetUt === 'warm-yellow')
    ) {
      return 4.5;
    }
    return 999;
  }

  // Matrix of perceptual undertone penalties
  const pair = [sourceUt, targetUt].sort().join('|');
  const penalties = {
    'cool-pink|olive': 38,
    'cool-pink|golden': 32,
    'cool-pink|warm-yellow': 30,
    'olive|peach-red': 24,
    'golden|peach-red': 16,
    'peach-red|warm-yellow': 16,
    'cool-pink|peach-red': 8,
    'cool-pink|neutral': 7,
    'neutral|peach-red': 6,
    'neutral|warm-yellow': 5.5,
    'golden|neutral': 6.5,
    'neutral|olive': 5,
    'olive|warm-yellow': 3.5,
    'golden|olive': 3.5,
    'golden|warm-yellow': 2.0,
  };

  return penalties[pair] ?? 10;
}

/**
 * Compute Oxidation Alert message if source or target formula oxidizes.
 */
export function getOxidationAlert(sourceShade, targetShade) {
  const highOrMed = (s) => s && s.oxidation && s.oxidation !== 'Low';
  if (!highOrMed(sourceShade) && !highOrMed(targetShade)) return null;

  if (targetShade?.oxidation?.startsWith('High')) {
    return `Oxidation Alert: ${targetShade.brand} dries ~0.5–1 shade deeper & warmer after 20 mins.`;
  }
  if (targetShade?.oxidation?.startsWith('Medium')) {
    return `Oxidation Note: ${targetShade.brand} dries ~0.5 shade deeper after 20 mins.`;
  }
  if (sourceShade?.oxidation?.startsWith('High')) {
    return `Formula Note: Your current ${sourceShade.brand} oxidizes strongly (+1 shade); test the target in natural light.`;
  }
  return `Formula Note: ${sourceShade.brand} oxidizes ~0.5 shade deeper on dry-down.`;
}

function buildNuanceLabel(sourceShade, targetShade, sourceLab, targetLab, concealerMode) {
  const parts = [];

  if (sourceShade.undertone === targetShade.undertone) {
    parts.push('Exact Undertone');
  } else if (
    UNDERTONE_GROUPS[sourceShade.undertone] === UNDERTONE_GROUPS[targetShade.undertone]
  ) {
    parts.push(`${UNDERTONE_LABELS[targetShade.undertone]} Leaning`);
  } else {
    parts.push(`${UNDERTONE_LABELS[targetShade.undertone]} Shift`);
  }

  const dL = targetLab.L - sourceLab.L;
  if (concealerMode === 'concealer-brightening') {
    parts.push('+1 to 1.5 Shades Brighter');
  } else if (Math.abs(dL) < 1.2) {
    parts.push('Matched Depth');
  } else if (dL > 0) {
    parts.push(`${dL > 3 ? '0.5 Shade' : 'Slightly'} Lighter`);
  } else {
    parts.push(`${dL < -3 ? '0.5 Shade' : 'Slightly'} Deeper`);
  }

  if (targetLab.b - sourceLab.b > 3.2) {
    parts.push('Slightly Warmer');
  } else if (targetLab.b - sourceLab.b < -3.2) {
    parts.push('Slightly Cooler');
  }

  return parts.slice(0, 2).join(' · ');
}

function scoreToConfidence(totalDistance) {
  // Smooth calibrated confidence curve: ΔE=0 -> 99%, ΔE=2 -> 96%, ΔE=5 -> 91%, ΔE=10 -> 82%
  const raw = Math.round(99 - totalDistance * 1.65);
  return Math.max(62, Math.min(99, raw));
}

/**
 * Main Shade Matching Engine
 * @param {object} sourceShade - Selected user shade object
 * @param {string} targetBrandSlug - Target brand slug
 * @param {Array} allShades - Master shade array
 * @param {object} options - { lockUndertone, oliveSafe, concealerMode }
 */
export function matchShade(sourceShade, targetBrandSlug, allShades, options = {}) {
  const {
    lockUndertone = false,
    oliveSafe = false,
    concealerMode = 'foundation', // 'foundation' | 'concealer-exact' | 'concealer-brightening'
  } = options;

  if (!sourceShade || !targetBrandSlug || !allShades?.length) {
    return null;
  }

  const targetCandidatesAll = allShades.filter(
    (s) => s.brandSlug === targetBrandSlug
  );
  if (!targetCandidatesAll.length) return null;

  // If concealer mode is selected and target brand is foundation-only (or vice-versa),
  // keep matching within targetBrandSlug cleanly, and also compute cross-brand concealer pairing.
  const sourceLab = hexToLab(sourceShade.hex);

  // Target CIELAB profile adjusts L* upward for Under-Eye Brightening mode
  const targetIdealLab =
    concealerMode === 'concealer-brightening'
      ? {
          L: Math.min(96, sourceLab.L + 5.5),
          a: sourceLab.a,
          b: sourceLab.b,
        }
      : sourceLab;

  const scoreCandidate = (candidate, relaxLocks = false) => {
    const candLab = hexToLab(candidate.hex);
    const de = deltaE2000(targetIdealLab, candLab);
    const penalty = getUndertonePenalty(sourceShade.undertone, candidate.undertone, {
      lockUndertone: relaxLocks ? false : lockUndertone,
      oliveSafe,
    });
    // Small depth alignment factor so depth 1-100 reinforces L*
    const idealDepth =
      concealerMode === 'concealer-brightening'
        ? Math.max(4, sourceShade.depth - 9)
        : sourceShade.depth;
    const depthDiff = Math.abs(candidate.depth - idealDepth) * 0.14;

    const totalScore = de + penalty + depthDiff;
    return {
      shade: candidate,
      lab: candLab,
      deltaE: Number(de.toFixed(1)),
      totalScore,
      rejected: penalty >= 500,
    };
  };

  let scored = targetCandidatesAll
    .map((c) => scoreCandidate(c, false))
    .filter((item) => !item.rejected);

  let lockFallbackUsed = false;
  if (!scored.length) {
    // Graceful fallback if strict lock found 0 candidates in target brand
    lockFallbackUsed = true;
    scored = targetCandidatesAll
      .map((c) => scoreCandidate(c, true))
      .filter((item) => !item.rejected);
  }

  if (!scored.length) {
    scored = targetCandidatesAll.map((c) => ({
      shade: c,
      lab: hexToLab(c.hex),
      deltaE: Number(deltaE2000(targetIdealLab, hexToLab(c.hex)).toFixed(1)),
      totalScore: deltaE2000(targetIdealLab, hexToLab(c.hex)) + 15,
      rejected: false,
    }));
  }

  scored.sort((a, b) => a.totalScore - b.totalScore);
  const best = scored[0];

  const formatResult = (item) => ({
    shade: item.shade,
    confidence: scoreToConfidence(item.totalScore),
    deltaE: item.deltaE,
    nuanceLabel: buildNuanceLabel(
      sourceShade,
      item.shade,
      sourceLab,
      item.lab,
      concealerMode
    ),
  });

  // Find Slightly Lighter backup
  const lighterPool = scored
    .slice(1)
    .filter((c) => c.shade.depth < best.shade.depth || c.lab.L > best.lab.L + 0.5)
    .sort((a, b) => a.totalScore - b.totalScore);

  // Find Slightly Deeper / Warmer backup
  const deeperPool = scored
    .slice(1)
    .filter((c) => c.shade.depth > best.shade.depth || c.lab.L < best.lab.L - 0.5)
    .sort((a, b) => a.totalScore - b.totalScore);

  const fallbackNext = scored[1] || best;
  const fallbackThird = scored[2] || fallbackNext;

  const slightlyLighterItem = lighterPool[0] || fallbackNext;
  const slightlyDeeperItem =
    deeperPool.find((d) => d.shade.id !== slightlyLighterItem.shade.id) ||
    deeperPool[0] ||
    (fallbackThird.shade.id !== slightlyLighterItem.shade.id
      ? fallbackThird
      : fallbackNext);

  // Dedicated Concealer Pairing across Concealer brands (Tarte Shape Tape & Maybelline Age Rewind)
  const concealerPool = allShades.filter((s) => s.type === 'Concealer');
  const concealerIdealLab =
    concealerMode === 'concealer-brightening'
      ? { L: Math.min(96, sourceLab.L + 5.5), a: sourceLab.a, b: sourceLab.b }
      : sourceLab;

  const concealerScored = concealerPool
    .map((c) => {
      const cLab = hexToLab(c.hex);
      const de = deltaE2000(concealerIdealLab, cLab);
      const pen = getUndertonePenalty(sourceShade.undertone, c.undertone, {
        lockUndertone: false,
        oliveSafe,
      });
      return {
        shade: c,
        lab: cLab,
        deltaE: Number(de.toFixed(1)),
        totalScore: de + pen,
      };
    })
    .sort((a, b) => a.totalScore - b.totalScore);

  const bestConcealer = concealerScored[0] || null;

  return {
    sourceShade,
    targetBrandSlug,
    concealerMode,
    lockFallbackUsed,
    bestMatch: formatResult(best),
    slightlyLighter: formatResult(slightlyLighterItem),
    slightlyDeeper: formatResult(slightlyDeeperItem),
    recommendedConcealer: bestConcealer
      ? {
          shade: bestConcealer.shade,
          confidence: scoreToConfidence(bestConcealer.totalScore),
          nuanceLabel: buildNuanceLabel(
            sourceShade,
            bestConcealer.shade,
            sourceLab,
            bestConcealer.lab,
            concealerMode === 'foundation' ? 'concealer-brightening' : concealerMode
          ),
        }
      : null,
    oxidationAlert: getOxidationAlert(sourceShade, best.shade),
    macTip: getMacUndertoneTip(sourceShade) || getMacUndertoneTip(best.shade),
  };
}

/**
 * Group master shades into unique brand metadata objects.
 */
export function getBrandsList(allShades) {
  const map = new Map();
  for (const s of allShades) {
    if (!map.has(s.brandSlug)) {
      map.set(s.brandSlug, {
        brand: s.brand,
        brandSlug: s.brandSlug,
        productLine: s.productLine,
        type: s.type,
        region: s.region,
        finish: s.finish,
        oxidation: s.oxidation,
        shadeCount: 0,
        shades: [],
      });
    }
    const entry = map.get(s.brandSlug);
    entry.shadeCount += 1;
    entry.shades.push(s);
  }
  return Array.from(map.values());
}
