/**
 * ChooseLove v1.1 Infinite Procedural Layout Synthesizer + Director's Mind Engine
 * (core/layout_synthesizer.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies, 0 Emoji):
 * Decomposes graphic poster architecture into 8 orthogonal mathematical & art-direction genes:
 *   1. partition (12) — BSP Mondrian, Squarified Treemap, True Voronoi Tessellation, Golden Φ Grid,
 *                       Diagonal Blade, Polar Rings, Roman Arch, Stepped Terrace, Swiss Cross,
 *                       Vertical Stripes, Horizon Bands, Floating Collage
 *   2. placement (8)  — Mathematically disjoint focalBox + heroBox sightlines (0% overlap!)
 *   3. frame     (8)  — Full-Bleed, Brutalist Hard, Swiss Hairline, Passe-Partout, Stamp Scallop,
 *                       Ticket Notch, Torn Paper, Giant Architectural Brackets
 *   4. rhythm    (6)  — Editorial Paper, High-Contrast Blocks, Monolith Dark, Duo Split,
 *                       Pastel Layered, Inverted Band
 *   5. scale     (5)  — Monumental, Balanced 62:38, Tight Poster, Airy Gallery, Asymmetric 75:25
 *   6. ornament  (8)  — None, Swiss Ticks, Dashed Guides, Corner Stamps, Bauhaus Shapes,
 *                       Wave Divider, Washi Tape, Halftone Accent
 *   7. surface   (5)  — Director's Mind Surface Language: Cardless Air, Frame-Breaking Bleed,
 *                       Editorial Hairline, Frosted Float Glass, Solid Card
 *   8. lighting  (5)  — Cinematic Atmospheric Depth: Pure Flat, Dual-Tone Mesh Glow,
 *                       Theater Spotlight, Slanted Afternoon Sunbeam, Horizon Haze
 *
 * Combinatoric space: 12 x 8 x 8 x 6 x 5 x 8 x 5 x 5 = 4,608,000 structured archetypes x 36 variants.
 * Backward-compatible codec: decodes both v1.0 7-char and v1.1 9-char `synth:` IDs losslessly.
 */

import { escapeHtml } from './typography.mjs';
import { getMediaFilterCss } from './content_modes.mjs';
import {
  hexWithAlpha,
  ensureReadable,
  shiftOklch,
  mixOklch,
  createMulberry32,
} from './color_engine.mjs';
import {
  isCompactAspect,
  fitFontPx,
  fitPunchHeadline,
  renderBigNumHtml,
  renderVerticalSpineHtml,
  footRightPad,
} from './archetypes/shared.mjs';

/* =========================================================================
 * 1. The 8 Orthogonal Layout & Art-Direction Axes
 * ========================================================================= */
export const SYNTH_PARTITIONS = [
  { id: 'bsp-mondrian',       name: '递归蒙德里安',   grammar: 'G3',  geom: 0.96, sym: -0.35, min: 0.35, drama: 0.72 },
  { id: 'squarified-treemap', name: '黄金面积树图',   grammar: 'G3',  geom: 0.95, sym: -0.25, min: 0.30, drama: 0.68 },
  { id: 'voronoi-mosaic',     name: 'Voronoi 晶体',  grammar: 'G2',  geom: 0.65, sym: -0.70, min: 0.20, drama: 0.88 },
  { id: 'golden-grid',        name: 'Φ 黄金螺旋格',   grammar: 'G3',  geom: 0.98, sym:  0.25, min: 0.65, drama: 0.62 },
  { id: 'diagonal-blade',     name: '斜角刀切色域',   grammar: 'G2',  geom: 0.92, sym: -0.82, min: 0.35, drama: 0.94 },
  { id: 'polar-rings',        name: '极坐标同心轨',   grammar: 'G5',  geom: 0.94, sym:  0.65, min: 0.55, drama: 0.76 },
  { id: 'roman-arch',         name: '建筑拱门视窗',   grammar: 'G5',  geom: 0.82, sym:  0.78, min: 0.58, drama: 0.66 },
  { id: 'stepped-terrace',    name: '攀升建筑阶梯',   grammar: 'G6',  geom: 0.96, sym: -0.60, min: 0.42, drama: 0.82 },
  { id: 'swiss-cross',        name: '瑞士十字四象限', grammar: 'G3',  geom: 1.00, sym:  0.20, min: 0.50, drama: 0.76 },
  { id: 'vertical-stripes',   name: '折页建筑竖栏',   grammar: 'G10', geom: 0.90, sym:  0.30, min: 0.52, drama: 0.70 },
  { id: 'horizon-bands',      name: '腰封横带叠层',   grammar: 'G6',  geom: 0.72, sym:  0.40, min: 0.62, drama: 0.64 },
  { id: 'floating-collage',   name: '悬浮拼贴叠卡',   grammar: 'G6',  geom: 0.48, sym: -0.78, min: 0.25, drama: 0.85 },
];

export const SYNTH_PLACEMENTS = [
  { id: 'focal-tl-hero-br',           name: '左上焦点·右下文', topology: 'quadrant-grid',  sym: -0.55, drama: 0.78 },
  { id: 'focal-tr-hero-bl',           name: '右上焦点·左下文', topology: 'collage-slant',  sym: -0.65, drama: 0.82 },
  { id: 'focal-left-hero-right',      name: '左主视觉·右排版', topology: 'side-split',     sym:  0.25, drama: 0.65 },
  { id: 'focal-right-hero-left',      name: '左排版·右主视觉', topology: 'side-split',     sym:  0.20, drama: 0.68 },
  { id: 'focal-top-hero-bot',         name: '上巨像·下文排',   topology: 'top-num',        sym:  0.70, drama: 0.72 },
  { id: 'focal-center-hero-pedestal', name: '中心雕塑·底展签', topology: 'portal-orbit',   sym:  0.90, drama: 0.70 },
  { id: 'focal-side90-hero-gallery',  name: '90°侧翼·画廊',   topology: 'side-split',     sym: -0.25, drama: 0.88 },
  { id: 'vertical-spine-seal',        name: '东亚竖排书脊',    topology: 'vertical-spine', sym:  0.15, drama: 0.58 },
  // v1.3.0 8 New Distinct Editorial / Cinema / Gallery / Belt Compositions (indices 8..15, Base36 '8'..'f')
  { id: 'hero-top-focal-bot',         name: '上巨标·下视觉锤', topology: 'top-title',      sym:  0.65, drama: 0.78 },
  { id: 'magazine-masthead',          name: '杂志通栏大报头',  topology: 'top-title',      sym:  0.80, drama: 0.86 },
  { id: 'cinema-subtitle-bar',        name: '宽银幕电影字幕',  topology: 'portal-orbit',   sym:  0.90, drama: 0.84 },
  { id: 'diagonal-cascade',           name: '对角阶梯斜错',    topology: 'collage-slant',  sym: -0.78, drama: 0.90 },
  { id: 'corner-pin-negative',        name: '极简角钉大留白',  topology: 'top-title',      sym: -0.52, drama: 0.68 },
  { id: 'center-belt-split',          name: '中轴反白腰封',    topology: 'collage-slant',  sym:  0.40, drama: 0.92 },
  { id: 'framed-island-plaque',       name: '画廊浮岛展签',    topology: 'quadrant-grid',  sym: -0.35, drama: 0.76 },
  { id: 'left-spine-right-stage',     name: '左竖书脊·右大画布', topology: 'vertical-spine', sym:  0.15, drama: 0.66 },
];

export const SYNTH_FRAMES = [
  { id: 'full-bleed',     name: '无界全出血',   tactile: 0.10, retro: -0.10, min:  0.70, finish: 'flat',    hand: 0.90 },
  { id: 'brutalist-hard', name: '粗黑硬投影',   tactile: 0.55, retro:  0.15, min:  0.10, finish: 'flat',    hand: 0.88 },
  { id: 'swiss-hairline', name: '瑞士细线标尺', tactile: 0.25, retro:  0.05, min:  0.80, finish: 'flat',    hand: 0.96 },
  { id: 'passe-partout',  name: '美术馆宽卡纸', tactile: 0.82, retro:  0.30, min:  0.78, finish: 'tactile', hand: 0.82 },
  { id: 'stamp-scallop',  name: '锯齿邮票边',   tactile: 0.96, retro:  0.85, min:  0.30, finish: 'tactile', hand: 0.68 },
  { id: 'ticket-notch',   name: '半圆打孔票券', tactile: 0.92, retro:  0.75, min:  0.25, finish: 'tactile', hand: 0.78 },
  { id: 'torn-paper',     name: '手撕锯齿边界', tactile: 0.94, retro:  0.45, min:  0.20, finish: 'tactile', hand: 0.35 },
  { id: 'giant-brackets', name: '建筑巨型括号', tactile: 0.20, retro: -0.20, min:  0.65, finish: 'flat',    hand: 0.94 },
];

export const SYNTH_RHYTHMS = [
  { id: 'editorial-paper',      name: '留白纸面单焦点', sat: 0.35, dark: -0.45, min:  0.75, energy: 0.28 },
  { id: 'high-contrast-blocks', name: '高饱和撞色块',   sat: 0.85, dark: -0.15, min: -0.10, energy: 0.68 },
  { id: 'monolith-dark',        name: '暗夜单色纪念碑', sat: 0.42, dark:  0.90, min:  0.60, energy: 0.46 },
  { id: 'duo-split',            name: '极简双色对撞',   sat: 0.62, dark: -0.20, min:  0.58, energy: 0.45 },
  { id: 'pastel-layered',       name: '柔彩纸雕叠层',   sat: 0.32, dark: -0.35, min:  0.45, energy: 0.32 },
  { id: 'inverted-band',        name: '深墨反白锐利',   sat: 0.50, dark:  0.25, min:  0.40, energy: 0.55 },
];

export const SYNTH_SCALES = [
  { id: 'monumental',         name: '纪念碑巨像',   padMult: 0.88, focalRatio: 0.56, min: 0.65 },
  { id: 'balanced',           name: '62:38 经典',   padMult: 1.00, focalRatio: 0.46, min: 0.50 },
  { id: 'tight-poster',       name: '满版高密展报', padMult: 0.68, focalRatio: 0.48, min: 0.15 },
  { id: 'airy-gallery',       name: '画廊大呼吸',   padMult: 1.28, focalRatio: 0.42, min: 0.88 },
  { id: 'asymmetric-tension', name: '75:25 强冲突', padMult: 0.92, focalRatio: 0.60, min: 0.45 },
];

export const SYNTH_ORNAMENTS = [
  { id: 'none',            name: '绝对克制无饰', min:  0.85, energy: 0.00 },
  { id: 'swiss-ticks',     name: '精密标尺准星', min:  0.45, energy: 0.16 },
  { id: 'dashed-guides',   name: '黄金虚线导弧', min:  0.50, energy: 0.14 },
  { id: 'corner-stamps',   name: '对角印记编号', min:  0.40, energy: 0.18 },
  { id: 'bauhaus-shapes',  name: '包豪斯几何点', min:  0.20, energy: 0.32 },
  { id: 'wave-divider',    name: '谐波曲线分割', min:  0.35, energy: 0.24 },
  { id: 'washi-tape',      name: '斜贴和纸胶带', min:  0.15, energy: 0.28 },
  { id: 'halftone-accent', name: '局部网点衬底', min:  0.10, energy: 0.34 },
];

// v3.1 Director's Mind Axis 7: Surface Language (Breaks Rigid Box-in-Box!)
export const SYNTH_SURFACES = [
  { id: 'cardless-air',       name: '无框直接呼吸', min:  0.92, drama: 0.62, tactile: 0.25 },
  { id: 'frame-bleed',        name: '巨物破框出血', min:  0.72, drama: 0.96, tactile: 0.35 },
  { id: 'editorial-hairline', name: '极细展签分割', min:  0.86, drama: 0.56, tactile: 0.40 },
  { id: 'frosted-float',      name: '柔光毛玻璃层', min:  0.65, drama: 0.74, tactile: 0.72 },
  { id: 'solid-card',         name: '经典色块实体', min:  0.30, drama: 0.70, tactile: 0.55 },
];

