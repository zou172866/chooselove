/**
 * ChooseLove Aesthetic Genome, 12D Latent Embedding, Shortcodes & DESIGN.md Exporter
 * (core/genome.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - Canonical 12-Dimensional Continuous Aesthetic Latent Space ([-1, 1]^12)
 *    with fixed 1.0 normalization denominator & smooth tanh radius curve (A1.3)
 *  - Harmony-prior temperature-aware random genome sampling (B2)
 *  - Art placement gene (`auto | window | golden | band | field`) & colorMode gene (`auto | print | pop`)
 *  - Lossless UTF-8-safe Base64URL `--sref` (single cover) & `--p` (taste profile) shortcodes
 *  - Design Tokens (CSS Variables) & AI-readable `DESIGN.md` Aesthetic Constitution generator
 */

import {
  createMulberry32,
  generatePolinePalette,
  paletteColorFeatures,
  resolveSemanticPalette,
} from './color_engine.mjs';
import { FONT_PERSONALITIES, TYPO_MODES, getFontPersonality } from './typography.mjs';
import { MATERIAL_SKINS, MATERIAL_SKIN_MAP, ANNOTATION_STYLES } from './rough_riso.mjs';
import { listArtLayers, getArtLayer } from './generative_art.mjs';
import {
  ALL_ARCHETYPES,
  getArchetype,
  listArchetypesByFamily,
  listArchetypesByGrammar,
  listArchetypesByTopology,
} from './archetypes/index.mjs';
import { evaluateHarmony, harmonyAcceptProb } from './harmony.mjs';
import { randomSynthArchetypeId, sampleDirectorCutSynthId } from './layout_synthesizer.mjs';
import {
  randomLayoutCatalogId,
  isLayoutCatalogId,
  decodeLayoutCatalogId,
  LAYOUT_ZONES,
  LAYOUT_HEADLINES,
} from './layout_catalog.mjs';

export const APP_VERSION = '2.0.0';

export const LATENT_DIMS = [
  { key: 'minimalism', label: '极简留白', low: '高密丰富', high: '克制留白' },
  { key: 'warmth', label: '冷暖色温', low: '冷峻科技', high: '温暖松弛' },
  { key: 'saturation', label: '色彩饱和', low: '莫兰迪低饱', high: '高饱撞色' },
  { key: 'darkness', label: '明暗基调', low: '明亮通透', high: '暗夜深邃' },
  { key: 'retro', label: '复古怀旧', low: '当代先锋', high: '复古胶片' },
  { key: 'tech', label: '硬核科技', low: '人文手作', high: '极客硬件' },
  { key: 'organic', label: '手绘有机', low: '精密锐利', high: '手绘自然' },
  { key: 'symmetry', label: '秩序对称', low: '自由斜切', high: '古典对称' },
  { key: 'drama', label: '戏剧冲力', low: '柔和舒缓', high: '高张力强钩' },
  { key: 'eastern', label: '东方诗意', low: '欧美现代', high: '国风侘寂' },
  { key: 'tactile', label: '材质拟物', low: '扁平纯粹', high: '触感器物' },
  { key: 'geometric', label: '几何抽象', low: '意象叙事', high: '理性几何' },
];

export const ART_PLACEMENTS = [
  { id: 'auto', name: '构图自适应' },
  { id: 'window', name: '字形视窗裁切 (G7)' },
  { id: 'golden', name: '0.382 黄金主体区' },
  { id: 'band', name: '标题下方色带' },
  { id: 'field', name: '轻透全底纹 (<=25%)' },
];

export const COLOR_MODES = ['auto', 'print', 'pop'];

