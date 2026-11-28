/**
 * ChooseLove Color Engine (core/color_engine.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - Exact sRGB <-> Linear RGB <-> Oklab <-> OKLCH conversion with smooth gamut clamping
 *  - Dual contrast verification: WCAG 2.1 ratio & APCA-W3 (SAPC 0.0.98G-4g) perceptual Lc
 *  - Contrast Locker (ensureReadable) preserving hue/chroma aesthetic while guaranteeing sharp text
 *  - Poline Polar Path Infinite Palette Generator (anchored polar wheel trajectories)
 *  - Semantic Cover Role Resolver (maps any 2-7 hex palette -> full cover token system)
 *  - OKLCH Circular Crossover (0%..100% hybridize) & gentle evolutionary mutation
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function createMulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeHex(hex) {
  if (typeof hex !== 'string') return '#141414';
  // Fast charCode path for standard 7-char "#RRGGBB" (avoids trim/replace/RegExp in hot loops)
  if (hex.length === 7 && hex.charCodeAt(0) === 35) {
    let needsUpper = false;
    let valid = true;
    for (let i = 1; i < 7; i++) {
      const c = hex.charCodeAt(i);
      if ((c >= 48 && c <= 57) || (c >= 65 && c <= 70)) continue;
      if (c >= 97 && c <= 102) { needsUpper = true; continue; }
      valid = false;
      break;
    }
    if (valid) return needsUpper ? hex.toUpperCase() : hex;
  }
  let s = hex.trim().replace(/^#/, '');
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  if (!/^[0-9A-Fa-f]{6}$/.test(s)) return '#141414';
  return '#' + s.toUpperCase();
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex);
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r, g, b) {
  const f = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${f(r)}${f(g)}${f(b)}`;
}

export function hexWithAlpha(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha).toFixed(3)})`;
}

/* =========================================================================
 * sRGB <-> Linear RGB <-> Oklab <-> OKLCH
 * ========================================================================= */
function srgbToLinear(c8) {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(lin) {
  const c = clamp01(lin);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function rgbToOklch(r, g, b) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const ob = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  const C = Math.hypot(a, ob);
  let H = (Math.atan2(ob, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L: clamp01(L), C, H: C < 1e-5 ? 0 : H };
}

export function hexToOklch(hex) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToOklch(r, g, b);
}

function oklchToLinearRgbRaw(L, C, H) {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function inSrgbGamut(rgb) {
  return rgb[0] >= -0.0005 && rgb[0] <= 1.0005 && rgb[1] >= -0.0005 && rgb[1] <= 1.0005 && rgb[2] >= -0.0005 && rgb[2] <= 1.0005;
}

/** Gamut-mapped OKLCH -> Hex via binary search on chroma (preserves exact L and H) */
export function oklchToHex(L, C, H) {
  const lClamped = clamp01(L);
  const cNonNeg = Math.max(0, C);
  const hNorm = ((H % 360) + 360) % 360;

  let lin = oklchToLinearRgbRaw(lClamped, cNonNeg, hNorm);
  if (!inSrgbGamut(lin)) {
    let lo = 0;
    let hi = cNonNeg;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) * 0.5;
      const test = oklchToLinearRgbRaw(lClamped, mid, hNorm);
      if (inSrgbGamut(test)) lo = mid;
      else hi = mid;
    }
    lin = oklchToLinearRgbRaw(lClamped, lo, hNorm);
  }
  return rgbToHex(linearToSrgb(lin[0]) * 255, linearToSrgb(lin[1]) * 255, linearToSrgb(lin[2]) * 255);
}

/* =========================================================================
 * Dual Perceptual Contrast: WCAG 2.1 + APCA-W3 (SAPC 0.0.98G-4g)
 * ========================================================================= */