// v3.1 Director's Mind Axis 8: Cinematic Atmosphere & Lighting Depth
export const SYNTH_LIGHTINGS = [
  { id: 'none',          name: '纯净克制平面', drama: 0.10, energy: 0.00 },
  { id: 'mesh-glow',     name: '双色弥散光晕', drama: 0.45, energy: 0.14 },
  { id: 'spotlight',     name: '剧场聚光暗角', drama: 0.62, energy: 0.18 },
  { id: 'sunbeam-slant', name: '午后斜射窗光', drama: 0.52, energy: 0.15 },
  { id: 'horizon-haze',  name: '地平线呼吸雾', drama: 0.40, energy: 0.10 },
];

export const SYNTH_TOTAL_COMBINATIONS =
  SYNTH_PARTITIONS.length *
  SYNTH_PLACEMENTS.length *
  SYNTH_FRAMES.length *
  SYNTH_RHYTHMS.length *
  SYNTH_SCALES.length *
  SYNTH_ORNAMENTS.length;

export const SYNTH_DIRECTOR_COMBINATIONS =
  SYNTH_TOTAL_COMBINATIONS * SYNTH_SURFACES.length * SYNTH_LIGHTINGS.length;

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function idxOf(arr, idOrIdx, fallback = 0) {
  if (typeof idOrIdx === 'number' && Number.isFinite(idOrIdx)) {
    return ((idOrIdx | 0) % arr.length + arr.length) % arr.length;
  }
  const i = arr.findIndex((x) => x.id === idOrIdx);
  return i >= 0 ? i : fallback;
}

function weightedPick(rng, items, weights) {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) sum += weights[i];
  let r = rng() * sum;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

/* =========================================================================
 * 2. Compatibility Guard & Backward-Compatible 7/9-Char `synth:` Codec
 * ========================================================================= */
export function isSynthArchetypeId(id) {
  return typeof id === 'string' && id.startsWith('synth:');
}

export function sanitizeSynthSpec(raw = {}) {
  let p = idxOf(SYNTH_PARTITIONS, raw.partition, 0);
  let pl = idxOf(SYNTH_PLACEMENTS, raw.placement, 0);
  let fr = idxOf(SYNTH_FRAMES, raw.frame, 0);
  let rh = idxOf(SYNTH_RHYTHMS, raw.rhythm, 0);
  let sc = idxOf(SYNTH_SCALES, raw.scale, 1);
  let or = idxOf(SYNTH_ORNAMENTS, raw.ornament, 0);
  const v = ((Number(raw.variant ?? 0) | 0) % 36 + 36) % 36;
  // Default surface/lighting: preserve solid-card/none for legacy v3.0 specs that omit them
  let su = raw.surface !== undefined ? idxOf(SYNTH_SURFACES, raw.surface, 4) : 4;
  let li = raw.lighting !== undefined ? idxOf(SYNTH_LIGHTINGS, raw.lighting, 0) : 0;

  if (SYNTH_PLACEMENTS[pl].id === 'vertical-spine-seal' || SYNTH_PLACEMENTS[pl].id === 'left-spine-right-stage') {
    const pId = SYNTH_PARTITIONS[p].id;
    if (pId === 'voronoi-mosaic' || pId === 'floating-collage' || pId === 'diagonal-blade') {
      p = idxOf(SYNTH_PARTITIONS, v % 3 === 0 ? 'vertical-stripes' : v % 3 === 1 ? 'horizon-bands' : 'golden-grid');
    }
    if (SYNTH_FRAMES[fr].id === 'torn-paper') fr = idxOf(SYNTH_FRAMES, 'passe-partout');
  }

  if (SYNTH_PLACEMENTS[pl].id === 'focal-side90-hero-gallery' && SYNTH_PARTITIONS[p].id === 'polar-rings') {
    p = idxOf(SYNTH_PARTITIONS, 'vertical-stripes');
  }

  if (SYNTH_FRAMES[fr].id === 'torn-paper' && SYNTH_PLACEMENTS[pl].id === 'focal-center-hero-pedestal') {
    pl = idxOf(SYNTH_PLACEMENTS, 'focal-top-hero-bot');
  }

  // Brutalist hard-box frame pairs best with solid-card or frosted-float, not invisible hairline
  if (SYNTH_FRAMES[fr].id === 'brutalist-hard' && SYNTH_SURFACES[su].id === 'editorial-hairline') {
    su = idxOf(SYNTH_SURFACES, 'solid-card');
  }

  return {
    partition: SYNTH_PARTITIONS[p].id,
    placement: SYNTH_PLACEMENTS[pl].id,
    frame: SYNTH_FRAMES[fr].id,
    rhythm: SYNTH_RHYTHMS[rh].id,
    scale: SYNTH_SCALES[sc].id,
    ornament: SYNTH_ORNAMENTS[or].id,
    variant: v,
    surface: SYNTH_SURFACES[su].id,
    lighting: SYNTH_LIGHTINGS[li].id,
    indices: [p, pl, fr, rh, sc, or, v, su, li],
  };
}

export function encodeSynthSpec(spec) {
  const s = sanitizeSynthSpec(spec);
  const [p, pl, fr, rh, sc, or, v, su, li] = s.indices;
  return `synth:${B36[p]}${B36[pl]}${B36[fr]}${B36[rh]}${B36[sc]}${B36[or]}${B36[v]}${B36[su]}${B36[li]}`;
}

export function decodeSynthSpec(id) {
  if (!isSynthArchetypeId(id)) return sanitizeSynthSpec({});
  const code = id.slice(6).toLowerCase();
  const read = (pos, max, fallback = 0) => {
    const ch = code[pos];
    if (!ch) return fallback;
    const idx = B36.indexOf(ch);
    return idx >= 0 ? idx % max : fallback;
  };
  return sanitizeSynthSpec({
    partition: read(0, SYNTH_PARTITIONS.length, 0),
    placement: read(1, SYNTH_PLACEMENTS.length, 0),
    frame: read(2, SYNTH_FRAMES.length, 0),
    rhythm: read(3, SYNTH_RHYTHMS.length, 0),
    scale: read(4, SYNTH_SCALES.length, 1),
    ornament: read(5, SYNTH_ORNAMENTS.length, 0),
    variant: read(6, 36, 0),
    // Legacy 7-char IDs gracefully default to solid-card (4) & none (0)
    surface: read(7, SYNTH_SURFACES.length, 4),
    lighting: read(8, SYNTH_LIGHTINGS.length, 0),
  });
}

/**
 * Samples a valid procedural synthesized layout ID across all 8 dimensions.
 */
export function randomSynthArchetypeId(rng, opts = {}) {
  const locked = opts.locked || {};
  const wantTopo = opts.lockedTopology || null;
  let placementPool = SYNTH_PLACEMENTS;
  if (wantTopo) {
    const matching = SYNTH_PLACEMENTS.filter((pl) => pl.topology === wantTopo);
    if (matching.length) placementPool = matching;
  }

  const pick = (arr, lockVal) => {
    if (lockVal && arr.some((x) => x.id === lockVal)) return lockVal;
    return arr[Math.floor(rng() * arr.length)].id;
  };

  // Bias general exploration gently toward modern airy/cardless surfaces too (65% non-box, 35% solid-card)
  const surfDefault = weightedPick(
    rng,
    ['cardless-air', 'frame-bleed', 'editorial-hairline', 'frosted-float', 'solid-card'],
    [0.24, 0.18, 0.18, 0.16, 0.24]
  );
  const lightDefault = weightedPick(
    rng,
    ['none', 'mesh-glow', 'spotlight', 'sunbeam-slant', 'horizon-haze'],
    [0.28, 0.22, 0.18, 0.18, 0.14]
  );

  return encodeSynthSpec({
    partition: pick(SYNTH_PARTITIONS, locked.partition),
    placement: locked.placement && placementPool.some((x) => x.id === locked.placement)
      ? locked.placement
      : placementPool[Math.floor(rng() * placementPool.length)].id,
    frame: pick(SYNTH_FRAMES, locked.frame),
    rhythm: pick(SYNTH_RHYTHMS, locked.rhythm),
    scale: pick(SYNTH_SCALES, locked.scale),
    ornament: pick(SYNTH_ORNAMENTS, locked.ornament),
    surface: locked.surface && SYNTH_SURFACES.some((x) => x.id === locked.surface) ? locked.surface : surfDefault,
    lighting: locked.lighting && SYNTH_LIGHTINGS.some((x) => x.id === locked.lighting) ? locked.lighting : lightDefault,
    variant: Math.floor(rng() * 36),
  });
}

/**
 * v3.1 Director's Cut Sampler — encodes genuine art-director aesthetic instincts:
 *  - 94% Cardless Air / Frame-Breaking Bleed / Editorial Hairline / Frosted Float (anti-boxy!)
 *  - 92% Atmospheric Depth (Mesh Glow / Slanted Sunbeam / Spotlight / Horizon Haze)
 *  - 70/25/5 Negative Space & Asymmetric Tension scales
 *  - Favors poetic, sculptural, editorial partitions (Golden, Arch, Polar, Voronoi, Blade, Horizon, Stripes)
 */
export function sampleDirectorCutSynthId(rng, opts = {}) {
  const locked = opts.locked || {};
  const wantTopo = opts.lockedTopology || null;
  let placementPool = SYNTH_PLACEMENTS;
  if (wantTopo) {
    const matching = SYNTH_PLACEMENTS.filter((pl) => pl.topology === wantTopo);
    if (matching.length) placementPool = matching;
  }

  const pickOr = (arr, lockVal, fn) => (lockVal && arr.some((x) => x.id === lockVal) ? lockVal : fn());

  const partition = pickOr(SYNTH_PARTITIONS, locked.partition, () =>
    weightedPick(
      rng,
      ['golden-grid', 'roman-arch', 'polar-rings', 'voronoi-mosaic', 'diagonal-blade', 'horizon-bands', 'vertical-stripes', 'stepped-terrace', 'bsp-mondrian', 'swiss-cross', 'floating-collage', 'squarified-treemap'],
      [0.12, 0.12, 0.11, 0.11, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05, 0.05, 0.04]
    )
  );
  const placement = locked.placement && placementPool.some((x) => x.id === locked.placement)
    ? locked.placement
    : placementPool[Math.floor(rng() * placementPool.length)].id;
  const frame = pickOr(SYNTH_FRAMES, locked.frame, () =>
    weightedPick(
      rng,
      ['full-bleed', 'swiss-hairline', 'passe-partout', 'giant-brackets', 'stamp-scallop', 'torn-paper', 'ticket-notch'],
      [0.34, 0.22, 0.18, 0.10, 0.06, 0.05, 0.05]
    )
  );
  const rhythm = pickOr(SYNTH_RHYTHMS, locked.rhythm, () =>
    weightedPick(
      rng,
      ['editorial-paper', 'monolith-dark', 'pastel-layered', 'duo-split', 'inverted-band', 'high-contrast-blocks'],
      [0.30, 0.24, 0.20, 0.12, 0.09, 0.05]
    )
  );
  const scale = pickOr(SYNTH_SCALES, locked.scale, () =>
    weightedPick(
      rng,
      ['airy-gallery', 'monumental', 'asymmetric-tension', 'balanced'],
      [0.36, 0.30, 0.20, 0.14]
    )
  );
  const ornament = pickOr(SYNTH_ORNAMENTS, locked.ornament, () =>
    weightedPick(
      rng,
      ['none', 'swiss-ticks', 'dashed-guides', 'corner-stamps', 'wave-divider', 'washi-tape'],
      [0.36, 0.22, 0.16, 0.12, 0.08, 0.06]
    )
  );
  const surface = pickOr(SYNTH_SURFACES, locked.surface, () =>
    weightedPick(
      rng,
      ['cardless-air', 'frame-bleed', 'editorial-hairline', 'frosted-float', 'solid-card'],
      [0.32, 0.26, 0.20, 0.16, 0.06]
    )
  );
  const lighting = pickOr(SYNTH_LIGHTINGS, locked.lighting, () =>
    weightedPick(
      rng,
      ['mesh-glow', 'sunbeam-slant', 'spotlight', 'horizon-haze', 'none'],
      [0.28, 0.26, 0.22, 0.16, 0.08]
    )
  );

  return encodeSynthSpec({
    partition,
    placement,
    frame,
    rhythm,
    scale,
    ornament,
    surface,
    lighting,
    variant: Math.floor(rng() * 36),
  });
}

/**
 * Generates an authentic, human-voiced 1-line Curator / Director's Note explaining WHY this composition works.
 */