export const DIM_COUNT = LATENT_DIMS.length;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function createGenome(partial = {}) {
  const seed = Number.isFinite(partial.seed) ? (partial.seed >>> 0) : 1337;
  const archetypeId = partial.archetypeId || ALL_ARCHETYPES[0].id;
  const skinId = partial.skinId || 'matte-clean';
  const artLayerId = partial.artLayerId || 'clean-none';
  const artPlacement = ART_PLACEMENTS.some((p) => p.id === partial.artPlacement) ? partial.artPlacement : 'auto';
  const colorMode = COLOR_MODES.includes(partial.colorMode) ? partial.colorMode : 'auto';
  const fontId = partial.fontId || 'source-sans';
  const typoMode = partial.typoMode || 'classic-horizontal';
  const annotation = partial.annotation || 'pill-hard';
  const palette = partial.palette || {
    id: 'gumroad-macaron',
    n: '新粗野马卡龙 · 方案A',
    c: 'candy',
    hex: ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#141414'],
  };

  return {
    v: 1,
    seed,
    archetypeId,
    skinId,
    skinIntensity: clamp(Number(partial.skinIntensity ?? 0.72), 0.15, 1),
    artLayerId,
    artOpacity: clamp(Number(partial.artOpacity ?? 0.62), 0.15, 1),
    artPlacement,
    colorMode,
    palette: {
      id: palette.id || 'custom',
      n: palette.n || palette.name || 'Custom',
      c: palette.c || palette.collection || 'custom',
      hex: Array.isArray(palette.hex) && palette.hex.length >= 2
        ? palette.hex
        : ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#141414'],
    },
    forceDark: partial.forceDark === undefined ? undefined : Boolean(partial.forceDark),
    fontId,
    typoMode,
    annotation,
    density: clamp(Number(partial.density ?? 0.5), 0, 1),
    strokeWidth: clamp(Number(partial.strokeWidth ?? 3.2), 1.5, 4.8),
    radius: clamp(Number(partial.radius ?? 16), 0, 32),
  };
}

const CURATED_COLS = new Set(['candy', 'ghibli', 'wes', 'geek', 'poetic', 'chinese', 'daisy', 'wada']);
const _palPoolCache = new WeakMap();
function getPalettePools(palettes) {
  let cached = _palPoolCache.get(palettes);
  if (cached && cached.len === palettes.length) return cached;
  const curated = palettes.filter((p) => CURATED_COLS.has(p.c));
  const byCol = new Map();
  for (const p of palettes) {
    let arr = byCol.get(p.c);
    if (!arr) { arr = []; byCol.set(p.c, arr); }
    arr.push(p);
  }
  cached = { len: palettes.length, curated, byCol };
  _palPoolCache.set(palettes, cached);
  return cached;
}