export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function wcagContrast(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/** APCA-W3 Lc value: positive = dark text on light bg, negative = light text on dark bg */
export function apcaContrast(textHex, bgHex) {
  const [tr, tg, tb] = hexToRgb(textHex);
  const [br, bg, bb] = hexToRgb(bgHex);

  const sRco = 0.2126729;
  const sGco = 0.7151522;
  const sBco = 0.0721750;
  const mainTRC = 2.4;

  let Ytxt = sRco * Math.pow(tr / 255, mainTRC) + sGco * Math.pow(tg / 255, mainTRC) + sBco * Math.pow(tb / 255, mainTRC);
  let Ybg = sRco * Math.pow(br / 255, mainTRC) + sGco * Math.pow(bg / 255, mainTRC) + sBco * Math.pow(bb / 255, mainTRC);

  const blkThrs = 0.022;
  const blkClmp = 1.414;
  if (Ytxt < blkThrs) Ytxt += Math.pow(blkThrs - Ytxt, blkClmp);
  if (Ybg < blkThrs) Ybg += Math.pow(blkThrs - Ybg, blkClmp);

  if (Math.abs(Ybg - Ytxt) < 0.0005) return 0;

  let SAPC = 0;
  if (Ybg > Ytxt) {
    SAPC = (Math.pow(Ybg, 0.56) - Math.pow(Ytxt, 0.57)) * 1.14;
    return SAPC < 0.1 ? 0 : (SAPC - 0.027) * 100;
  } else {
    SAPC = (Math.pow(Ybg, 0.65) - Math.pow(Ytxt, 0.62)) * 1.14;
    return SAPC > -0.1 ? 0 : (SAPC + 0.027) * 100;
  }
}

/**
 * Guarantees sharp legibility on bgHex while keeping the candidate's hue & aesthetic character.
 * Enforces BOTH APCA |Lc| >= minLc AND WCAG >= minWcag.
 */
export function ensureReadable(fgHex, bgHex, opts = {}) {
  const { minLc = 60, minWcag = 4.5 } = opts;
  const bg = normalizeHex(bgHex);
  const fg = normalizeHex(fgHex);
  const pass = (cand) => Math.abs(apcaContrast(cand, bg)) >= minLc && wcagContrast(cand, bg) >= minWcag;
  if (pass(fg)) return fg;

  const bgOklch = hexToOklch(bg);
  const fgOklch = hexToOklch(fg);
  const bgIsLight = bgOklch.L >= 0.56;

  // Try darkening if bg is light, or lightening if bg is dark, preserving hue
  const dir = bgIsLight ? -1 : 1;
  let best = fg;
  let bestScore = Math.abs(apcaContrast(fg, bg));

  for (let step = 1; step <= 24; step++) {
    const t = step / 24;
    const targetL = bgIsLight ? fgOklch.L * (1 - t) + 0.06 * t : fgOklch.L * (1 - t) + 0.98 * t;
    const targetC = fgOklch.C * (1 - t * 0.55);
    const cand = oklchToHex(clamp01(targetL), targetC, fgOklch.H);
    const lc = Math.abs(apcaContrast(cand, bg));
    if (pass(cand)) return cand;
    if (lc > bestScore) {
      bestScore = lc;
      best = cand;
    }
  }

  // Try opposite polarity if needed (e.g., midtone saturated accent surfaces)
  const darkAnchor = '#141414';
  const lightAnchor = '#F8F8F4';
  const darkLc = Math.abs(apcaContrast(darkAnchor, bg));
  const lightLc = Math.abs(apcaContrast(lightAnchor, bg));
  if (pass(darkAnchor) && darkLc >= lightLc) return darkAnchor;
  if (pass(lightAnchor)) return lightAnchor;
  return darkLc >= lightLc ? darkAnchor : lightAnchor;
}

/* =========================================================================
 * Poline Polar Path Infinite Palette Generator (inspired by meodai/poline)
 * ========================================================================= */
const POLINE_EASINGS = {
  linear: (t) => t,
  sinusoidal: (t) => Math.sin((t * Math.PI) / 2),
  exponential: (t) => t * t,
  quadratic: (t) => t * t * t,
  smoothStep: (t) => t * t * (3 - 2 * t),
  arc: (t) => 1 - Math.sqrt(Math.max(0, 1 - t)),
};
const POLINE_EASING_KEYS = Object.keys(POLINE_EASINGS);

function hslToPolarPoint(h, s, l, inverted = false) {
  const rad = (h * Math.PI) / 180;
  const dist = (inverted ? 1 - l : l) * 0.5;
  return [0.5 + dist * Math.cos(rad), 0.5 + dist * Math.sin(rad), s];
}

function polarPointToHsl(x, y, z, inverted = false) {
  const dx = x - 0.5;
  const dy = y - 0.5;
  const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
  const dist = Math.min(0.5, Math.hypot(dx, dy));
  const l = dist / 0.5;
  return [deg, clamp01(z), clamp01(inverted ? 1 - l : l)];
}

function hslToHexExact(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

/**
 * Generates an infinitely varied harmonic 5-color palette by sampling a curved trajectory
 * through polar HSL/OKLCH space (Poline algorithm).
 */
export function generatePolinePalette(opts = {}) {
  const seed = opts.seed ?? 1337;
  const rng = createMulberry32(seed);
  const numPoints = opts.numPoints ?? 5;
  const darkMode = opts.darkMode ?? rng() < 0.34;
  const inverted = opts.invertedLightness ?? rng() < 0.5;

  const h1 = opts.startHue ?? rng() * 360;
  const hueSpan = 75 + rng() * 195;
  const h2 = (h1 + hueSpan) % 360;

  const p1 = hslToPolarPoint(h1, 0.35 + rng() * 0.55, darkMode ? 0.1 + rng() * 0.12 : 0.88 + rng() * 0.09, inverted);
  const p2 = hslToPolarPoint(h2, 0.45 + rng() * 0.5, darkMode ? 0.65 + rng() * 0.22 : 0.32 + rng() * 0.25, inverted);

  const fx = POLINE_EASINGS[opts.easingX || POLINE_EASING_KEYS[Math.floor(rng() * POLINE_EASING_KEYS.length)]];
  const fy = POLINE_EASINGS[opts.easingY || POLINE_EASING_KEYS[Math.floor(rng() * POLINE_EASING_KEYS.length)]];
  const fz = POLINE_EASINGS[opts.easingZ || POLINE_EASING_KEYS[Math.floor(rng() * POLINE_EASING_KEYS.length)]];

  const hex = [];
  for (let i = 0; i < numPoints; i++) {
    const t = numPoints === 1 ? 0.5 : i / (numPoints - 1);
    const x = (1 - fx(t)) * p1[0] + fx(t) * p2[0];
    const y = (1 - fy(t)) * p1[1] + fy(t) * p2[1];
    const z = (1 - fz(t)) * p1[2] + fz(t) * p2[2];
    const [hh, ss, ll] = polarPointToHsl(x, y, z, inverted);
    hex.push(hslToHexExact(hh, ss, ll));
  }

  return {
    id: `poline-${seed >>> 0}`,
    n: `Poline 极坐标谐色 #${(seed >>> 0) % 9999}`,
    c: 'poline',
    hex,
  };
}

/* =========================================================================
 * Semantic Cover Role Resolver (maps ANY palette -> crisp, legible cover tokens)
 * ========================================================================= */
export function shiftOklch(hex, dL = 0, dC = 0, dH = 0) {
  const o = hexToOklch(hex);
  return oklchToHex(clamp01(o.L + dL), Math.max(0, o.C + dC), (o.H + dH + 360) % 360);
}

export function mixOklch(hexA, hexB, t) {
  const a = hexToOklch(hexA);
  const b = hexToOklch(hexB);
  const u = clamp01(t);
  const mL = a.L * (1 - u) + b.L * u;
  // Near-achromatic transition: interpolate linearly in Oklab Cartesian (a, b) so tinted grays
  // and neutral endpoints smoothly traverse C=0 with zero hue-snap discontinuity
  if (a.C < 0.015 || b.C < 0.015) {
    const aC = a.C < 1e-5 ? 0 : a.C;
    const bC = b.C < 1e-5 ? 0 : b.C;
    const radA = (a.H * Math.PI) / 180;
    const radB = (b.H * Math.PI) / 180;
    const ca = aC * Math.cos(radA) * (1 - u) + bC * Math.cos(radB) * u;
    const cb = aC * Math.sin(radA) * (1 - u) + bC * Math.sin(radB) * u;
    const mC = Math.hypot(ca, cb);
    const mH = mC < 1e-5 ? 0 : ((Math.atan2(cb, ca) * 180) / Math.PI + 360) % 360;
    return oklchToHex(mL, mC, mH);
  }
  let dh = b.H - a.H;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  const h = (a.H + dh * u + 360) % 360;
  return oklchToHex(mL, a.C * (1 - u) + b.C * u, h);
}

/**
 * Circular angular difference between two OKLCH hues in degrees [0, 180].
 */
export function hueDiff(h1, h2) {
  const d = Math.abs((((h1 - h2) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

/**
 * Thumbnail-size-aware APCA Lc threshold (A4):
 * Converts 540px logical font height -> 180px feed thumbnail height (1/3 scale).
 *  - h180 >= 24px (logical >= 72px) -> Lc 45
 *  - h180 16..24px (logical 48..72px) -> Lc 60
 *  - h180 < 16px  (logical < 48px)  -> Lc 75
 * `pop` mode adds +15 Lc for high-CTR punch.
 */
export function apcaThresholdForSize(logicalPx = 48, colorMode = 'print') {
  const h180 = Number(logicalPx) / 3;
  const base = h180 >= 24 ? 45 : h180 >= 16 ? 60 : 75;
  return colorMode === 'pop' ? Math.min(88, base + 15) : base;
}

/**
 * Hue-tinted ink search along OKLCH lightness (A4):
 * Preserves the hue of the palette's darkest color with subtle chroma <= 0.08
 * so ink reads as deep ultramarine / forest ink instead of dead neutral black.
 */
export function tintedInk(paletteDarkestHex, bgHex, minLc = 60, opts = {}) {
  const bg = normalizeHex(bgHex);
  const src = normalizeHex(paletteDarkestHex || '#141414');
  const { C, H } = hexToOklch(src);
  const c = Math.min(C, 0.08);
  const bgL = hexToOklch(bg).L;
  const minWcag = opts.minWcag ?? 3.5;

  const tryDir = (dir, darkFloor = 0.13) => {
    let lo = bgL;
    let hi = dir < 0 ? darkFloor : 0.985;
    let best = oklchToHex(hi, c, H);
    let bestLc = Math.abs(apcaContrast(best, bg));
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) * 0.5;
      const cand = oklchToHex(mid, c, H);
      const lc = Math.abs(apcaContrast(cand, bg));
      const wc = wcagContrast(cand, bg);
      if (lc >= minLc && wc >= minWcag) {
        best = cand;
        bestLc = lc;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return { hex: best, lc: bestLc, wc: wcagContrast(best, bg) };
  };

  // Prefer natural polarity with clean RGB hue resolution (L >= 0.13) before going deeper
  const primaryDir = bgL > 0.52 ? -1 : 1;
  const p1 = tryDir(primaryDir, 0.13);
  if (p1.lc >= minLc && p1.wc >= minWcag) return p1.hex;
  const p2 = tryDir(primaryDir, 0.07);
  if (p2.lc >= minLc && p2.wc >= minWcag) return p2.hex;

  const alt = tryDir(-primaryDir, 0.11);
  if (alt.lc >= minLc && alt.wc >= minWcag) return alt.hex;

  // Fallback preserving exact hue H
  const extDark = oklchToHex(0.10, Math.min(c, 0.05), H);
  const extLight = oklchToHex(0.985, Math.min(c, 0.03), H);
  const dLc = Math.abs(apcaContrast(extDark, bg));
  const lLc = Math.abs(apcaContrast(extLight, bg));
  return dLc >= lLc ? extDark : extLight;
}

/**
 * Ensures a background or surface color isn't trapped in the mid-tone contrast dead zone
 * where neither dark nor light ink can reach required thumbnail APCA contrast.
 * Gently shifts L while preserving exact source hue H.
 */
function ensureContrastHeadroom(hex, isDark, minLc) {
  const darkLc = Math.abs(apcaContrast('#121212', hex));
  const lightLc = Math.abs(apcaContrast('#FAFAFA', hex));
  if (Math.max(darkLc, lightLc) >= minLc + 3) return hex;
  const o = hexToOklch(hex);
  const dir = isDark ? -1 : 1;
  for (let step = 1; step <= 18; step++) {
    const L = clamp01(o.L + dir * step * 0.025);
    const C = o.C * (1 - step * 0.025);
    const cand = oklchToHex(L, C, o.H);
    const dL = Math.abs(apcaContrast('#121212', cand));
    const lL = Math.abs(apcaContrast('#FAFAFA', cand));
    if (Math.max(dL, lL) >= minLc + 4) return cand;
  }
  return oklchToHex(isDark ? 0.18 : 0.90, Math.min(o.C, 0.05), o.H);
}

const PRINT_COLLECTIONS = new Set(['wada', 'chinese', 'wes', 'poetic', 'ghibli']);

/**
 * Resolves a palette entry ({ id, n, c, hex: [...] }) into semantic roles for rendering.
 * Upgraded (A4):
 *  - True chromatic color count (C > 0.05): NEVER synthesizes foreign hues for 2-3 color palettes;
 *    missing accent slots derive same-hue variations (L +/- 0.12, C * 0.6).
 *  - Itten quantity harmony (60-30-10): area weight A_i = 1 / (C_i + 0.02).
 *  - Dual contrast modes: `print` (tinted album surface, softer contrast) vs `pop` (crisp card + +15 Lc).
 *  - Size-aware APCA contrast tiers & hue-tinted ink.
 *  - Same-hue 3-layer Paper-Cut AO shadow tokens (shadowContact / shadowKey / shadowAmbient).
 */
export function resolveSemanticPalette(paletteEntry, opts = {}) {
  const rawList = (paletteEntry?.hex || ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#141414']).map(normalizeHex);
  const analyzed = rawList.map((hex, idx) => {
    const ok = hexToOklch(hex);
    return { hex, idx, ...ok, areaWeight: 1 / (ok.C + 0.02) };
  });

  const colTag = paletteEntry?.c || paletteEntry?.collection || 'custom';
  const colorMode = (opts.colorMode && opts.colorMode !== 'auto')
    ? opts.colorMode
    : PRINT_COLLECTIONS.has(colTag)
      ? 'print'
      : 'pop';

  const byL = [...analyzed].sort((a, b) => a.L - b.L);
  const darkest = byL[0];
  const lightest = byL[byL.length - 1];
  const first = analyzed[0];

  // Decide dark vs light mode respecting palette intent unless forced
  const isDark = opts.forceDark !== undefined ? Boolean(opts.forceDark) : first.L < 0.42;

  // Itten Quantity Harmony: choose bg with highest area weight A_i at matching lightness extreme
  let bg = first.hex;
  if (isDark) {
    const darkCands = analyzed.filter((c) => c.L <= 0.34).sort((a, b) => b.areaWeight - a.areaWeight);
    if (first.L <= 0.32 && first.C <= 0.08) bg = first.hex;
    else if (darkCands.length) bg = darkCands[0].hex;
    else bg = darkest.L <= 0.34 ? darkest.hex : oklchToHex(0.16, Math.min(0.06, darkest.C), darkest.H);
  } else {
    const lightCands = analyzed.filter((c) => c.L >= 0.72).sort((a, b) => b.areaWeight - a.areaWeight);
    if (first.L >= 0.72 && (colorMode === 'pop' || first.areaWeight >= (lightCands[0]?.areaWeight || 0) * 0.65)) {
      bg = first.hex;
    } else if (lightCands.length) {
      bg = lightCands[0].hex;
    } else if (lightest.L >= 0.76) {
      bg = lightest.hex;
    } else {
      bg = oklchToHex(0.95, Math.min(0.035, lightest.C), lightest.H);
    }
  }

  // Size-aware APCA contrast thresholds
  const lcHeadline = apcaThresholdForSize(56, colorMode); // h180 ~ 18.7px -> 60 print / 75 pop
  const lcLabel = apcaThresholdForSize(36, colorMode);    // h180 = 12px   -> 75 print / 88 pop
  const lcBigNum = apcaThresholdForSize(96, colorMode);   // h180 = 32px   -> 45 print / 60 pop

  // Ensure bg and surface have enough luminance headroom to support thumbnail contrast cleanly
  bg = ensureContrastHeadroom(bg, isDark, Math.min(62, lcHeadline));
  const bgO = hexToOklch(bg);

  // Surface selection: print mode uses same-hue gentle tint (eliminates white-card disease);
  // pop mode preserves high-contrast crisp white card in light mode.
  let surface;
  if (isDark) {
    const midDark = byL.find((c) => c.hex !== bg && c.L > bgO.L + 0.05 && c.L < 0.36 && c.C < 0.1);
    surface = midDark
      ? midDark.hex
      : oklchToHex(clamp01(bgO.L + 0.07), Math.min(0.05, bgO.C * 0.65 + 0.008), bgO.H);
  } else if (colorMode === 'print') {
    const secondSurface = analyzed
      .filter((c) => c.hex !== bg && c.L >= 0.78 && Math.abs(c.L - bgO.L) >= 0.04 && c.C <= 0.08)
      .sort((a, b) => b.areaWeight - a.areaWeight)[0];
    if (secondSurface) {
      surface = secondSurface.hex;
    } else {
      const targetL = bgO.L > 0.93 ? clamp01(bgO.L - 0.035) : clamp01(bgO.L + 0.05);
      surface = oklchToHex(targetL, bgO.C * 0.35, bgO.H);
    }
  } else {
    surface = bgO.L > 0.94 && bgO.C < 0.03 ? '#FFFFFF' : bgO.C > 0.05 ? '#FFFFFF' : oklchToHex(0.99, 0.006, bgO.H);
  }
  surface = ensureContrastHeadroom(surface, isDark, Math.min(62, lcHeadline));

  // True chromatic colors (C > 0.05), ordered by Itten area weight ascending (smallest area = highest chroma first)
  const allChromatic = analyzed.filter((c) => c.C > 0.05).sort((a, b) => a.areaWeight - b.areaWeight);
  const chromaticNonBg = allChromatic.filter((c) => c.hex !== bg);
  const chromaticPool = chromaticNonBg.length > 0 ? chromaticNonBg : allChromatic;
  const trueChromaticCount = allChromatic.length;
  const accentSlotCount = Math.min(trueChromaticCount, 3);

  const accents = [];
  for (const c of chromaticPool) {
    if (accents.includes(c.hex)) continue;
    accents.push(c.hex);
    if (accents.length === 3) break;
  }

  // If still fewer than 3 slots, derive strictly SAME-HUE variations (L +/- 0.12, C * 0.6) — NEVER invent foreign hues!
  const anchorHex = accents[0] || analyzed.find((c) => c.hex !== bg)?.hex || bg;
  const anchorO = hexToOklch(anchorHex);
  const sameHueVariants = [
    oklchToHex(clamp01(anchorO.L + (anchorO.L > 0.56 ? -0.12 : 0.12)), anchorO.C * 0.6, anchorO.H),
    oklchToHex(clamp01(anchorO.L + (anchorO.L > 0.56 ? 0.12 : -0.12)), anchorO.C * 0.6, anchorO.H),
    oklchToHex(clamp01(anchorO.L + (anchorO.L > 0.56 ? -0.22 : 0.22)), anchorO.C * 0.45, anchorO.H),
  ];
  let vIdx = 0;
  while (accents.length < 3) {
    accents.push(sameHueVariants[vIdx % sameHueVariants.length]);
    vIdx += 1;
  }

  const accent1 = accents[0];
  const accent2 = accents[1];
  const accent3 = accents[2];

  // Hue-tinted ink (preserving darkest color hue)
  const ink = tintedInk(darkest.hex, bg, lcHeadline, { minWcag: 4.5 });
  const surfaceInk = tintedInk(darkest.hex, surface, lcHeadline, { minWcag: 4.5 });
  const labelInk = tintedInk(darkest.hex, bg, lcLabel, { minWcag: 4.5 });
  const surfaceLabelInk = tintedInk(darkest.hex, surface, lcLabel, { minWcag: 4.5 });

  const mutedInk = ensureReadable(mixOklch(ink, bg, 0.28), bg, { minLc: Math.min(60, lcHeadline - 6), minWcag: 3.6 });
  const surfaceMutedInk = ensureReadable(mixOklch(surfaceInk, surface, 0.28), surface, { minLc: Math.min(60, lcHeadline - 6), minWcag: 3.6 });

  const onAccent1 = tintedInk(darkest.hex, accent1, Math.min(lcHeadline, 68), { minWcag: 4.2 });
  const onAccent2 = tintedInk(darkest.hex, accent2, Math.min(lcHeadline, 68), { minWcag: 4.2 });
  const onAccent3 = tintedInk(darkest.hex, accent3, Math.min(lcHeadline, 68), { minWcag: 4.2 });

  const surfaceAlt = isDark
    ? oklchToHex(clamp01(hexToOklch(surface).L + 0.06), Math.min(0.05, bgO.C + 0.01), bgO.H)
    : mixOklch(surface, bg, 0.45);

  const border = isDark ? mixOklch(accent1, '#FFFFFF', 0.35) : tintedInk(darkest.hex, bg, 55, { minWcag: 3.8 });
  const shadow = isDark ? '#050608' : tintedInk(darkest.hex, '#FFFFFF', 75, { minWcag: 6 });

  // B4 Technique 4: Same-hue 3-layer Paper-Cut Ambient Occlusion shadows (never muddy neutral black!)
  const aoHue = bgO.C > 0.015 ? bgO.H : darkest.H;
  const aoC = Math.min(0.09, Math.max(0.015, bgO.C * 0.75));
  const shadowContact = hexWithAlpha(oklchToHex(Math.max(0.10, bgO.L - 0.36), aoC, aoHue), isDark ? 0.56 : 0.28);
  const shadowKey = hexWithAlpha(oklchToHex(Math.max(0.14, bgO.L - 0.28), aoC * 0.85, aoHue), isDark ? 0.44 : 0.19);
  const shadowAmbient = hexWithAlpha(oklchToHex(Math.max(0.18, bgO.L - 0.20), aoC * 0.70, aoHue), isDark ? 0.34 : 0.12);

  const inkOnBgLc = Number(Math.abs(apcaContrast(ink, bg)).toFixed(1));
  const inkOnBgWcag = Number(wcagContrast(ink, bg).toFixed(2));
  const inkOnSurfaceLc = Number(Math.abs(apcaContrast(surfaceInk, surface)).toFixed(1));
  const inkOnSurfaceWcag = Number(wcagContrast(surfaceInk, surface).toFixed(2));
  const labelOnBgLc = Number(Math.abs(apcaContrast(labelInk, bg)).toFixed(1));

  return {
    id: paletteEntry?.id || 'custom',
    name: paletteEntry?.n || paletteEntry?.name || 'Custom Palette',
    collection: colTag,
    colorMode,
    trueChromaticCount,
    accentSlotCount,
    isDark,
    bg,
    surface,
    surfaceAlt,
    ink,
    surfaceInk,
    labelInk,
    surfaceLabelInk,
    mutedInk,
    surfaceMutedInk,
    accent1,
    accent2,
    accent3,
    onAccent1,
    onAccent2,
    onAccent3,
    border,
    shadow,
    shadowContact,
    shadowKey,
    shadowAmbient,
    rawHex: rawList,
    contrastAudit: {
      colorMode,
      lcHeadlineReq: lcHeadline,
      lcLabelReq: lcLabel,
      lcBigNumReq: lcBigNum,
      inkOnBgLc,
      inkOnBgWcag,
      inkOnSurfaceLc,
      inkOnSurfaceWcag,
      labelOnBgLc,
      thumbnailPass: inkOnBgLc >= Math.min(60, lcHeadline) && inkOnSurfaceLc >= Math.min(60, lcHeadline),
    },
  };
}

/** Smooth 0%..100% OKLCH palette hybridization */
export function blendPalettesOklch(palA, palB, t = 0.5) {
  const hexA = (palA?.hex || palA?.rawHex || ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#141414']).map(normalizeHex);
  const hexB = (palB?.hex || palB?.rawHex || ['#F4EFE4', '#F6C927', '#22459C', '#192C68', '#E9DFC9']).map(normalizeHex);
  const len = Math.max(hexA.length, hexB.length);
  const out = [];
  for (let i = 0; i < len; i++) {
    out.push(mixOklch(hexA[i % hexA.length], hexB[i % hexB.length], t));
  }
  return {
    id: `hybrid-${Math.round(t * 100)}`,
    n: `混血色板 ${Math.round((1 - t) * 100)}/${Math.round(t * 100)}`,
    c: 'hybrid',
    hex: out,
  };
}

/** Gentle evolutionary mutation in OKLCH space */
export function mutatePaletteOklch(paletteEntry, rng, strength = 0.18) {
  const list = (paletteEntry?.hex || paletteEntry?.rawHex || ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#141414']).map(normalizeHex);
  const hueShift = (rng() - 0.5) * 60 * strength;
  const chromaScale = 1 + (rng() - 0.5) * 0.45 * strength;
  const lightShift = (rng() - 0.5) * 0.12 * strength;

  const mutated = list.map((hex, idx) => {
    const o = hexToOklch(hex);
    const dL = idx === 0 ? lightShift * 0.45 : lightShift;
    return oklchToHex(clamp01(o.L + dL), clamp(o.C * chromaScale, 0, 0.34), (o.H + hueShift + 360) % 360);
  });

  return {
    id: `${paletteEntry?.id || 'pal'}-m${Math.floor(rng() * 999)}`,
    n: `${paletteEntry?.n || paletteEntry?.name || 'Custom'} · 变异`,
    c: paletteEntry?.c || 'mutated',
    hex: mutated,
  };
}

const _palFeatCache = new Map();
const _palFeatWeak = new WeakMap();

/** Extracts continuous color descriptors for the 12D aesthetic latent vector (cached for sub-ms loops) */
export function paletteColorFeatures(paletteEntry) {
  const raw = paletteEntry?.hex || paletteEntry?.rawHex || ['#F4F4F0', '#FFC900', '#141414'];
  const weakHit = _palFeatWeak.get(raw);
  if (weakHit) return weakHit;
  const key = raw.join(',');
  const cached = _palFeatCache.get(key);
  if (cached) {
    _palFeatWeak.set(raw, cached);
    return cached;
  }

  const list = raw.map(normalizeHex);
  const oks = list.map(hexToOklch);
  const bgL = oks[0].L;
  const avgC = oks.reduce((s, o) => s + o.C, 0) / oks.length;
  const maxC = Math.max(...oks.map((o) => o.C));

  // Warmth: red/orange/yellow (H in 0..105 or 330..360) vs cyan/blue/indigo (H in 175..285)
  let warmSum = 0;
  let weightSum = 0.001;
  for (const o of oks) {
    const rad = ((o.H - 45) * Math.PI) / 180;
    const w = 0.2 + o.C * 4;
    // Smooth near-gray chroma gate removes polar hue singularity at C -> 0 without attenuating chromatic warmth
    const gate = Math.min(1, o.C / 0.04);
    warmSum += Math.cos(rad) * w * gate;
    weightSum += w;
  }

  const res = {
    warmth: clamp(warmSum / weightSum, -1, 1),
    saturation: clamp((avgC * 5.2 + maxC * 2.2) - 0.78, -1, 1),
    darkness: clamp((0.55 - bgL) * 2.2, -1, 1),
  };
  if (_palFeatCache.size > 4096) _palFeatCache.clear();
  _palFeatCache.set(key, res);
  _palFeatWeak.set(raw, res);
  return res;
}