export function generateDirectorNote(specOrId) {
  const s = typeof specOrId === 'string' ? decodeSynthSpec(specOrId) : sanitizeSynthSpec(specOrId);
  const surfaceHooks = {
    'cardless-air':       '无框呼吸 · 卸掉笨重底盒，让主视觉与文字直接落在大片留白场域里',
    'frame-bleed':        '破框张力 · 故意让主角放大越出画边，用 70% 静谧负空间接住冲击力',
    'editorial-hairline': '极细展签 · 仅靠 1.5px 建筑细线建立秩序，克制得像美术馆画册',
    'frosted-float':      '柔雾景深 · 让几何色域透过毛玻璃轻轻渗出，拉开前后空气层次',
    'solid-card':         '硬核实体 · 用俐落高反差色块卡稳视觉锚点，信息一眼直达',
  };
  const lightTouches = {
    'mesh-glow':     '，叠一层双色弥散光晕增加空气温度',
    'spotlight':     '，配一束剧场柔光聚拢视线中心',
    'sunbeam-slant': '，扫过一缕午后斜射窗光带来电影感',
    'horizon-haze':  '，用地平线柔雾自然过渡上下呼吸区',
    'none':          '，保留纯粹克制的平面印刷质感',
  };
  return `${surfaceHooks[s.surface] || surfaceHooks['cardless-air']}${lightTouches[s.lighting] || ''}`;
}

/**
 * Crossbreeds two synthesized layout IDs gene-by-gene across all 8 Lego & Art-Direction dimensions!
 */
export function crossbreedSynthIds(idA, idB, u = 0.5, rng = null) {
  const sA = decodeSynthSpec(idA);
  const sB = decodeSynthSpec(idB);
  const pickAxis = (aVal, bVal, threshold) => {
    if (rng) return rng() < u ? bVal : aVal;
    return u < threshold ? aVal : bVal;
  };
  return encodeSynthSpec({
    partition: pickAxis(sA.partition, sB.partition, 0.52),
    placement: pickAxis(sA.placement, sB.placement, 0.45),
    frame:     pickAxis(sA.frame,     sB.frame,     0.38),
    rhythm:    pickAxis(sA.rhythm,    sB.rhythm,    0.60),
    scale:     pickAxis(sA.scale,     sB.scale,     0.50),
    ornament:  pickAxis(sA.ornament,  sB.ornament,  0.42),
    surface:   pickAxis(sA.surface,   sB.surface,   0.48),
    lighting:  pickAxis(sA.lighting,  sB.lighting,  0.55),
    variant:   u < 0.5 ? sA.variant : sB.variant,
  });
}

/**
 * Mutates EXACTLY 1 of the 8 Lego & Art-Direction dimensions (respecting lockedTopology when set).
 */
export function mutateSynthId(id, rng, opts = {}) {
  const s = decodeSynthSpec(id);
  const locked = opts.locked || {};
  const axes = ['partition', 'placement', 'frame', 'rhythm', 'scale', 'ornament', 'surface', 'lighting'].filter((k) => !locked[k]);
  if (!axes.length) return encodeSynthSpec({ ...s, variant: (s.variant + 1 + Math.floor(rng() * 35)) % 36 });
  const axis = axes[Math.floor(rng() * axes.length)];
  const next = { ...s, variant: Math.floor(rng() * 36) };

  const pickDiff = (arr, cur) => {
    const pool = arr.filter((x) => x.id !== cur);
    return pool.length ? pool[Math.floor(rng() * pool.length)].id : cur;
  };
  if (axis === 'partition') next.partition = pickDiff(SYNTH_PARTITIONS, s.partition);
  else if (axis === 'placement') {
    const pool = opts.lockedTopology
      ? SYNTH_PLACEMENTS.filter((x) => x.topology === opts.lockedTopology && x.id !== s.placement)
      : SYNTH_PLACEMENTS.filter((x) => x.id !== s.placement);
    if (pool.length) next.placement = pool[Math.floor(rng() * pool.length)].id;
  } else if (axis === 'frame') next.frame = pickDiff(SYNTH_FRAMES, s.frame);
  else if (axis === 'rhythm') next.rhythm = pickDiff(SYNTH_RHYTHMS, s.rhythm);
  else if (axis === 'scale') next.scale = pickDiff(SYNTH_SCALES, s.scale);
  else if (axis === 'ornament') next.ornament = pickDiff(SYNTH_ORNAMENTS, s.ornament);
  else if (axis === 'surface') next.surface = pickDiff(SYNTH_SURFACES, s.surface);
  else if (axis === 'lighting') next.lighting = pickDiff(SYNTH_LIGHTINGS, s.lighting);

  return encodeSynthSpec(next);
}

/* =========================================================================
 * 3. Mathematical Computational Geometry Engines (BSP, Treemap, True Voronoi)
 * ========================================================================= */
function buildBspRects(w, h, rng) {
  const rects = [{ x: 0, y: 0, w, h }];
  for (let i = 0; i < 4; i++) {
    rects.sort((a, b) => b.w * b.h - a.w * a.h);
    const cur = rects.shift();
    const splitVert = cur.w > cur.h * 1.05 ? true : cur.h > cur.w * 1.05 ? false : rng() < 0.5;
    const ratio = 0.34 + rng() * 0.32;
    if (splitVert) {
      const w1 = Math.round(cur.w * ratio);
      rects.push({ x: cur.x, y: cur.y, w: w1, h: cur.h });
      rects.push({ x: cur.x + w1, y: cur.y, w: cur.w - w1, h: cur.h });
    } else {
      const h1 = Math.round(cur.h * ratio);
      rects.push({ x: cur.x, y: cur.y, w: cur.w, h: h1 });
      rects.push({ x: cur.x, y: cur.y + h1, w: cur.w, h: cur.h - h1 });
    }
  }
  return rects;
}

function buildTreemapRects(w, h, rng) {
  const weights = [0.38, 0.24, 0.16, 0.12, 0.10].map((v) => v * (0.85 + rng() * 0.3));
  const total = weights.reduce((a, b) => a + b, 0);
  const norm = weights.map((v) => v / total);
  const out = [];
  let rx = 0, ry = 0, rw = w, rh = h;
  let rem = 1.0;
  for (let i = 0; i < norm.length; i++) {
    const frac = i === norm.length - 1 ? 1 : norm[i] / rem;
    rem -= norm[i];
    if (rw >= rh) {
      const cw = Math.round(rw * frac);
      out.push({ x: rx, y: ry, w: cw, h: rh });
      rx += cw;
      rw -= cw;
    } else {
      const ch = Math.round(rh * frac);
      out.push({ x: rx, y: ry, w: rw, h: ch });
      ry += ch;
      rh -= ch;
    }
  }
  return out;
}

export function computeVoronoiCells(w, h, sites) {
  const clipHalfPlane = (poly, ax, ay, bx, by) => {
    const mx = (ax + bx) * 0.5;
    const my = (ay + by) * 0.5;
    const nx = bx - ax;
    const ny = by - ay;
    const inside = (pt) => (pt[0] - mx) * nx + (pt[1] - my) * ny <= 0;
    const intersect = (p1, p2) => {
      const d1 = (p1[0] - mx) * nx + (p1[1] - my) * ny;
      const d2 = (p2[0] - mx) * nx + (p2[1] - my) * ny;
      const denom = d1 - d2;
      if (Math.abs(denom) < 1e-9) return p1;
      const t = d1 / denom;
      return [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
    };
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const curIn = inside(cur);
      const prevIn = inside(prev);
      if (curIn) {
        if (!prevIn) out.push(intersect(prev, cur));
        out.push(cur);
      } else if (prevIn) {
        out.push(intersect(prev, cur));
      }
    }
    return out;
  };

  const bounds = [[0, 0], [w, 0], [w, h], [0, h]];
  return sites.map((site, i) => {
    let poly = bounds;
    for (let j = 0; j < sites.length; j++) {
      if (i === j || poly.length < 3) continue;
      poly = clipHalfPlane(poly, site[0], site[1], sites[j][0], sites[j][1]);
    }
    return poly;
  });
}

function buildTornEdgePath(x1, y1, x2, y2, rng, teeth = 26, amp = 7) {
  let d = `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < teeth; i++) {
    const t = i / teeth;
    const j = (rng() - 0.5) * 2 * amp;
    const px = x1 + dx * t + nx * j;
    const py = y1 + dy * t + ny * j;
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  d += ` L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  return d;
}

/* =========================================================================
 * 4. Rhythm Color Scheme Resolver (Guaranteed WCAG/APCA Legibility)
 * ========================================================================= */
function resolveRhythmScheme(rhythmId, pal) {
  const darkBase = pal.isDark ? '#0D1017' : pal.ink;
  const lightPaper = pal.isDark ? pal.surface : pal.bg;
  const soft1 = mixOklch(pal.bg, pal.accent1, 0.24);
  const soft2 = mixOklch(pal.bg, pal.accent2, 0.26);
  const soft3 = mixOklch(pal.bg, pal.accent3, 0.28);

  if (rhythmId === 'monolith-dark') {
    const ink = ensureReadable('#FAF8F2', darkBase, { minLc: 72, minWcag: 6.5 });
    return {
      canvasBg: darkBase,
      isDarkCanvas: true,
      lineCol: hexWithAlpha(ink, 0.40),
      blocks: [shiftOklch(darkBase, 0.06, 0.01, 0), shiftOklch(darkBase, 0.11, 0.01, 0), pal.accent1, pal.accent2, shiftOklch(darkBase, 0.04, 0, 0)],
      focalBg: pal.accent1,
      focalInk: pal.onAccent1,
      heroBg: shiftOklch(darkBase, 0.08, 0.01, 0),
      heroInk: ink,
      metaInk: ensureReadable(pal.accent2, darkBase, { minLc: 55, minWcag: 4.0 }),
    };
  }
  if (rhythmId === 'high-contrast-blocks') {
    return {
      canvasBg: pal.bg,
      isDarkCanvas: pal.isDark,
      lineCol: pal.ink,
      blocks: [pal.accent1, pal.accent2, pal.surface, pal.accent3, pal.bg],
      focalBg: pal.accent1,
      focalInk: pal.onAccent1,
      heroBg: pal.surface,
      heroInk: pal.surfaceInk,
      metaInk: pal.ink,
    };
  }
  if (rhythmId === 'duo-split') {
    return {
      canvasBg: pal.bg,
      isDarkCanvas: pal.isDark,
      lineCol: pal.ink,
      blocks: [pal.bg, pal.accent1, pal.bg, pal.accent1, pal.surface],
      focalBg: pal.accent1,
      focalInk: pal.onAccent1,
      heroBg: pal.surface,
      heroInk: pal.surfaceInk,
      metaInk: pal.ink,
    };
  }
  if (rhythmId === 'pastel-layered') {
    const pInk = ensureReadable(pal.ink, soft1, { minLc: 64, minWcag: 4.8 });
    return {
      canvasBg: lightPaper,
      isDarkCanvas: pal.isDark,
      lineCol: hexWithAlpha(pal.ink, 0.45),
      blocks: [soft1, soft2, soft3, pal.surface, lightPaper],
      focalBg: pal.accent2,
      focalInk: pal.onAccent2,
      heroBg: pal.surface,
      heroInk: pal.surfaceInk,
      metaInk: pInk,
    };
  }
  if (rhythmId === 'inverted-band') {
    const invInk = ensureReadable('#FAF8F2', darkBase, { minLc: 72, minWcag: 6.5 });
    return {
      canvasBg: pal.bg,
      isDarkCanvas: pal.isDark,
      lineCol: pal.ink,
      blocks: [pal.surface, pal.accent1, darkBase, pal.accent2, pal.bg],
      focalBg: pal.accent1,
      focalInk: pal.onAccent1,
      heroBg: darkBase,
      heroInk: invInk,
      metaInk: pal.ink,
    };
  }
  return {
    canvasBg: pal.bg,
    isDarkCanvas: pal.isDark,
    lineCol: pal.ink,
    blocks: [pal.bg, pal.surface, pal.surfaceAlt, soft1, pal.accent1],
    focalBg: pal.accent1,
    focalInk: pal.onAccent1,
    heroBg: pal.surface,
    heroInk: pal.surfaceInk,
    metaInk: pal.ink,
  };
}