function drawRawGenome(palettes, rng, seed, opts = {}) {
  const constraints = opts.constraints || {};
  const hasBlocks =
    constraints.blockedArchetypes?.length ||
    constraints.blockedFamilies?.length ||
    constraints.blockedSkins?.length ||
    constraints.blockedArts?.length;

  // Optional v2.0 311,040 Pure-Structural Cover Layout Catalog & v1.1 Infinite Synthesizer sampling
  const catalogRate = opts.catalogRate ?? constraints.catalogRate ?? 0;
  const synthRate = opts.synthRate ?? constraints.synthRate ?? 0;
  let archId;
  if (!constraints.lockedArchetype && !constraints.lockedFamily && (catalogRate > 0 || synthRate > 0)) {
    const roll = rng();
    if (catalogRate > 0 && roll < catalogRate) {
      archId = randomLayoutCatalogId(rng, {
        lockedTopology: constraints.lockedTopology,
        preferGrammar: opts.preferGrammar,
        favoritesOnly: constraints.favoritesOnly,
      });
    } else if (synthRate > 0 && roll < catalogRate + synthRate) {
      archId = constraints.directorCut
        ? sampleDirectorCutSynthId(rng, { lockedTopology: constraints.lockedTopology })
        : randomSynthArchetypeId(rng, { lockedTopology: constraints.lockedTopology });
    }
  }
  if (!archId) {
    // Filter archetypes using O(1) pre-indexed pools when no blocklists are active
    let archPool;
    if (constraints.lockedArchetype) {
      const locked = getArchetype(constraints.lockedArchetype);
      archPool = locked ? [locked] : ALL_ARCHETYPES;
    } else if (!hasBlocks) {
      if (constraints.lockedTopology) {
        archPool = listArchetypesByTopology(constraints.lockedTopology);
      } else if (constraints.lockedFamily) {
        archPool = listArchetypesByFamily(constraints.lockedFamily);
      } else if (opts.preferGrammar) {
        archPool = listArchetypesByGrammar(opts.preferGrammar);
      } else if (opts.preferFamily) {
        archPool = listArchetypesByFamily(opts.preferFamily);
      } else {
        archPool = ALL_ARCHETYPES;
      }
    } else {
      archPool = ALL_ARCHETYPES.filter(
        (a) => !constraints.blockedArchetypes?.includes(a.id) && !constraints.blockedFamilies?.includes(a.family)
      );
      if (constraints.lockedTopology) {
        const byT = archPool.filter((a) => (a.topology || 'top-title') === constraints.lockedTopology);
        if (byT.length) archPool = byT;
      } else if (constraints.lockedFamily) {
        const fam = archPool.filter((a) => a.family === constraints.lockedFamily);
        if (fam.length) archPool = fam;
      } else if (opts.preferGrammar) {
        const byG = archPool.filter((a) => a.grammar === opts.preferGrammar);
        if (byG.length) archPool = byG;
      } else if (opts.preferFamily) {
        const fam = archPool.filter((a) => a.family === opts.preferFamily);
        if (fam.length) archPool = fam;
      }
    }
    if (!archPool.length) archPool = ALL_ARCHETYPES;
    archId = archPool[Math.floor(rng() * archPool.length)].id;
  }

  // Filter skins
  let skinPool = constraints.blockedSkins?.length
    ? MATERIAL_SKINS.filter((s) => !constraints.blockedSkins.includes(s.id))
    : MATERIAL_SKINS;
  if (constraints.lockedSkin) skinPool = [MATERIAL_SKIN_MAP.get(constraints.lockedSkin) || MATERIAL_SKINS[0]];
  if (!skinPool.length) skinPool = MATERIAL_SKINS;
  const skin = rng() < 0.30 && !constraints.lockedSkin ? MATERIAL_SKINS[0] : skinPool[Math.floor(rng() * skinPool.length)];

  // Filter art layers
  const allArts = listArtLayers();
  let artPool = constraints.blockedArts?.length
    ? allArts.filter((a) => !constraints.blockedArts.includes(a.id))
    : allArts;
  if (constraints.lockedArt) artPool = [getArtLayer(constraints.lockedArt)];
  if (!artPool.length) artPool = allArts;
  const art = artPool[Math.floor(rng() * artPool.length)];

  // Palette selection using cached pools (zero per-draw O(1633) scans!)
  let palette;
  if (constraints.lockedPalette) {
    palette = constraints.lockedPalette;
  } else if (!Array.isArray(palettes) || palettes.length === 0 || rng() < 0.12) {
    palette = generatePolinePalette({ seed: seed + 13 });
  } else {
    const pools = getPalettePools(palettes);
    if (constraints.lockedCollection) {
      const sub = pools.byCol.get(constraints.lockedCollection);
      const pool = sub?.length ? sub : palettes;
      palette = pool[Math.floor(rng() * pool.length)];
    } else {
      const pool = rng() < 0.58 && pools.curated.length ? pools.curated : palettes;
      palette = pool[Math.floor(rng() * pool.length)];
    }
  }

  const font = constraints.lockedFont
    ? getFontPersonality(constraints.lockedFont)
    : FONT_PERSONALITIES[Math.floor(rng() * FONT_PERSONALITIES.length)];
  const typo = TYPO_MODES[Math.floor(rng() * TYPO_MODES.length)];
  const anno = ANNOTATION_STYLES[Math.floor(rng() * ANNOTATION_STYLES.length)];

  // Art placement gene distribution
  const pRoll = rng();
  const artPlacement = pRoll < 0.62 ? 'auto'
    : pRoll < 0.75 ? 'golden'
      : pRoll < 0.86 ? 'band'
        : pRoll < 0.94 ? 'field'
          : 'window';

  return createGenome({
    seed,
    archetypeId: archId,
    skinId: skin.id,
    skinIntensity: 0.45 + rng() * 0.45,
    artLayerId: art.id,
    artOpacity: 0.35 + rng() * 0.5,
    artPlacement,
    colorMode: 'auto',
    palette,
    fontId: font.id,
    typoMode: rng() < 0.62 ? 'classic-horizontal' : typo.id,
    annotation: anno.id,
    density: 0.2 + rng() * 0.65,
    strokeWidth: 2.0 + rng() * 2.2,
    radius: Math.round(rng() * 24),
  });
}

/**
 * Generates a random genome optionally filtered by the Soft Aesthetic Harmony Prior (B2).
 *  - Default exploration temperature: T = 0.35 (suppresses conf >= 2 clashes to < 5%).
 *  - Hybridizer temperature: T = 1.5 (welcomes bold single-axis high-hybrids).
 *  - Pass `harmonyTemp: Infinity` to sample raw unguided uniform combinations.
 */
export function randomGenome(palettes, opts = {}) {
  const seed = opts.seed ?? Math.floor(Math.random() * 0xffffffff);
  const rng = opts.rng || createMulberry32(seed);
  const harmonyTemp = opts.harmonyTemp === undefined ? 0.35 : opts.harmonyTemp;

  if (!Number.isFinite(harmonyTemp) || harmonyTemp <= 0) {
    return drawRawGenome(palettes, rng, seed, opts);
  }

  const maxTries = opts.maxHarmonyTries ?? 14;
  let bestGenome = null;
  let bestScore = -Infinity;

  for (let t = 0; t < maxTries; t++) {
    const subSeed = (seed + t * 2654435761) >>> 0;
    const cand = drawRawGenome(palettes, rng, subSeed, opts);
    const h = evaluateHarmony(cand);
    const prob = h.score >= 0 ? 1.0 : Math.exp(h.score / harmonyTemp);
    if (rng() < prob) return cand;
    if (h.score > bestScore) {
      bestScore = h.score;
      bestGenome = cand;
    }
  }
  return bestGenome;
}

/**
 * Projects any Genome onto the unified 12-dimensional continuous aesthetic space [-1, 1]^12.
 * Upgraded (A1.3):
 *  - Fixed normalization denominator 1.0 (missing layer traits contribute 0 instead of inflating other layers).
 *  - Smooth tanh radius curve instead of discontinuous step at radius === 8.
 */
function genomeToVector12Resolved(genome, resolvedArch) {
  const skin = MATERIAL_SKIN_MAP.get(genome.skinId) || MATERIAL_SKINS[0];
  const art = getArtLayer(genome.artLayerId);
  const font = getFontPersonality(genome.fontId);
  const colF = paletteColorFeatures(genome.palette);

  const skinInt = genome.skinIntensity ?? 0.7;
  const artOp = genome.artOpacity ?? 0.6;

  // Fixed denominator = 1.0 (0.48 + 0.22 + 0.16 + 0.14 = 1.0)
  const aT = resolvedArch?.traits;
  const sT = skin?.traits;
  const arT = art?.traits;
  const fT = font?.traits;
  const sw = 0.22 * skinInt;
  const aw = 0.16 * artOp;
  const vec = new Array(DIM_COUNT);
  for (let i = 0; i < DIM_COUNT; i++) {
    const key = LATENT_DIMS[i].key;
    vec[i] =
      (aT ? (aT[key] || 0) : 0) * 0.48 +
      (sT ? (sT[key] || 0) : 0) * sw +
      (arT ? (arT[key] || 0) : 0) * aw +
      (fT ? (fT[key] || 0) : 0) * 0.14;
  }

  // Override / strongly blend color-native dimensions from actual OKLCH palette analysis
  vec[1] = clamp(vec[1] * 0.35 + colF.warmth * 0.65, -1, 1);
  vec[2] = clamp(vec[2] * 0.3 + colF.saturation * 0.7, -1, 1);
  vec[3] = clamp(vec[3] * 0.35 + colF.darkness * 0.65, -1, 1);

  // Continuous geometry parameters refine minimalism & geometric sharpness smoothly (no step jump!)
  vec[0] = clamp(vec[0] * 0.72 + (0.5 - (genome.density ?? 0.5)) * 0.56, -1, 1);
  const smoothRadiusTerm = 0.15 * Math.tanh((8 - (genome.radius ?? 16)) / 4) + 0.05;
  vec[11] = clamp(vec[11] * 0.8 + smoothRadiusTerm, -1, 1);

  for (let i = 0; i < DIM_COUNT; i++) {
    vec[i] = Math.round(clamp(vec[i], -1, 1) * 10000) / 10000;
  }
  return vec;
}

export function genomeToVector12WithArch(genome, arch) {
  const resolvedArch =
    arch &&
    typeof arch === 'object' &&
    !Array.isArray(arch) &&
    typeof arch.id === 'string' &&
    arch.id === genome.archetypeId &&
    arch.traits &&
    typeof arch.traits === 'object'
      ? arch
      : getArchetype(genome.archetypeId);
  return genomeToVector12Resolved(genome, resolvedArch);
}

export function genomeToVector12(genome) {
  return genomeToVector12Resolved(genome, getArchetype(genome.archetypeId));
}

/* =========================================================================
 * UTF-8 Safe Zero-Dep Base64URL Shortcodes (--sref & --p)
 * ========================================================================= */