/* =========================================================================
 * 5. Layer Renderers: Partition (+ Multi-Photo Collage Slots), Cinematic Lighting,
 *    Disjoint Boxes, Frame, Ornament
 * ========================================================================= */
function polygonAreaAndBounds(poly) {
  let area2 = 0;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    area2 += x1 * y2 - x2 * y1;
    if (x1 < minX) minX = x1;
    if (y1 < minY) minY = y1;
    if (x1 > maxX) maxX = x1;
    if (y1 > maxY) maxY = y1;
  }
  return {
    area: Math.abs(area2) * 0.5,
    x: minX,
    y: minY,
    w: Math.max(1, maxX - minX),
    h: Math.max(1, maxY - minY),
  };
}

function buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx, extraOverlay = '') {
  const { images, mediaStyle, uid, pal } = mediaCtx;
  const filterCss = getMediaFilterCss(mediaStyle);
  const filterAttr = filterCss && filterCss !== 'none' ? ` style="filter:${filterCss};"` : '';
  const duoFill = mediaStyle === 'duotone' ? (pal?.accent1 || '#4F7CFF') : '';
  const defs = [];
  const bodies = [];
  let photoCount = 0;

  cells.forEach((cell, idx) => {
    if (cell.imgIdx !== undefined && cell.imgIdx >= 0 && images[cell.imgIdx]) {
      const clipId = `cl-pc-${uid}-${idx}`;
      const bx = Number(cell.bounds.x || 0).toFixed(1);
      const by = Number(cell.bounds.y || 0).toFixed(1);
      const bw = Math.max(1, Number(cell.bounds.w || w)).toFixed(1);
      const bh = Math.max(1, Number(cell.bounds.h || h)).toFixed(1);
      const imgHref = escapeHtml(images[cell.imgIdx]);
      defs.push(`<clipPath id="${clipId}">${cell.clipShape}</clipPath>`);
      const duoLayer = duoFill
        ? `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${duoFill}" fill-opacity="0.34" style="mix-blend-mode:multiply;"/>`
        : '';
      const transformAttr = cell.transform ? ` transform="${cell.transform}"` : '';
      bodies.push(
        `<g${transformAttr}>` +
          `<g clip-path="url(#${clipId})">` +
          `<image href="${imgHref}" x="${bx}" y="${by}" width="${bw}" height="${bh}" preserveAspectRatio="xMidYMid slice"${filterAttr}/>` +
          `${duoLayer}` +
          `</g>` +
          `${cell.strokeShape || ''}` +
          `</g>`
      );
      photoCount++;
    } else if (cell.fillShape) {
      bodies.push(cell.fillShape);
    }
  });

  return `<svg viewBox="0 0 ${w} ${h}" data-collage-slots="${photoCount}" style="${wrapStyle}"><defs>${defs.join('')}</defs>${bodies.join('')}${extraOverlay}</svg>`;
}

function assignTopAreaSlots(items, imgCount, getArea) {
  const ranked = items
    .map((item, idx) => ({ idx, area: getArea(item) }))
    .sort((a, b) => b.area - a.area);
  const map = new Map();
  const limit = Math.min(imgCount, ranked.length);
  for (let k = 0; k < limit; k++) {
    map.set(ranked[k].idx, k);
  }
  return map;
}