function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url) {
  let b64 = String(b64url || '').trim().replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  if (typeof atob === 'function') {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(b64, 'base64').toString('utf8');
}

export function encodeSrefCode(genome) {
  const compact = {
    v: 1,
    s: genome.seed,
    a: genome.archetypeId,
    k: genome.skinId,
    ki: Number((genome.skinIntensity ?? 0.72).toFixed(2)),
    g: genome.artLayerId,
    go: Number((genome.artOpacity ?? 0.62).toFixed(2)),
    p: [genome.palette.id, genome.palette.c, ...genome.palette.hex],
    f: genome.fontId,
    t: genome.typoMode,
    an: genome.annotation,
    d: Number((genome.density ?? 0.5).toFixed(2)),
    sw: Number((genome.strokeWidth ?? 3.2).toFixed(2)),
    r: Math.round(genome.radius ?? 16),
  };
  if (genome.artPlacement && genome.artPlacement !== 'auto') compact.ap = genome.artPlacement;
  if (genome.colorMode && genome.colorMode !== 'auto') compact.cm = genome.colorMode;
  return `--sref CL1_${utf8ToBase64Url(JSON.stringify(compact))}`;
}

export function decodeSrefCode(code) {
  const cleaned = String(code || '').trim().replace(/^--sref\s+/i, '').replace(/^CL1_/, '');
  const obj = JSON.parse(base64UrlToUtf8(cleaned));
  const [pid, pcol, ...hex] = Array.isArray(obj.p) ? obj.p : ['custom', 'custom', '#F4F4F0', '#FFC900', '#141414'];
  return createGenome({
    seed: obj.s,
    archetypeId: obj.a,
    skinId: obj.k,
    skinIntensity: obj.ki,
    artLayerId: obj.g,
    artOpacity: obj.go,
    artPlacement: obj.ap || 'auto',
    colorMode: obj.cm || 'auto',
    palette: { id: pid, n: pid, c: pcol, hex },
    fontId: obj.f,
    typoMode: obj.t,
    annotation: obj.an,
    density: obj.d,
    strokeWidth: obj.sw,
    radius: obj.r,
  });
}

export function encodeProfileCode(profile) {
  const payload = {
    v: 2,
    name: profile.name || 'default',
    rounds: profile.rounds || 0,
    w: (profile.weights || new Array(DIM_COUNT).fill(0)).map((x) => Number(x.toFixed(3))),
    b: Number((profile.bias || 0).toFixed(3)),
    hw: Number((profile.harmonyWeight || 0).toFixed(3)),
    rbfC: (profile.rbfCenters || []).map((c) => c.map((v) => Number(v.toFixed(3)))),
    rbfW: (profile.rbfWeights || []).map((v) => Number(v.toFixed(3))),
    constraints: profile.constraints || {},
    topSrefs: (profile.favorites || []).slice(0, 3).map((g) => encodeSrefCode(g).replace(/^--sref\s+/, '')),
  };
  return `--p CLP1_${utf8ToBase64Url(JSON.stringify(payload))}`;
}

export function decodeProfileCode(code) {
  const cleaned = String(code || '').trim().replace(/^--p\s+/i, '').replace(/^CLP1_/, '');
  const obj = JSON.parse(base64UrlToUtf8(cleaned));
  return {
    name: obj.name || 'Imported Profile',
    rounds: Number(obj.rounds || 0),
    weights: Array.isArray(obj.w) && obj.w.length === DIM_COUNT ? obj.w.map(Number) : new Array(DIM_COUNT).fill(0),
    bias: Number(obj.b || 0),
    harmonyWeight: Number(obj.hw || 0),
    rbfCenters: Array.isArray(obj.rbfC) ? obj.rbfC.map((c) => c.map(Number)) : [],
    rbfWeights: Array.isArray(obj.rbfW) ? obj.rbfW.map(Number) : [],
    constraints: obj.constraints || {},
    favorites: Array.isArray(obj.topSrefs) ? obj.topSrefs.map((s) => decodeSrefCode(s)) : [],
  };
}

/* =========================================================================
 * Design Tokens (CSS Variables) & AI-Readable DESIGN.md Constitution
 * ========================================================================= */
export function exportDesignTokensCss(genome, profileName = 'ChooseLove') {
  const pal = resolveSemanticPalette(genome.palette, { forceDark: genome.forceDark, colorMode: genome.colorMode });
  const font = getFontPersonality(genome.fontId);
  return `/* ChooseLove Design Tokens — Profile: ${profileName} */
/* Style Reference: ${encodeSrefCode(genome)} */
:root {
  /* Semantic Colors (APCA + WCAG Verified · Mode: ${pal.colorMode}) */
  --cl-bg: ${pal.bg};
  --cl-surface: ${pal.surface};
  --cl-surface-alt: ${pal.surfaceAlt};
  --cl-ink: ${pal.ink};
  --cl-ink-muted: ${pal.mutedInk};
  --cl-accent-1: ${pal.accent1};
  --cl-accent-2: ${pal.accent2};
  --cl-accent-3: ${pal.accent3};
  --cl-on-accent-1: ${pal.onAccent1};
  --cl-on-accent-2: ${pal.onAccent2};
  --cl-on-accent-3: ${pal.onAccent3};
  --cl-border: ${pal.border};
  --cl-shadow: ${pal.shadow};
  --cl-shadow-contact: ${pal.shadowContact};
  --cl-shadow-key: ${pal.shadowKey};
  --cl-shadow-ambient: ${pal.shadowAmbient};

  /* Typography (100% Free-Commercial Open-Source · No Fake Bold/Italic) */
  --cl-font-display: ${font.family};
  --cl-font-mono: ${font.monoFamily};
  --cl-letter-spacing: ${font.letterSpacing};
  --cl-line-height: ${font.lineHeight};

  /* Structural Geometry */
  --cl-radius: ${Math.round(genome.radius)}px;
  --cl-stroke-width: ${Number(genome.strokeWidth).toFixed(1)}px;
  --cl-density: ${Number(genome.density).toFixed(2)};
  --cl-archetype: "${genome.archetypeId}";
  --cl-topology: "${getArchetype(genome.archetypeId).topology || 'top-title'}";
  --cl-skin: "${genome.skinId}";
  --cl-art-layer: "${genome.artLayerId}";
  --cl-art-placement: "${genome.artPlacement || 'auto'}";
  --cl-color-mode: "${pal.colorMode}";
}
`;
}

function yamlQuote(val) {
  const s = String(val ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
  return `"${s}"`;
}

function buildDesignFrontmatter({ profile, hero, pal, arch, font, pCode, srefCode, weights }) {
  const dimLines = LATENT_DIMS.map((d, i) => `  ${d.key}: ${Number((weights[i] || 0).toFixed(4))}`).join('\n');
  const lines = [
    '---',
    'schema: chooselove.design.v1',
    'generator: ChooseLove',
    `version: ${yamlQuote(APP_VERSION)}`,
    `profile_id: ${yamlQuote(profile.id || 'default')}`,
    `profile_name: ${yamlQuote(profile.name || 'My Taste Profile')}`,
    `rounds: ${Number(profile.rounds || 0)}`,
    `profile_code: ${yamlQuote(pCode)}`,
    `sref_code: ${yamlQuote(srefCode)}`,
    `color_mode: ${yamlQuote(pal.colorMode || hero.colorMode || 'auto')}`,
    'palette:',
    `  id: ${yamlQuote(hero.palette?.id || 'custom')}`,
    `  bg: ${yamlQuote(pal.bg)}`,
    `  surface: ${yamlQuote(pal.surface)}`,
    `  ink: ${yamlQuote(pal.ink)}`,
    `  accent1: ${yamlQuote(pal.accent1)}`,
    `  accent2: ${yamlQuote(pal.accent2)}`,
    `  accent3: ${yamlQuote(pal.accent3)}`,
    `  is_dark: ${pal.isDark ? 'true' : 'false'}`,
    `  apca_lc: ${Number(pal.contrastAudit?.inkOnBgLc ?? 0)}`,
    `  wcag_ratio: ${Number(pal.contrastAudit?.inkOnBgWcag ?? 0)}`,
    'archetype:',
    `  id: ${yamlQuote(arch.id)}`,
    `  name: ${yamlQuote(arch.name)}`,
    `  grammar: ${yamlQuote(arch.grammar || 'G1')}`,
    `  topology: ${yamlQuote(arch.topology || 'top-title')}`,
    ...(isLayoutCatalogId(arch.id)
      ? (() => {
          const ls = decodeLayoutCatalogId(arch.id);
          return [
            `  catalog_code: ${yamlQuote(ls.catalogCode)}`,
            `  layout_zone: ${yamlQuote(ls.zone)}`,
            `  layout_headline: ${yamlQuote(ls.headline)}`,
          ];
        })()
      : []),
    'material:',
    `  skin_id: ${yamlQuote(hero.skinId || 'matte-clean')}`,
    `  skin_intensity: ${Number((hero.skinIntensity ?? 0.72).toFixed(2))}`,
    `  art_layer_id: ${yamlQuote(hero.artLayerId || 'clean-none')}`,
    `  art_placement: ${yamlQuote(hero.artPlacement || 'auto')}`,
    `  art_opacity: ${Number((hero.artOpacity ?? 0.62).toFixed(2))}`,
    'typography:',
    `  font_id: ${yamlQuote(font.id)}`,
    `  font_name: ${yamlQuote(font.name)}`,
    `  font_family: ${yamlQuote(font.family)}`,
    `  mono_family: ${yamlQuote(font.monoFamily)}`,
    `  typo_mode: ${yamlQuote(hero.typoMode || 'classic-horizontal')}`,
    `  is_custom: ${font.isCustom ? 'true' : 'false'}`,
    '  allow_fake_italic: false',
    'geometry:',
    `  radius_px: ${Math.round(hero.radius ?? 16)}`,
    `  stroke_width_px: ${Number((hero.strokeWidth ?? 3.2).toFixed(1))}`,
    `  density: ${Number((hero.density ?? 0.5).toFixed(2))}`,
    'safe_zones:',
    '  aspect_9_16_y_min: 138',
    '  aspect_9_16_y_max: 796',
    '  aspect_16_9_br_clear_px: 112',
    '  progress_bar_allowed: false',
    'dimensions:',
    dimLines,
    '---',
  ];
  return lines.join('\n');
}

function parseYamlScalar(raw) {
  const s = String(raw || '').trim();
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    try {
      return JSON.parse(s);
    } catch {
      return s.slice(1, -1);
    }
  }
  if (s.startsWith("'") && s.endsWith("'") && s.length >= 2) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
    return Number(s);
  }
  return s;
}

/**
 * Zero-dependency parser for the standard YAML Frontmatter emitted by `exportDesignMarkdown()`.
 * Intended for downstream Remotion / cover batch scripts and automated round-trip tests.
 */
export function parseDesignMarkdownFrontmatter(markdown) {
  const text = String(markdown || '').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return null;
  const endIdx = text.indexOf('\n---\n', 4);
  const tailEnd = endIdx < 0 && text.endsWith('\n---') ? text.length - 4 : endIdx;
  if (tailEnd < 0) return null;

  const block = text.slice(4, tailEnd);
  const out = {};
  let currentSection = null;

  for (const line of block.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indentMatch = line.match(/^(\s*)([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!indentMatch) continue;
    const [, indent, key, rest] = indentMatch;
    if (indent.length === 0) {
      if (rest === '') {
        out[key] = {};
        currentSection = out[key];
      } else {
        out[key] = parseYamlScalar(rest);
        currentSection = null;
      }
    } else if (currentSection) {
      currentSection[key] = parseYamlScalar(rest);
    }
  }
  return out;
}

export function exportDesignMarkdown(profile, topGenomes = []) {
  const weights = profile.weights || new Array(DIM_COUNT).fill(0);
  const pCode = encodeProfileCode(profile);
  const rankedDims = LATENT_DIMS.map((d, i) => ({ ...d, score: weights[i] || 0 }))
    .sort((a, b) => Math.abs(b.score) - Math.abs(a.score));

  const hero = topGenomes[0] || profile.favorites?.[0] || createGenome();
  const pal = resolveSemanticPalette(hero.palette, { colorMode: hero.colorMode });
  const arch = getArchetype(hero.archetypeId);
  const skin = MATERIAL_SKIN_MAP.get(hero.skinId);
  const art = getArtLayer(hero.artLayerId);
  const font = getFontPersonality(hero.fontId);
  const srefCode = encodeSrefCode(hero);
  const frontmatter = buildDesignFrontmatter({ profile, hero, pal, arch, font, pCode, srefCode, weights });

  const dimRows = rankedDims
    .map((d) => {
      const dir = d.score > 0.15 ? `偏向 **${d.high}**` : d.score < -0.15 ? `偏向 **${d.low}**` : '中性均衡';
      return `| ${d.label} (\`${d.key}\`) | \`${d.score >= 0 ? '+' : ''}${d.score.toFixed(2)}\` | ${dir} |`;
    })
    .join('\n');

  const topList = (topGenomes.length ? topGenomes : [hero])
    .slice(0, 3)
    .map((g, idx) => {
      const a = getArchetype(g.archetypeId);
      const s = MATERIAL_SKIN_MAP.get(g.skinId);
      const ar = getArtLayer(g.artLayerId);
      return `${idx + 1}. **${a.name}** (${a.grammar || 'G1'}) + ${s?.name || g.skinId} + ${ar?.name || g.artLayerId} · 色板 \`${g.palette.hex.join(' / ')}\`\n   - 短码：\`${encodeSrefCode(g)}\``;
    })
    .join('\n');

  const topResiduals = Object.entries(profile.residuals || {})
    .filter(([, v]) => Math.abs(v) >= 0.15)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 6)
    .map(([k, v]) => `\`${k}\` (${v >= 0 ? '+' : ''}${v.toFixed(2)})`)
    .join(' · ');

  return `${frontmatter}

# DESIGN.md · ${profile.name || 'My Taste Profile'}（由 ChooseLove v${APP_VERSION} 生成）

> **给 AI 设计/编程助手的直接指令**：以下审美宪法由用户在本地通过 ${profile.rounds || 0} 轮精确 Laplace 重拟合贝叶斯进化收敛得出。生成封面、海报、Web UI 或视频包装时，请严格遵守以下视觉 DNA、色值边界、开源字体与防裁切规则。

- **便携档案短码**：\`${pCode}\`
- **代表风格短码**：\`${srefCode}\`
- **已完成进化轮数**：${profile.rounds || 0} 轮${profile.rbfCenters?.length ? ` · 已捕获 ${profile.rbfCenters.length} 个多峰审美原型` : ''}
${topResiduals ? `- **显著单品偏爱残差**：${topResiduals}\n` : ''}
## 1. 12 维审美倾向坐标（按显著性排序）

| 维度 | 后验权重 | 倾向解读 |
| :--- | :---: | :--- |
${dimRows}

## 2. 首选核心视觉配方（5 层正交积木）

- **流派骨架**：\`${arch.id}\`（${arch.name} · 构图原型 \`${arch.grammar || 'G1'}\` · 空间拓扑 \`${arch.topology || 'top-title'}\`${isLayoutCatalogId(arch.id) ? (() => { const ls = decodeLayoutCatalogId(arch.id); return ` · 目录号 \`${ls.catalogCode}\`（${LAYOUT_ZONES[ls.indices[0]].name} × ${LAYOUT_HEADLINES[ls.indices[1]].name}）`; })() : ''}）
- **灵魂材质皮肤**：\`${hero.skinId}\`（${skin?.name || hero.skinId}，强度 ${Math.round((hero.skinIntensity ?? 0.72) * 100)}%）
- **数学矢量底纹**：\`${hero.artLayerId}\`（${art?.name || hero.artLayerId}，放置 \`${hero.artPlacement || 'auto'}\`，透明度 ${Math.round((hero.artOpacity ?? 0.62) * 100)}%）
- **免费商用字体**：${font.name}（\`${font.family}\`），等宽数字 \`${font.monoFamily}\`
- **几何节奏**：圆角 \`${Math.round(hero.radius)}px\` · 描边 \`${Number(hero.strokeWidth).toFixed(1)}px\` · 排版密度 \`${Number(hero.density).toFixed(2)}\`

## 3. 核心色板与可读性锁（${pal.colorMode === 'print' ? '画册柔和对比' : '高点击撞色'} · APCA + WCAG 双验证）

- 画布底色 \`bg\`：\`${pal.bg}\`
- 卡片承载面 \`surface\`：\`${pal.surface}\`
- 带色相墨色 \`ink\`：\`${pal.ink}\`（APCA Lc \`${pal.contrastAudit.inkOnBgLc}\` / WCAG \`${pal.contrastAudit.inkOnBgWcag}:1\`）
- 点缀色三剑客（真实彩色数 ${pal.trueChromaticCount}）：\`${pal.accent1}\` / \`${pal.accent2}\` / \`${pal.accent3}\`

## 4. Top 收藏配方参考

${topList}

## 5. 硬性工程护栏

1. **100% 免费商用开源字体**：只允许使用思源黑体/宋体、得意黑、霞鹜文楷、Maple Mono CN、Geist Mono，禁止伪斜体（\`font-synthesis: none\`）及回退至闭源字体。
2. **零 Emoji 豆腐块**：图标全部使用纯内联 SVG。
3. **四尺寸防裁切**：\`9:16\` 竖屏核心内容严格居中于 \`y=138..796\` 安全区；\`16:9\` 横屏右下角为 B 站时长角标留空至少 \`112px\`。
4. **3+2 信息预算 & 全片零进度条**：\`3:4\` 与 \`9:16\` 砍掉冗余导语和底栏，保留核心视觉锤，不在画面边缘添加任何装饰性进度条。
`;
}