function renderPartitionLayer(spec, w, h, scheme, pal, rng, mediaCtx = null) {
  const { partition, variant, surface } = spec;
  const b = scheme.blocks;
  const isCollage = Boolean(mediaCtx && Array.isArray(mediaCtx.images) && mediaCtx.images.length >= 2);
  const imgCount = isCollage ? mediaCtx.images.length : 0;
  const isAirySurface = surface === 'cardless-air' || surface === 'frame-bleed' || surface === 'editorial-hairline';
  // Keep collage photos crisp and give airy abstract partitions bold legible structural presence
  const partOpacity = isCollage
    ? 0.96
    : isAirySurface
      ? (['roman-arch', 'polar-rings', 'horizon-bands', 'golden-grid', 'diagonal-blade', 'swiss-cross'].includes(partition) ? 0.62 : 0.48)
      : 1.0;
  const strokeW = isCollage
    ? (spec.frame === 'brutalist-hard' ? 4 : 2.6)
    : spec.frame === 'swiss-hairline' || isAirySurface ? 1.8 : spec.frame === 'brutalist-hard' ? 3.5 : 2.2;
  const strokeCol = isCollage ? scheme.canvasBg : isAirySurface ? hexWithAlpha(scheme.lineCol, 0.58) : scheme.lineCol;
  const wrapStyle = `position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1; opacity:${partOpacity};`;

  if (partition === 'bsp-mondrian') {
    const rects = buildBspRects(w, h, rng);
    if (isCollage) {
      const slotMap = assignTopAreaSlots(rects, imgCount, (r) => r.w * r.h);
      const cells = rects.map((r, i) => ({
        imgIdx: slotMap.has(i) ? slotMap.get(i) : -1,
        bounds: r,
        clipShape: `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`,
        strokeShape: `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        fillShape: `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
      }));
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      ${rects.map((r, i) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`).join('')}
    </svg>`;
  }

  if (partition === 'squarified-treemap') {
    const rects = buildTreemapRects(w, h, rng);
    if (isCollage) {
      const slotMap = assignTopAreaSlots(rects, imgCount, (r) => r.w * r.h);
      const cells = rects.map((r, i) => {
        const rx = r.x + 5, ry = r.y + 5, rw = Math.max(1, r.w - 10), rh = Math.max(1, r.h - 10);
        return {
          imgIdx: slotMap.has(i) ? slotMap.get(i) : -1,
          bounds: { x: rx, y: ry, w: rw, h: rh },
          clipShape: `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="10"/>`,
          strokeShape: `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="10" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
          fillShape: `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="10" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        };
      });
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      ${rects.map((r, i) => `<rect x="${r.x + 5}" y="${r.y + 5}" width="${Math.max(0, r.w - 10)}" height="${Math.max(0, r.h - 10)}" rx="10" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`).join('')}
    </svg>`;
  }

  if (partition === 'voronoi-mosaic') {
    const count = 6 + (variant % 3);
    const sites = [];
    for (let i = 0; i < count; i++) {
      sites.push([w * (0.12 + rng() * 0.76), h * (0.12 + rng() * 0.76)]);
    }
    const cells = computeVoronoiCells(w, h, sites);
    if (isCollage) {
      const polys = cells
        .map((poly, idx) => (poly.length >= 3 ? { poly, idx, ...polygonAreaAndBounds(poly) } : null))
        .filter(Boolean);
      const slotMap = assignTopAreaSlots(polys, imgCount, (p) => p.area);
      const svgCells = polys.map((p, k) => {
        const pts = p.poly.map((pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
        return {
          imgIdx: slotMap.has(k) ? slotMap.get(k) : -1,
          bounds: p,
          clipShape: `<polygon points="${pts}"/>`,
          strokeShape: `<polygon points="${pts}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}" stroke-linejoin="round"/>`,
          fillShape: `<polygon points="${pts}" fill="${b[p.idx % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}" stroke-linejoin="round"/>`,
        };
      });
      return buildCollageSvg(w, h, wrapStyle, svgCells, strokeCol, strokeW, mediaCtx);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      ${cells.map((poly, i) => {
        if (poly.length < 3) return '';
        const pts = poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        return `<polygon points="${pts}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}" stroke-linejoin="round"/>`;
      }).join('')}
    </svg>`;
  }

  if (partition === 'golden-grid') {
    const flipX = variant % 2 === 1;
    const flipY = Math.floor(variant / 2) % 2 === 1;
    const gx = flipX ? w * 0.382 : w * 0.618;
    const gy = flipY ? h * 0.382 : h * 0.618;
    const quads = [
      { x: 0, y: 0, w: gx, h: gy },
      { x: gx, y: 0, w: w - gx, h: gy },
      { x: 0, y: gy, w: gx, h: h - gy },
      { x: gx, y: gy, w: w - gx, h: h - gy },
    ];
    if (isCollage) {
      const order = imgCount === 2 ? [0, 3] : imgCount === 3 ? [0, 1, 2] : [0, 1, 2, 3];
      const slotMap = new Map(order.map((qIdx, imgI) => [qIdx, imgI]));
      const cells = quads.map((q, i) => ({
        imgIdx: slotMap.has(i) ? slotMap.get(i) : -1,
        bounds: q,
        clipShape: `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}"/>`,
        strokeShape: `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        fillShape: `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${b[i]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
      }));
      const spiral = `<path d="M 0 ${gy} A ${gx} ${gy} 0 0 1 ${gx} 0" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-dasharray="6 5" opacity="0.72"/>`;
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx, spiral);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      <rect x="0" y="0" width="${gx}" height="${gy}" fill="${b[0]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="${gx}" y="0" width="${w - gx}" height="${gy}" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="0" y="${gy}" width="${gx}" height="${h - gy}" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="${gx}" y="${gy}" width="${w - gx}" height="${h - gy}" fill="${b[3]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <path d="M 0 ${gy} A ${gx} ${gy} 0 0 1 ${gx} 0" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-dasharray="6 5" opacity="0.6"/>
    </svg>`;
  }

  if (partition === 'diagonal-blade') {
    const dir = variant % 2 === 0 ? 1 : -1;
    const yA = h * (dir > 0 ? 0.30 : 0.62);
    const yB = h * (dir > 0 ? 0.62 : 0.30);
    const band = h * 0.22;
    if (isCollage) {
      const blades = [
        [[0, 0], [w, 0], [w, yB], [0, yA]],
        [[0, yA], [w, yB], [w, yB + band], [0, yA + band]],
        [[0, yA + band], [w, yB + band], [w, h], [0, h]],
      ];
      const assign = imgCount === 2 ? [0, -1, 1] : [0, 1, 2];
      const cells = blades.map((poly, i) => {
        const pts = poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        const bounds = polygonAreaAndBounds(poly);
        return {
          imgIdx: assign[i],
          bounds,
          clipShape: `<polygon points="${pts}"/>`,
          strokeShape: `<polygon points="${pts}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
          fillShape: `<polygon points="${pts}" fill="${b[i === 1 ? 2 : i === 2 ? 1 : 0]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        };
      });
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      <polygon points="0,0 ${w},0 ${w},${yB} 0,${yA}" fill="${b[0]}"/>
      <polygon points="0,${yA} ${w},${yB} ${w},${yB + band} 0,${yA + band}" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <polygon points="0,${yA + band} ${w},${yB + band} ${w},${h} 0,${h}" fill="${b[1]}"/>
    </svg>`;
  }

  if (partition === 'polar-rings') {
    const cx = w * (variant % 3 === 0 ? 0.5 : variant % 3 === 1 ? 0.32 : 0.68);
    const cy = h * (Math.floor(variant / 3) % 2 === 0 ? 0.38 : 0.52);
    const R = Math.min(w, h) * 0.44;
    if (isCollage) {
      const discs = [
        { cx: w * 0.32, cy: h * 0.32, r: Math.min(w, h) * 0.30 },
        { cx: w * 0.70, cy: h * 0.60, r: Math.min(w, h) * 0.27 },
        { cx: w * 0.28, cy: h * 0.74, r: Math.min(w, h) * 0.21 },
        { cx: w * 0.72, cy: h * 0.24, r: Math.min(w, h) * 0.19 },
      ].slice(0, imgCount);
      const cells = discs.map((d, i) => ({
        imgIdx: i,
        bounds: { x: d.cx - d.r, y: d.cy - d.r, w: d.r * 2, h: d.r * 2 },
        clipShape: `<circle cx="${d.cx}" cy="${d.cy}" r="${d.r}"/>`,
        strokeShape: `<circle cx="${d.cx}" cy="${d.cy}" r="${d.r}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
      }));
      const guides =
        `<circle cx="${cx}" cy="${cy}" r="${R * 1.18}" fill="none" stroke="${scheme.lineCol}" stroke-width="1.4" stroke-dasharray="6 6" opacity="0.45"/>` +
        `<line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${scheme.lineCol}" stroke-width="1.1" opacity="0.25"/>` +
        `<line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${scheme.lineCol}" stroke-width="1.1" opacity="0.25"/>`;
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx, guides);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      <circle cx="${cx}" cy="${cy}" r="${R * 1.18}" fill="${b[1]}" fill-opacity="0.55" stroke="${strokeCol}" stroke-width="1.5" stroke-dasharray="6 6"/>
      <circle cx="${cx}" cy="${cy}" r="${R * 0.84}" fill="${b[2]}" fill-opacity="0.72" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <circle cx="${cx}" cy="${cy}" r="${R * 0.52}" fill="${b[3]}" fill-opacity="0.85" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${strokeCol}" stroke-width="1.2" opacity="0.28"/>
      <line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${strokeCol}" stroke-width="1.2" opacity="0.28"/>
    </svg>`;
  }

  if (partition === 'roman-arch') {
    if (isCollage) {
      const cols = imgCount === 3 ? 3 : 2;
      const rows = imgCount === 4 ? 2 : 1;
      const gapX = w * 0.045;
      const gapY = h * 0.04;
      const padX = w * 0.06;
      const padY = h * 0.09;
      const aw = (w - padX * 2 - gapX * (cols - 1)) / cols;
      const ah = (h - padY * 2 - gapY * (rows - 1)) / rows;
      const r = Math.min(aw * 0.5, ah * 0.45);
      const cells = [];
      for (let i = 0; i < imgCount; i++) {
        const c = i % cols;
        const row = Math.floor(i / cols);
        const ax = padX + c * (aw + gapX);
        const ay = padY + row * (ah + gapY);
        const dPath = `M ${ax} ${ay + ah} V ${ay + r} A ${r} ${r} 0 0 1 ${ax + aw} ${ay + r} V ${ay + ah} Z`;
        cells.push({
          imgIdx: i,
          bounds: { x: ax, y: ay, w: aw, h: ah },
          clipShape: `<path d="${dPath}"/>`,
          strokeShape: `<path d="${dPath}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        });
      }
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    const twin = variant % 2 === 1;
    if (twin) {
      const aw = w * 0.41;
      const gap = w * 0.06;
      const lx = w * 0.06;
      const rx = lx + aw + gap;
      const archH = h * 0.78;
      const topY = h * 0.11;
      const r = aw * 0.5;
      return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
        <path d="M ${lx} ${topY + archH} V ${topY + r} A ${r} ${r} 0 0 1 ${lx + aw} ${topY + r} V ${topY + archH} Z" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <path d="M ${rx} ${topY + archH} V ${topY + r} A ${r} ${r} 0 0 1 ${rx + aw} ${topY + r} V ${topY + archH} Z" fill="${b[2]}" fill-opacity="0.75" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      </svg>`;
    }
    const aw = w * 0.72;
    const lx = (w - aw) * 0.5;
    const r = aw * 0.5;
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      <path d="M ${lx} ${h} V ${h * 0.14 + r} A ${r} ${r} 0 0 1 ${lx + aw} ${h * 0.14 + r} V ${h} Z" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <path d="M ${lx + 24} ${h} V ${h * 0.18 + r * 0.85} A ${r * 0.85} ${r * 0.85} 0 0 1 ${lx + aw - 24} ${h * 0.18 + r * 0.85} V ${h} Z" fill="none" stroke="${strokeCol}" stroke-width="1.5" opacity="0.45"/>
    </svg>`;
  }

  if (partition === 'stepped-terrace') {
    const rtl = variant % 2 === 1;
    if (isCollage) {
      const bandH = h / imgCount;
      const cells = [];
      for (let i = 0; i < imgCount; i++) {
        const inset = (imgCount - 1 - i) * w * 0.075;
        const x = rtl ? 0 : inset;
        const sw = w - inset;
        const y = i * bandH;
        cells.push({
          imgIdx: i,
          bounds: { x, y, w: sw, h: bandH },
          clipShape: `<rect x="${x}" y="${y}" width="${sw}" height="${bandH}"/>`,
          strokeShape: `<rect x="${x}" y="${y}" width="${sw}" height="${bandH}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        });
      }
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    const steps = [0.08, 0.30, 0.56, 0.78];
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      ${steps.map((sy, i) => {
        const inset = (3 - i) * w * 0.13;
        const x = rtl ? 0 : inset;
        const sw = w - inset;
        return `<rect x="${x}" y="${h * sy}" width="${sw}" height="${h * (1 - sy)}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`;
      }).join('')}
    </svg>`;
  }

  if (partition === 'swiss-cross') {
    const cx = w * (variant % 3 === 0 ? 0.62 : variant % 3 === 1 ? 0.38 : 0.5);
    const cy = h * (Math.floor(variant / 3) % 2 === 0 ? 0.44 : 0.56);
    if (isCollage) {
      const quads = [
        { x: 0, y: 0, w: cx, h: cy },
        { x: cx, y: 0, w: w - cx, h: cy },
        { x: 0, y: cy, w: cx, h: h - cy },
        { x: cx, y: cy, w: w - cx, h: h - cy },
      ];
      const order = imgCount === 2 ? [0, 3] : imgCount === 3 ? [0, 1, 2] : [0, 1, 2, 3];
      const slotMap = new Map(order.map((qIdx, imgI) => [qIdx, imgI]));
      const cells = quads.map((q, i) => ({
        imgIdx: slotMap.has(i) ? slotMap.get(i) : -1,
        bounds: q,
        clipShape: `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}"/>`,
        strokeShape: '',
        fillShape: `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${b[[0, 2, 1, 3][i]]}"/>`,
      }));
      const crossLines =
        `<line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${strokeCol}" stroke-width="${Math.max(3, strokeW)}"/>` +
        `<line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${strokeCol}" stroke-width="${Math.max(3, strokeW)}"/>`;
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx, crossLines);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      <rect x="0" y="0" width="${cx}" height="${cy}" fill="${b[0]}"/>
      <rect x="${cx}" y="0" width="${w - cx}" height="${cy}" fill="${b[2]}"/>
      <rect x="0" y="${cy}" width="${cx}" height="${h - cy}" fill="${b[1]}"/>
      <rect x="${cx}" y="${cy}" width="${w - cx}" height="${h - cy}" fill="${b[3]}"/>
      <line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${strokeCol}" stroke-width="${Math.max(2.5, strokeW)}"/>
      <line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${strokeCol}" stroke-width="${Math.max(2.5, strokeW)}"/>
    </svg>`;
  }

  if (partition === 'vertical-stripes') {
    if (isCollage) {
      const ratios =
        imgCount === 2 ? [0.48, 0.52] : imgCount === 3 ? [0.30, 0.34, 0.36] : [0.22, 0.24, 0.26, 0.28];
      let curX = 0;
      const cells = ratios.map((wf, i) => {
        const cw = w * wf;
        const rect = { x: curX, y: 0, w: cw, h };
        curX += cw;
        return {
          imgIdx: i,
          bounds: rect,
          clipShape: `<rect x="${rect.x}" y="0" width="${rect.w}" height="${h}"/>`,
          strokeShape: `<rect x="${rect.x}" y="0" width="${rect.w}" height="${h}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        };
      });
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    const widths = [0.14, 0.18, 0.30, 0.38];
    let curX = 0;
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      ${widths.map((wf, i) => {
        const cw = w * wf;
        const el = `<rect x="${curX}" y="0" width="${cw}" height="${h}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`;
        curX += cw;
        return el;
      }).join('')}
    </svg>`;
  }

  if (partition === 'horizon-bands') {
    if (isCollage) {
      const bandH = h / imgCount;
      const cells = [];
      for (let i = 0; i < imgCount; i++) {
        const y = i * bandH;
        cells.push({
          imgIdx: i,
          bounds: { x: 0, y, w, h: bandH },
          clipShape: `<rect x="0" y="${y}" width="${w}" height="${bandH}"/>`,
          strokeShape: `<rect x="0" y="${y}" width="${w}" height="${bandH}" fill="none" stroke="${strokeCol}" stroke-width="${strokeW}"/>`,
        });
      }
      return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
    }
    const y1 = h * 0.24;
    const y2 = h * 0.64;
    const wave = variant % 2 === 1;
    const midPath = wave
      ? `M 0 ${y2} Q ${w * 0.25} ${y2 - 30} ${w * 0.5} ${y2} T ${w} ${y2} L ${w} ${h} L 0 ${h} Z`
      : `M 0 ${y2} L ${w} ${y2} L ${w} ${h} L 0 ${h} Z`;
    return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
      <rect x="0" y="0" width="${w}" height="${y1}" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="0" y="${y1}" width="${w}" height="${y2 - y1}" fill="${b[0]}"/>
      <path d="${midPath}" fill="${b[3]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    </svg>`;
  }

  if (isCollage) {
    const layouts = {
      2: [
        { x: w * 0.08, y: h * 0.10, w: w * 0.58, h: h * 0.42, rot: -4 + (variant % 3) },
        { x: w * 0.32, y: h * 0.44, w: w * 0.60, h: h * 0.44, rot: 4 - (variant % 3) },
      ],
      3: [
        { x: w * 0.06, y: h * 0.08, w: w * 0.52, h: h * 0.36, rot: -4 },
        { x: w * 0.42, y: h * 0.26, w: w * 0.52, h: h * 0.36, rot: 3.5 },
        { x: w * 0.12, y: h * 0.54, w: w * 0.54, h: h * 0.36, rot: -2.5 },
      ],
      4: [
        { x: w * 0.06, y: h * 0.07, w: w * 0.45, h: h * 0.38, rot: -3.5 },
        { x: w * 0.49, y: h * 0.10, w: w * 0.45, h: h * 0.38, rot: 3 },
        { x: w * 0.08, y: h * 0.52, w: w * 0.45, h: h * 0.38, rot: 2.5 },
        { x: w * 0.48, y: h * 0.50, w: w * 0.46, h: h * 0.38, rot: -3 },
      ],
    };
    const cards = layouts[Math.min(4, Math.max(2, imgCount))];
    const cells = cards.map((c, i) => ({
      imgIdx: i,
      bounds: { x: c.x, y: c.y, w: c.w, h: c.h },
      transform: `rotate(${c.rot} ${(c.x + c.w * 0.5).toFixed(1)} ${(c.y + c.h * 0.5).toFixed(1)})`,
      clipShape: `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="12"/>`,
      strokeShape: `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="12" fill="none" stroke="${strokeCol}" stroke-width="${Math.max(3, strokeW)}"/>`,
    }));
    return buildCollageSvg(w, h, wrapStyle, cells, strokeCol, strokeW, mediaCtx);
  }

  return `<svg viewBox="0 0 ${w} ${h}" style="${wrapStyle}">
    <g transform="rotate(${-5 + (variant % 5)} ${w * 0.35} ${h * 0.32})">
      <rect x="${w * 0.08}" y="${h * 0.12}" width="${w * 0.56}" height="${h * 0.38}" rx="12" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    </g>
    <g transform="rotate(${4 - (variant % 4)} ${w * 0.65} ${h * 0.65})">
      <rect x="${w * 0.30}" y="${h * 0.44}" width="${w * 0.60}" height="${h * 0.40}" rx="12" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    </g>
  </svg>`;
}

/**
 * v3.1 Cinematic Atmospheric Lighting Layer (z-index: 3 behind content, or soft overlay at z-index: 16).
 */
function renderAtmosphericLightingLayer(spec, w, h, focalBox, scheme, pal) {
  const { lighting } = spec;
  if (!lighting || lighting === 'none') return '';

  const fcx = Math.round(((focalBox.x + focalBox.w * 0.5) / w) * 100);
  const fcy = Math.round(((focalBox.y + focalBox.h * 0.5) / h) * 100);

  if (lighting === 'mesh-glow') {
    const c1 = hexWithAlpha(pal.accent1, scheme.isDarkCanvas ? 0.36 : 0.30);
    const c2 = hexWithAlpha(pal.accent2, scheme.isDarkCanvas ? 0.28 : 0.24);
    const c3 = hexWithAlpha(pal.accent3, scheme.isDarkCanvas ? 0.18 : 0.18);
    return `<div style="position:absolute; inset:0; z-index:3; pointer-events:none; background:
      radial-gradient(circle at ${fcx}% ${fcy}%, ${c1} 0%, transparent 56%),
      radial-gradient(circle at ${100 - fcx}% ${Math.min(92, fcy + 34)}%, ${c2} 0%, transparent 58%),
      radial-gradient(circle at 50% 12%, ${c3} 0%, transparent 48%);"></div>`;
  }

  if (lighting === 'spotlight') {
    const glow = scheme.isDarkCanvas ? 'rgba(255,250,238,0.18)' : hexWithAlpha(pal.accent1, 0.20);
    const vig = scheme.isDarkCanvas ? 'rgba(0,0,0,0.46)' : 'rgba(20,18,14,0.14)';
    return `<div style="position:absolute; inset:0; z-index:3; pointer-events:none; background:
      radial-gradient(circle at ${fcx}% ${fcy}%, ${glow} 0%, transparent 50%),
      radial-gradient(ellipse at 50% 50%, transparent 52%, ${vig} 100%);"></div>`;
  }

  if (lighting === 'sunbeam-slant') {
    const rayCol = scheme.isDarkCanvas ? 'rgba(255, 240, 200, 0.14)' : 'rgba(255, 248, 224, 0.42)';
    const shCol = scheme.isDarkCanvas ? 'rgba(0, 0, 0, 0.18)' : 'rgba(20, 18, 14, 0.06)';
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; z-index:16; pointer-events:none; mix-blend-mode:soft-light;">
      <polygon points="0,0 ${w * 0.42},0 ${w * 0.88},${h} ${w * 0.32},${h}" fill="${rayCol}"/>
      <polygon points="${w * 0.54},0 ${w * 0.74},0 ${w},${h * 0.64} ${w * 0.88},${h}" fill="${rayCol}" opacity="0.72"/>
      <polygon points="0,${h * 0.45} ${w * 0.24},${h} 0,${h}" fill="${shCol}"/>
    </svg>`;
  }

  if (lighting === 'horizon-haze') {
    const topTint = hexWithAlpha(pal.accent2, scheme.isDarkCanvas ? 0.22 : 0.16);
    const botTint = hexWithAlpha(scheme.canvasBg, 0.64);
    return `<div style="position:absolute; inset:0; z-index:3; pointer-events:none; background:
      linear-gradient(180deg, ${topTint} 0%, transparent 44%, ${botTint} 100%);"></div>`;
  }

  return '';
}

function computeDisjointBoxes(spec, grid, safe) {
  const { sx, sy, sw, sh } = safe;
  const scMeta = SYNTH_SCALES.find((x) => x.id === spec.scale) || SYNTH_SCALES[1];
  const isAiry = spec.surface === 'cardless-air' || spec.surface === 'frame-bleed' || spec.surface === 'editorial-hairline';
  const gap = isAiry ? 26 : 16;
  const r = scMeta.focalRatio;
  const wide = grid.spec.isWide;

  switch (spec.placement) {
    case 'focal-tl-hero-br': {
      const fw = Math.round(sw * (wide ? 0.44 : 0.54));
      const fh = Math.round(sh * (wide ? 0.54 : 0.44));
      const hw = Math.round(sw * (wide ? 0.54 : isAiry ? 0.72 : 0.78));
      const hh = Math.round(sh - fh - gap);
      return {
        focalBox: { x: sx, y: sy, w: fw, h: fh, bleedDir: [-1, -1] },
        heroBox: { x: sx + sw - hw, y: sy + fh + gap, w: hw, h: Math.max(120, hh), alignEnd: true },
      };
    }
    case 'focal-tr-hero-bl': {
      const fw = Math.round(sw * (wide ? 0.44 : 0.54));
      const fh = Math.round(sh * (wide ? 0.54 : 0.44));
      const hw = Math.round(sw * (wide ? 0.54 : isAiry ? 0.72 : 0.78));
      const hh = Math.round(sh - fh - gap);
      return {
        focalBox: { x: sx + sw - fw, y: sy, w: fw, h: fh, bleedDir: [1, -1] },
        heroBox: { x: sx, y: sy + fh + gap, w: hw, h: Math.max(120, hh) },
      };
    }
    case 'focal-left-hero-right': {
      const fw = Math.round(sw * clamp(r, 0.38, 0.48));
      const hw = sw - fw - gap;
      return {
        focalBox: { x: sx, y: sy, w: fw, h: sh, bleedDir: [-1, 0] },
        heroBox: { x: sx + fw + gap, y: sy, w: hw, h: sh },
      };
    }
    case 'focal-right-hero-left': {
      const fw = Math.round(sw * clamp(r, 0.38, 0.48));
      const hw = sw - fw - gap;
      return {
        focalBox: { x: sx + hw + gap, y: sy, w: fw, h: sh, bleedDir: [1, 0] },
        heroBox: { x: sx, y: sy, w: hw, h: sh },
      };
    }
    case 'focal-side90-hero-gallery': {
      const fw = Math.round(sw * 0.34);
      const hw = sw - fw - gap;
      return {
        focalBox: { x: sx, y: sy, w: fw, h: sh, rotate90: true, bleedDir: [-1, 0] },
        heroBox: { x: sx + fw + gap, y: sy, w: hw, h: sh },
      };
    }
    case 'focal-center-hero-pedestal': {
      const fh = Math.round(sh * clamp(r + 0.06, 0.46, 0.58));
      const fw = Math.round(Math.min(sw * 0.82, fh * 1.18));
      const hh = sh - fh - gap;
      return {
        focalBox: { x: sx + Math.round((sw - fw) * 0.5), y: sy, w: fw, h: fh, circular: spec.partition === 'polar-rings', bleedDir: [0, -1] },
        heroBox: { x: sx, y: sy + fh + gap, w: sw, h: Math.max(110, hh), centered: true },
      };
    }
    case 'vertical-spine-seal': {
      const hw = Math.round(Math.max(112, sw * 0.32));
      const fw = sw - hw - gap;
      return {
        focalBox: { x: sx, y: sy + Math.round(sh * 0.14), w: Math.min(fw, Math.round(sw * 0.54)), h: Math.round(sh * 0.54), bleedDir: [-1, 0] },
        heroBox: { x: sx + sw - hw, y: sy, w: hw, h: sh, vertical: true },
      };
    }
    case 'hero-top-focal-bot': {
      const hh = Math.round(sh * (wide ? 0.42 : 0.38));
      const fh = Math.max(120, sh - hh - gap);
      return {
        focalBox: { x: sx, y: sy + hh + gap, w: sw, h: fh, bleedDir: [0, 1] },
        heroBox: { x: sx, y: sy, w: sw, h: hh },
      };
    }
    case 'magazine-masthead': {
      const hh = Math.round(sh * (wide ? 0.36 : 0.31));
      const fh = Math.max(120, sh - hh - gap);
      const fw = Math.round(sw * (wide ? 0.72 : 0.88));
      return {
        focalBox: { x: sx + Math.round((sw - fw) * 0.5), y: sy + hh + gap, w: fw, h: fh, bleedDir: [0, 1] },
        heroBox: { x: sx, y: sy, w: sw, h: hh, centered: true, masthead: true },
      };
    }
    case 'cinema-subtitle-bar': {
      const hh = Math.max(96, Math.round(sh * (wide ? 0.30 : 0.24)));
      const fh = Math.max(130, sh - hh - gap);
      return {
        focalBox: { x: sx, y: sy, w: sw, h: fh, bleedDir: [0, -1] },
        heroBox: { x: sx, y: sy + fh + gap, w: sw, h: hh, centered: true, cinemaSub: true },
      };
    }
    case 'diagonal-cascade': {
      const fw = Math.round(sw * (wide ? 0.46 : 0.58));
      const fh = Math.round(sh * (wide ? 0.52 : 0.44));
      const hw = Math.round(sw * (wide ? 0.56 : 0.74));
      const hh = Math.max(115, sh - fh - gap);
      return {
        focalBox: { x: sx + Math.round(sw * 0.06), y: sy, w: fw, h: fh, tiltDeg: -3, bleedDir: [-1, -1] },
        heroBox: { x: sx + sw - hw, y: sy + fh + gap, w: hw, h: hh, tiltDeg: 2.5 },
      };
    }
    case 'corner-pin-negative': {
      const fw = Math.round(sw * (wide ? 0.34 : 0.40));
      const fh = Math.round(sh * (wide ? 0.40 : 0.30));
      const hw = Math.round(sw * (wide ? 0.60 : 0.72));
      const hh = Math.round(sh * (wide ? 0.46 : 0.36));
      return {
        focalBox: { x: sx + sw - fw, y: sy, w: fw, h: fh, bleedDir: [1, -1] },
        heroBox: { x: sx, y: sy + sh - hh, w: hw, h: hh },
      };
    }
    case 'center-belt-split': {
      const fh = Math.round(sh * 0.38);
      const hh = Math.max(112, Math.round(sh * 0.30));
      const beltY = sy + fh + Math.round(gap * 0.8);
      return {
        focalBox: { x: sx + Math.round(sw * 0.1), y: sy, w: Math.round(sw * 0.8), h: fh, bleedDir: [0, -1] },
        heroBox: { x: 0, y: Math.min(grid.h - hh - grid.pad.bottom, beltY), w: grid.w, h: hh, centered: true, belt: true },
      };
    }
    case 'framed-island-plaque': {
      const fw = Math.round(sw * (wide ? 0.56 : 0.74));
      const fh = Math.round(sh * (wide ? 0.54 : 0.48));
      const hw = Math.round(sw * (wide ? 0.56 : 0.68));
      const hh = Math.max(110, sh - fh - gap - Math.round(sh * 0.06));
      return {
        focalBox: { x: sx + Math.round((sw - fw) * 0.5), y: sy + Math.round(sh * 0.05), w: fw, h: fh, island: true, bleedDir: [0, -1] },
        heroBox: { x: sx, y: sy + sh - hh, w: hw, h: hh },
      };
    }
    case 'left-spine-right-stage': {
      const hw = Math.round(Math.max(112, sw * 0.32));
      const fw = sw - hw - gap;
      return {
        focalBox: { x: sx + hw + gap + Math.round(Math.max(0, fw - Math.min(fw, sw * 0.56)) * 0.5), y: sy + Math.round(sh * 0.14), w: Math.min(fw, Math.round(sw * 0.56)), h: Math.round(sh * 0.56), bleedDir: [1, 0] },
        heroBox: { x: sx, y: sy, w: hw, h: sh, vertical: true },
      };
    }
    case 'focal-top-hero-bot':
    default: {
      const fh = Math.round(sh * clamp(r + 0.04, 0.44, 0.56));
      const hh = sh - fh - gap;
      return {
        focalBox: { x: sx, y: sy, w: sw, h: fh, bleedDir: [0, -1] },
        heroBox: { x: sx, y: sy + fh + gap, w: sw, h: Math.max(110, hh) },
      };
    }
  }
}

function renderFrameChromeLayer(spec, w, h, safe, scheme, pal, rng) {
  const { frame } = spec;
  const col = scheme.lineCol;

  if (frame === 'swiss-hairline') {
    const { sx, sy, sw, sh } = safe;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:14;">
      <rect x="${sx - 10}" y="${sy - 10}" width="${sw + 20}" height="${sh + 20}" fill="none" stroke="${col}" stroke-width="1.5"/>
      <path d="M ${sx - 18} ${sy - 10} H ${sx - 2} M ${sx - 10} ${sy - 18} V ${sy - 2} M ${sx + sw + 2} ${sy - 10} H ${sx + sw + 18} M ${sx + sw + 10} ${sy - 18} V ${sy - 2} M ${sx - 18} ${sy + sh + 10} H ${sx - 2} M ${sx - 10} ${sy + sh + 2} V ${sy + sh + 18} M ${sx + sw + 2} ${sy + sh + 10} H ${sx + sw + 18} M ${sx + sw + 10} ${sy + sh + 2} V ${sy + sh + 18}" stroke="${col}" stroke-width="1.8"/>
    </svg>`;
  }

  if (frame === 'passe-partout') {
    const m = Math.round(Math.min(w, h) * 0.055);
    return `<div style="position:absolute; inset:0; border:${m}px solid ${pal.surface}; box-shadow:inset 0 0 0 2px ${col}; pointer-events:none; z-index:14;"></div>`;
  }

  if (frame === 'stamp-scallop') {
    const matte = shiftOklch(pal.bg, pal.isDark ? 0.09 : -0.10, 0.01, 0);
    const m = 14;
    const iw = w - m * 2;
    const ih = h - m * 2;
    const dots = [];
    const step = 22;
    const rad = 6.8;
    const rim = hexWithAlpha(pal.ink, 0.38);
    for (let x = step; x < iw; x += step) {
      dots.push(`<circle cx="${m + x}" cy="${m}" r="${rad}" fill="${matte}" stroke="${rim}" stroke-width="1.3"/>`);
      dots.push(`<circle cx="${m + x}" cy="${h - m}" r="${rad}" fill="${matte}" stroke="${rim}" stroke-width="1.3"/>`);
    }
    for (let y = step; y < ih; y += step) {
      dots.push(`<circle cx="${m}" cy="${m + y}" r="${rad}" fill="${matte}" stroke="${rim}" stroke-width="1.3"/>`);
      dots.push(`<circle cx="${w - m}" cy="${m + y}" r="${rad}" fill="${matte}" stroke="${rim}" stroke-width="1.3"/>`);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:14;">
      <path d="M 0 0 H ${w} V ${h} H 0 Z M ${m} ${m} V ${h - m} H ${w - m} V ${m} Z" fill="${matte}" fill-rule="evenodd"/>
      ${dots.join('')}
    </svg>`;
  }

  if (frame === 'ticket-notch') {
    const matte = shiftOklch(pal.bg, pal.isDark ? 0.09 : -0.10, 0.01, 0);
    const midY = Math.round(h * 0.5);
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:14;">
      <rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="18" fill="none" stroke="${col}" stroke-width="3.2"/>
      <line x1="28" y1="${midY}" x2="${w - 28}" y2="${midY}" stroke="${col}" stroke-width="2.2" stroke-dasharray="8 8" opacity="0.55"/>
      <circle cx="10" cy="${midY}" r="18" fill="${matte}" stroke="${col}" stroke-width="3"/>
      <circle cx="${w - 10}" cy="${midY}" r="18" fill="${matte}" stroke="${col}" stroke-width="3"/>
    </svg>`;
  }

  if (frame === 'torn-paper') {
    const midY = Math.round(h * 0.52);
    const pathD = buildTornEdgePath(0, midY - 12, w, midY + 14, rng, 28, 8);
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:4;">
      <path d="${pathD} L ${w} ${h} L 0 ${h} Z" fill="${pal.surface}" fill-opacity="0.34"/>
      <path d="${pathD}" fill="none" stroke="${col}" stroke-width="2.8"/>
    </svg>`;
  }

  if (frame === 'giant-brackets') {
    const m = 22;
    const arm = Math.round(Math.min(w, h) * 0.14);
    const sw = 7;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:14;">
      <path d="M ${m + arm} ${m} H ${m} V ${h - m} H ${m + arm}" fill="none" stroke="${pal.accent1}" stroke-width="${sw}" stroke-linecap="square"/>
      <path d="M ${w - m - arm} ${m} H ${w - m} V ${h - m} H ${w - m - arm}" fill="none" stroke="${pal.accent2}" stroke-width="${sw}" stroke-linecap="square"/>
    </svg>`;
  }

  return '';
}

function renderOrnamentLayer(spec, w, h, safe, scheme, pal) {
  const { ornament } = spec;
  if (ornament === 'none') return '';
  const col = scheme.lineCol;

  if (ornament === 'swiss-ticks') {
    const ticks = [];
    for (let x = 24; x < w - 20; x += 24) {
      const len = x % 72 === 0 ? 14 : 7;
      ticks.push(`<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="${col}" stroke-width="1.6" opacity="0.55"/>`);
      ticks.push(`<line x1="${x}" y1="${h}" x2="${x}" y2="${h - len}" stroke="${col}" stroke-width="1.6" opacity="0.55"/>`);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:13;">${ticks.join('')}</svg>`;
  }

  if (ornament === 'dashed-guides') {
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:13;">
      <circle cx="${w * 0.5}" cy="${h * 0.45}" r="${Math.min(w, h) * 0.36}" fill="none" stroke="${col}" stroke-width="1.6" stroke-dasharray="6 7" opacity="0.45"/>
      <line x1="0" y1="${h * 0.382}" x2="${w}" y2="${h * 0.382}" stroke="${col}" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.35"/>
    </svg>`;
  }

  if (ornament === 'corner-stamps') {
    const badge = `DIR·${String(spec.variant + 1).padStart(2, '0')}`;
    return `<div class="mono" style="position:absolute; right:${Math.max(16, w - safe.sx - safe.sw)}px; top:${Math.max(14, safe.sy - 24)}px; z-index:15; font-size:11px; font-weight:900; letter-spacing:0.16em; color:${scheme.metaInk}; opacity:0.75; pointer-events:none;">[ ${badge} ]</div>`;
  }

  if (ornament === 'bauhaus-shapes') {
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:13;">
      <circle cx="${w - 42}" cy="44" r="16" fill="${pal.accent2}" stroke="${col}" stroke-width="2.2"/>
      <polygon points="24,${h - 24} 56,${h - 24} 40,${h - 52}" fill="${pal.accent3}" stroke="${col}" stroke-width="2.2"/>
    </svg>`;
  }

  if (ornament === 'wave-divider') {
    const y = h * 0.5;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:13;">
      <path d="M 16 ${y} Q ${w * 0.25} ${y - 22} ${w * 0.5} ${y} T ${w - 16} ${y}" fill="none" stroke="${pal.accent2}" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>
    </svg>`;
  }

  if (ornament === 'washi-tape') {
    return `<div style="position:absolute; left:${safe.sx + 20}px; top:${Math.max(8, safe.sy - 10)}px; width:92px; height:22px; background:${hexWithAlpha(pal.accent3, 0.78)}; border-left:2px dashed ${hexWithAlpha(pal.ink, 0.25)}; border-right:2px dashed ${hexWithAlpha(pal.ink, 0.25)}; transform:rotate(-7deg); z-index:15; pointer-events:none;"></div>
    <div style="position:absolute; right:${Math.max(16, w - safe.sx - safe.sw + 10)}px; bottom:${Math.max(12, h - safe.sy - safe.sh - 4)}px; width:84px; height:20px; background:${hexWithAlpha(pal.accent2, 0.74)}; transform:rotate(6deg); z-index:15; pointer-events:none;"></div>`;
  }

  if (ornament === 'halftone-accent') {
    const dots = [];
    for (let y = 18; y < 120; y += 16) {
      for (let x = 18; x < 120; x += 16) {
        dots.push(`<circle cx="${w - x}" cy="${y}" r="2.6" fill="${col}" opacity="0.32"/>`);
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:13;">${dots.join('')}</svg>`;
  }

  return '';
}

/* =========================================================================
 * 6. Dynamic Archetype Resolver (Traits + Harmony + Director's Mind Render)
 * ========================================================================= */
const _synthCache = new Map();
const SYNTH_CACHE_MAX = 2048;

export function getSynthHarmonyTag(id) {
  const s = decodeSynthSpec(id);
  const fr = SYNTH_FRAMES[s.indices[2]];
  const rh = SYNTH_RHYTHMS[s.indices[3]];
  const or = SYNTH_ORNAMENTS[s.indices[5]];
  const li = SYNTH_LIGHTINGS[s.indices[8]];
  const isEast = s.placement === 'vertical-spine-seal' || s.placement === 'left-spine-right-stage';
  return {
    era: clamp(fr.retro * -0.45 + (s.partition === 'voronoi-mosaic' ? 0.35 : 0), -0.9, 0.9),
    culture: isEast ? -0.75 : 0.25,
    energy: clamp(rh.energy + or.energy * 0.65 + li.energy * 0.5, 0.10, 0.85),
    finish: s.surface === 'frosted-float' ? 'glow' : fr.finish,
    hand: fr.hand,
  };
}

function renderSynthSpec(spec, scPad, { grid, pal, copy, genome, typoTreat, uid }) {
  const { w, h, pad, spec: aspectSpec } = grid;
  const compact = isCompactAspect(aspectSpec);
  const rng = createMulberry32(((genome?.seed || 42) ^ (spec.variant * 2654435761)) >>> 0);
  const scheme = resolveRhythmScheme(spec.rhythm, pal);
  const collageImages = copy._ctx?.collageEnabled && Array.isArray(copy._ctx?.effectiveImages) ? copy._ctx.effectiveImages : [];
  const isCollageActive = collageImages.length >= 2;
  const mediaCtx = isCollageActive
    ? {
        images: collageImages,
        mediaStyle: copy._ctx?.mediaStyle || 'original',
        uid: uid || `sy${(genome?.seed || 42) >>> 0}`,
        pal,
      }
    : null;

  const extraInset = spec.frame === 'passe-partout' ? 24 : spec.frame === 'stamp-scallop' || spec.frame === 'ticket-notch' ? 16 : spec.frame === 'giant-brackets' ? 16 : 0;
  const pTop = Math.round(pad.top * (aspectSpec.id === '9:16' ? 1.0 : scPad) + extraInset);
  const pBot = Math.round(pad.bottom * (aspectSpec.id === '9:16' ? 1.0 : scPad) + extraInset);
  const pLeft = Math.round(pad.left * scPad + extraInset);
  const pRight = Math.round(footRightPad(grid, pad.right * scPad) + extraInset);
  const safe = {
    sx: pLeft,
    sy: pTop,
    sw: Math.max(200, w - pLeft - pRight),
    sh: Math.max(220, h - pTop - pBot),
  };

  const { focalBox, heroBox } = computeDisjointBoxes(spec, grid, safe);
  const hCls = typoTreat?.heroClass || '';
  const rad = spec.frame === 'brutalist-hard' ? 14 : spec.frame === 'swiss-hairline' || spec.frame === 'full-bleed' ? 4 : 10;
  const isBrutal = spec.frame === 'brutalist-hard';
  const surf = spec.surface || 'solid-card';

  // Only rotate 90deg for horizontal metrics / vector totems; keep upright for CJK single glyphs & user photos
  const fMode = copy._ctx?.focalMode || 'metric';
  const doRotate90 = Boolean(focalBox.rotate90 && fMode !== 'glyph' && fMode !== 'user-image');
  const focalMinSide = Math.min(focalBox.w, focalBox.h);
  const focalAvail = doRotate90 ? focalBox.h * 0.72 : focalBox.w * 0.82;
  const bleedBoost = surf === 'frame-bleed' ? 1.30 : surf === 'cardless-air' ? 1.12 : 1.0;
  const maxFocalPx = Math.round(Math.min(compact ? 124 : 104, focalMinSide * 0.58) * bleedBoost);
  const numSize = fitFontPx(copy.bigNum, focalAvail * bleedBoost, Math.max(48, maxFocalPx), 44);
  const focalRad = focalBox.circular ? '50%' : `${rad}px`;
  const focalTilt = focalBox.tiltDeg
    ? `transform:rotate(${focalBox.tiltDeg}deg);`
    : spec.partition === 'floating-collage'
      ? `transform:rotate(${(spec.variant % 2 === 0 ? -3 : 3)}deg);`
      : '';

  // Compute surface-specific visual styling & APCA-safe inks (Breaks Box-in-Box!)
  const canvasHeroInk = ensureReadable(scheme.heroInk, scheme.canvasBg, { minLc: 72, minWcag: 6.5 });
  const canvasFocalInk = ensureReadable(pal.accent1, scheme.canvasBg, { minLc: 54, minWcag: 3.8 });
  const hairlineCol = hexWithAlpha(canvasHeroInk, 0.48);

  let focalContainerStyle = '';
  let heroContainerStyle = '';
  let activeFocalInk = scheme.focalInk;
  let activeHeroInk = scheme.heroInk;
  let heroAccentDash = '';

  if (surf === 'cardless-air') {
    activeFocalInk = canvasFocalInk;
    activeHeroInk = canvasHeroInk;
    focalContainerStyle = `background:transparent; border:none; box-shadow:none; overflow:visible;`;
    heroContainerStyle = `background:transparent; border:none; box-shadow:none; overflow:visible;`;
    heroAccentDash = `<div style="width:36px; height:3.5px; background:${canvasFocalInk}; margin-bottom:10px;"></div>`;
  } else if (surf === 'frame-bleed') {
    activeFocalInk = canvasFocalInk;
    activeHeroInk = canvasHeroInk;
    const [bx, by] = focalBox.bleedDir || [0, -1];
    const tx = Math.round(bx * 26);
    const ty = Math.round(by * 22);
    focalContainerStyle = `background:transparent; border:none; box-shadow:none; overflow:visible; transform:translate(${tx}px, ${ty}px) scale(1.12);`;
    heroContainerStyle = `background:transparent; border-top:2px solid ${hairlineCol}; box-shadow:none; border-radius:0;`;
    heroAccentDash = '';
  } else if (surf === 'editorial-hairline') {
    activeFocalInk = canvasFocalInk;
    activeHeroInk = canvasHeroInk;
    focalContainerStyle = `background:${hexWithAlpha(pal.accent1, scheme.isDarkCanvas ? 0.12 : 0.08)}; border:1.5px solid ${hairlineCol}; box-shadow:none; border-radius:${focalRad};`;
    heroContainerStyle = `background:transparent; border-top:1.5px solid ${hairlineCol}; border-left:2px solid ${canvasFocalInk}; box-shadow:none; border-radius:0;`;
  } else if (surf === 'frosted-float') {
    const glassBgF = hexWithAlpha(scheme.focalBg, 0.78);
    const glassBgH = hexWithAlpha(scheme.heroBg, scheme.isDarkCanvas ? 0.72 : 0.78);
    const glassRim = hexWithAlpha(scheme.isDarkCanvas ? '#FFFFFF' : pal.ink, 0.24);
    focalContainerStyle = `background:${glassBgF}; border:1.5px solid ${glassRim}; border-radius:${focalRad}; box-shadow:0 18px 42px rgba(0,0,0,0.18); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px);`;
    heroContainerStyle = `background:${glassBgH}; border:1.5px solid ${glassRim}; border-radius:${rad}px; box-shadow:0 18px 42px rgba(0,0,0,0.16); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px);`;
  } else {
    // 'solid-card'
    const cardBorder = isBrutal
      ? `3.5px solid ${pal.ink}`
      : spec.frame === 'full-bleed'
        ? `1.5px solid ${hexWithAlpha(scheme.lineCol, 0.28)}`
        : `2px solid ${scheme.lineCol}`;
    const cardShadow = isBrutal
      ? `7px 7px 0 ${pal.ink}`
      : spec.rhythm === 'pastel-layered'
        ? `0 14px 32px ${pal.shadowKey}`
        : 'none';
    focalContainerStyle = `background:${scheme.focalBg}; border:${cardBorder}; border-radius:${focalRad}; box-shadow:${cardShadow};`;
    heroContainerStyle = `background:${scheme.heroBg}; border:${cardBorder}; border-radius:${rad}px; box-shadow:${cardShadow};`;
  }

  // Guard headline & focal contrast over rich multi-photo collage partitions on airy/cardless surfaces
  if (isCollageActive && (surf === 'cardless-air' || surf === 'frame-bleed' || surf === 'editorial-hairline')) {
    const scrimBg = hexWithAlpha(scheme.canvasBg, 0.84);
    const scrimBorder = hexWithAlpha(canvasHeroInk, 0.24);
    heroContainerStyle = `background:${scrimBg}; border:1.5px solid ${scrimBorder}; border-radius:${rad}px; box-shadow:0 12px 30px rgba(0,0,0,0.18); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);`;
    if (fMode !== 'user-image') {
      focalContainerStyle = `background:${scrimBg}; border:1.5px solid ${scrimBorder}; border-radius:${focalRad}; box-shadow:0 10px 26px rgba(0,0,0,0.16); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px);`;
    }
  }

  // Placement-specific architectural accents (v1.3.0: Belt, Masthead, Cinema Sub, Gallery Island)
  if (heroBox.belt) {
    const beltBg = pal.ink;
    activeHeroInk = ensureReadable(pal.bg, beltBg, { minLc: 72, minWcag: 6.5 });
    heroContainerStyle = `background:${beltBg}; border-top:3px solid ${pal.accent1}; border-bottom:3px solid ${pal.accent1}; border-radius:0; box-shadow:0 12px 30px rgba(0,0,0,0.24);`;
    heroAccentDash = '';
  } else if (heroBox.cinemaSub) {
    const subBg = 'rgba(12, 14, 20, 0.88)';
    activeHeroInk = ensureReadable('#F7DC6F', '#0C0E14', { minLc: 72, minWcag: 6.5 });
    heroContainerStyle = `background:${subBg}; border-top:2px solid ${hexWithAlpha(pal.accent2, 0.72)}; border-bottom:2px solid ${hexWithAlpha(pal.accent2, 0.72)}; border-radius:4px; box-shadow:0 10px 26px rgba(0,0,0,0.26);`;
    heroAccentDash = '';
  } else if (heroBox.masthead) {
    heroContainerStyle = `${heroContainerStyle} border-top:4px solid ${activeHeroInk}; border-bottom:2px solid ${activeHeroInk}; border-radius:0;`;
    heroAccentDash = '';
  }
  if (focalBox.island && (surf === 'cardless-air' || surf === 'editorial-hairline')) {
    focalContainerStyle = `background:${pal.surface}; border:2.5px solid ${pal.ink}; border-radius:${rad}px; box-shadow:0 20px 44px rgba(0,0,0,0.22);`;
    activeFocalInk = ensureReadable(pal.surfaceInk, pal.surface, { minLc: 66, minWcag: 5.0 });
  }

  // Hero Box Sizing
  let heroInnerHtml = '';
  if (heroBox.vertical) {
    const len = Math.max(5, String(copy.title || '').replace(/\|/g, '').length);
    const heroFontSize = Math.round(clamp((heroBox.h * 0.78) / (len * 0.85), 36, compact ? 58 : 50));
    heroInnerHtml = `<div class="cl-hero cl-tate ${hCls}" style="font-size:${heroFontSize}px; font-weight:900; color:${activeHeroInk}; max-height:${heroBox.h - 24}px;">${renderVerticalSpineHtml(copy.title)}</div>`;
  } else {
    const fitted = fitPunchHeadline(copy.title, Math.max(140, heroBox.w - 32), compact ? 58 : 54, 36, copy.keyword);
    heroInnerHtml = `<div class="cl-hero ${hCls}" style="font-size:${fitted.size}px; color:${activeHeroInk}; width:100%;">${fitted.html}</div>`;
  }

  const heroTilt = heroBox.tiltDeg
    ? `transform:rotate(${heroBox.tiltDeg}deg);`
    : spec.partition === 'floating-collage' && surf === 'solid-card'
      ? `transform:rotate(${(spec.variant % 2 === 0 ? 2 : -2)}deg);`
      : '';
  const hideChrome = Boolean(copy._ctx?.hideChrome && copy._ctx?.contentMode !== 'data-promo');
  const brandLabel = copy.brand
    ? `<span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.14em; color:${activeHeroInk}; opacity:0.65;">${escapeHtml(copy.brand)}</span>`
    : '';
  const ctaLabel = !hideChrome && copy.ctaPrimary
    ? `<span class="mono" style="font-size:13px; font-weight:900; color:${activeHeroInk}; opacity:0.78;">${escapeHtml(copy.ctaPrimary)} →</span>`
    : '';
  const isCardClass = surf === 'solid-card' || surf === 'frosted-float' ? 'cl-card' : '';
  // When multi-photo collage already showcases 2-4 photos across the partition cells,
  // avoid stamping a redundant single-photo box on top when focalMode is 'user-image'.
  const focalHtml =
    isCollageActive && fMode === 'user-image'
      ? ''
      : `<!-- Director-Styled Mathematically Disjoint Focal Zone -->
      <div class="${isCardClass}" style="position:absolute; left:${focalBox.x}px; top:${focalBox.y}px; width:${focalBox.w}px; height:${focalBox.h}px; z-index:11; color:${activeFocalInk}; padding:14px; display:flex; align-items:center; justify-content:center; ${focalContainerStyle} ${focalTilt}">
        <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${activeFocalInk}; ${doRotate90 ? 'transform:rotate(90deg); white-space:nowrap;' : 'text-align:center;'}">${renderBigNumHtml(copy.bigNum)}</div>
      </div>`;

  return `<div style="position:absolute; inset:0; background:${scheme.canvasBg}; z-index:0;"></div>
      ${renderPartitionLayer(spec, w, h, scheme, pal, rng, mediaCtx)}
      ${renderAtmosphericLightingLayer(spec, w, h, focalBox, scheme, pal)}
      ${renderFrameChromeLayer(spec, w, h, safe, scheme, pal, rng)}
      ${renderOrnamentLayer(spec, w, h, safe, scheme, pal)}

      ${focalHtml}

      <!-- Director-Styled Mathematically Disjoint Hero Zone -->
      <div class="${isCardClass}" style="position:absolute; left:${heroBox.x}px; top:${heroBox.y}px; width:${heroBox.w}px; height:${heroBox.h}px; z-index:12; color:${activeHeroInk}; padding:${heroBox.vertical ? '14px 10px' : surf === 'cardless-air' && !isCollageActive ? '8px 6px' : '16px 18px'}; display:flex; flex-direction:column; justify-content:space-between; align-items:${heroBox.centered ? 'center' : heroBox.vertical ? 'center' : 'flex-start'}; text-align:${heroBox.centered ? 'center' : 'left'}; ${heroContainerStyle} ${heroTilt}">
        ${!heroBox.vertical && brandLabel ? `<div>${brandLabel}</div>` : ''}
        <div style="margin:auto 0; width:100%; display:flex; flex-direction:column; align-items:${heroBox.centered || heroBox.vertical ? 'center' : 'flex-start'};">${!heroBox.vertical ? heroAccentDash : ''}${heroInnerHtml}</div>
        ${!heroBox.vertical && ctaLabel ? `<div style="width:100%; border-top:1.5px solid ${hexWithAlpha(activeHeroInk, 0.2)}; padding-top:8px; display:flex; justify-content:space-between; align-items:center;">${ctaLabel}</div>` : ''}
      </div>`;
}

class SynthArchetype {
  constructor(id, spec, P, PL, SC, SU, traits) {
    this.id = id;
    this.name = `合成 · ${P.name} × ${SU.name}`;
    this.family = 'procedural-synth';
    this.grammar = P.grammar;
    this.topology = PL.topology;
    this.synthSpec = spec;
    this.traits = traits;
    this._scPad = SC.padMult;
    this._directorNote = null;
  }

  get directorNote() {
    if (this._directorNote === null) {
      this._directorNote = generateDirectorNote(this.synthSpec);
    }
    return this._directorNote;
  }

  render(args) {
    return renderSynthSpec(this.synthSpec, this._scPad, args);
  }
}

export function resolveSynthArchetype(id) {
  const hit = _synthCache.get(id);
  if (hit) return hit;
  const spec = decodeSynthSpec(id);
  const [pi, pli, fri, rhi, sci, ori, , sui, lii] = spec.indices;
  const P = SYNTH_PARTITIONS[pi];
  const PL = SYNTH_PLACEMENTS[pli];
  const FR = SYNTH_FRAMES[fri];
  const RH = SYNTH_RHYTHMS[rhi];
  const SC = SYNTH_SCALES[sci];
  const OR = SYNTH_ORNAMENTS[ori];
  const SU = SYNTH_SURFACES[sui];
  const LI = SYNTH_LIGHTINGS[lii];

  const traits = {
    minimalism: clamp((P.min + FR.min + RH.min + SC.min + OR.min + SU.min) / 6, -1, 1),
    warmth:     clamp(RH.dark < 0 ? 0.24 : -0.28 + (LI.id === 'sunbeam-slant' ? 0.25 : 0), -1, 1),
    saturation: clamp(RH.sat, -1, 1),
    darkness:   clamp(RH.dark, -1, 1),
    retro:      clamp(FR.retro, -1, 1),
    tech:       clamp(FR.hand > 0.85 && RH.dark > 0.2 ? 0.55 : -0.15, -1, 1),
    organic:    clamp(P.id === 'voronoi-mosaic' || FR.id === 'torn-paper' || LI.id === 'mesh-glow' ? 0.45 : -0.50, -1, 1),
    symmetry:   clamp((P.sym + PL.sym) * 0.5, -1, 1),
    drama:      clamp((P.drama + PL.drama + SU.drama) / 3, -1, 1),
    eastern:    PL.id === 'vertical-spine-seal' || PL.id === 'left-spine-right-stage' ? 0.88 : -0.20,
    tactile:    clamp((FR.tactile + SU.tactile) * 0.5, -1, 1),
    geometric:  clamp(P.geom, -1, 1),
  };

  const archObj = new SynthArchetype(id, spec, P, PL, SC, SU, traits);
  if (_synthCache.size >= SYNTH_CACHE_MAX) _synthCache.clear();
  _synthCache.set(id, archObj);
  return archObj;
}
