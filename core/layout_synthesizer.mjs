/**
 * ChooseLove v3.0 Infinite Procedural Layout Synthesizer (core/layout_synthesizer.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies, 0 Emoji):
 * Decomposes graphic poster architecture into 6 orthogonal mathematical Lego genes:
 *   1. partition (12) — BSP Mondrian, Squarified Treemap, True Voronoi Tessellation, Golden Φ Grid,
 *                       Diagonal Blade, Polar Rings, Roman Arch, Stepped Terrace, Swiss Cross,
 *                       Vertical Stripes, Horizon Bands, Floating Collage
 *   2. placement (8)  — Disjoint mathematically guaranteed focalBox + heroBox sightlines (0% overlap!)
 *   3. frame     (8)  — Full-Bleed, Brutalist Hard, Swiss Hairline, Passe-Partout, Stamp Scallop,
 *                       Ticket Notch, Torn Paper, Giant Architectural Brackets
 *   4. rhythm    (6)  — Editorial Paper, High-Contrast Blocks, Monolith Dark, Duo Split,
 *                       Pastel Layered, Inverted Band
 *   5. scale     (5)  — Monumental, Balanced 62:38, Tight Poster, Airy Gallery, Asymmetric 75:25
 *   6. ornament  (8)  — None, Swiss Ticks, Dashed Guides, Corner Stamps, Bauhaus Shapes,
 *                       Wave Divider, Washi Tape, Halftone Accent
 *
 * Total combinatoric space: 12 x 8 x 8 x 6 x 5 x 8 = 184,320 structured archetypes x 36 continuous
 * geometric variants = 6.6M+ unique layouts, losslessly encoded as compact `synth:<7-char>` IDs.
 */

import { escapeHtml } from './typography.mjs';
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
 * 1. The 6 Orthogonal Layout Lego Axes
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

export const SYNTH_TOTAL_COMBINATIONS =
  SYNTH_PARTITIONS.length *
  SYNTH_PLACEMENTS.length *
  SYNTH_FRAMES.length *
  SYNTH_RHYTHMS.length *
  SYNTH_SCALES.length *
  SYNTH_ORNAMENTS.length;

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function idxOf(arr, idOrIdx, fallback = 0) {
  if (typeof idOrIdx === 'number' && Number.isFinite(idOrIdx)) {
    return ((idOrIdx | 0) % arr.length + arr.length) % arr.length;
  }
  const i = arr.findIndex((x) => x.id === idOrIdx);
  return i >= 0 ? i : fallback;
}

/* =========================================================================
 * 2. Compatibility Guard & Compact Lossless `synth:<7-char>` Codec
 * ========================================================================= */
export function isSynthArchetypeId(id) {
  return typeof id === 'string' && id.startsWith('synth:');
}

/**
 * Enforces graphic-design compatibility so incompatible pairings never degrade legibility.
 */
export function sanitizeSynthSpec(raw = {}) {
  let p = idxOf(SYNTH_PARTITIONS, raw.partition, 0);
  let pl = idxOf(SYNTH_PLACEMENTS, raw.placement, 0);
  let fr = idxOf(SYNTH_FRAMES, raw.frame, 0);
  let rh = idxOf(SYNTH_RHYTHMS, raw.rhythm, 0);
  let sc = idxOf(SYNTH_SCALES, raw.scale, 1);
  let or = idxOf(SYNTH_ORNAMENTS, raw.ornament, 0);
  const v = ((Number(raw.variant ?? 0) | 0) % 36 + 36) % 36;

  // Vertical East-Asian spine pairs best with calm vertical/editorial partitions, not chaotic polygons
  if (SYNTH_PLACEMENTS[pl].id === 'vertical-spine-seal') {
    const pId = SYNTH_PARTITIONS[p].id;
    if (pId === 'voronoi-mosaic' || pId === 'floating-collage' || pId === 'diagonal-blade') {
      p = idxOf(SYNTH_PARTITIONS, v % 3 === 0 ? 'vertical-stripes' : v % 3 === 1 ? 'horizon-bands' : 'golden-grid');
    }
    if (SYNTH_FRAMES[fr].id === 'torn-paper') fr = idxOf(SYNTH_FRAMES, 'passe-partout');
  }

  // 90-deg side wing pairs cleanly with non-circular horizontal/grid/vertical partitions
  if (SYNTH_PLACEMENTS[pl].id === 'focal-side90-hero-gallery' && SYNTH_PARTITIONS[p].id === 'polar-rings') {
    p = idxOf(SYNTH_PARTITIONS, 'vertical-stripes');
  }

  // Torn paper needs distinct horizontal/vertical zones, avoid pairing with passe-partout / stamp
  if (SYNTH_FRAMES[fr].id === 'torn-paper' && SYNTH_PLACEMENTS[pl].id === 'focal-center-hero-pedestal') {
    pl = idxOf(SYNTH_PLACEMENTS, 'focal-top-hero-bot');
  }

  return {
    partition: SYNTH_PARTITIONS[p].id,
    placement: SYNTH_PLACEMENTS[pl].id,
    frame: SYNTH_FRAMES[fr].id,
    rhythm: SYNTH_RHYTHMS[rh].id,
    scale: SYNTH_SCALES[sc].id,
    ornament: SYNTH_ORNAMENTS[or].id,
    variant: v,
    indices: [p, pl, fr, rh, sc, or, v],
  };
}

export function encodeSynthSpec(spec) {
  const s = sanitizeSynthSpec(spec);
  const [p, pl, fr, rh, sc, or, v] = s.indices;
  return `synth:${B36[p]}${B36[pl]}${B36[fr]}${B36[rh]}${B36[sc]}${B36[or]}${B36[v]}`;
}

export function decodeSynthSpec(id) {
  if (!isSynthArchetypeId(id)) return sanitizeSynthSpec({});
  const code = id.slice(6).toLowerCase();
  const read = (pos, max) => {
    const ch = code[pos];
    const idx = ch ? B36.indexOf(ch) : 0;
    return idx >= 0 ? idx % max : 0;
  };
  return sanitizeSynthSpec({
    partition: read(0, SYNTH_PARTITIONS.length),
    placement: read(1, SYNTH_PLACEMENTS.length),
    frame: read(2, SYNTH_FRAMES.length),
    rhythm: read(3, SYNTH_RHYTHMS.length),
    scale: read(4, SYNTH_SCALES.length),
    ornament: read(5, SYNTH_ORNAMENTS.length),
    variant: read(6, 36),
  });
}

/**
 * Samples a valid procedural synthesized layout ID respecting optional locked axes & topology constraints.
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

  const spec = {
    partition: pick(SYNTH_PARTITIONS, locked.partition),
    placement: locked.placement && placementPool.some((x) => x.id === locked.placement)
      ? locked.placement
      : placementPool[Math.floor(rng() * placementPool.length)].id,
    frame: pick(SYNTH_FRAMES, locked.frame),
    rhythm: pick(SYNTH_RHYTHMS, locked.rhythm),
    scale: pick(SYNTH_SCALES, locked.scale),
    ornament: pick(SYNTH_ORNAMENTS, locked.ornament),
    variant: Math.floor(rng() * 36),
  };
  return encodeSynthSpec(spec);
}

/**
 * Crossbreeds two synthesized layout IDs gene-by-gene across all 6 Lego dimensions!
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
    variant:   u < 0.5 ? sA.variant : sB.variant,
  });
}

/**
 * Mutates EXACTLY 1 of the 6 Lego dimensions (respecting lockedTopology when set).
 */
export function mutateSynthId(id, rng, opts = {}) {
  const s = decodeSynthSpec(id);
  const locked = opts.locked || {};
  const axes = ['partition', 'placement', 'frame', 'rhythm', 'scale', 'ornament'].filter((k) => !locked[k]);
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

  return encodeSynthSpec(next);
}

/* =========================================================================
 * 3. Mathematical Computational Geometry Engines (BSP, Treemap, True Voronoi)
 * ========================================================================= */
function buildBspRects(w, h, rng) {
  const rects = [{ x: 0, y: 0, w, h }];
  const splits = 4;
  for (let i = 0; i < splits; i++) {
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

/**
 * Pure-Math Sutherland-Hodgman Half-Plane Clipping Voronoi Tessellation (0 external deps!).
 * Given N site points inside [0, w] x [0, h], returns N exact convex polygon point arrays.
 */
export function computeVoronoiCells(w, h, sites) {
  const clipHalfPlane = (poly, ax, ay, bx, by) => {
    // Keep points closer to A than B: (P - M) . (B - A) <= 0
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
    const fBg = pal.accent1;
    return {
      canvasBg: darkBase,
      lineCol: hexWithAlpha(ink, 0.42),
      blocks: [shiftOklch(darkBase, 0.06, 0.01, 0), shiftOklch(darkBase, 0.11, 0.01, 0), pal.accent1, pal.accent2, shiftOklch(darkBase, 0.04, 0, 0)],
      focalBg: fBg,
      focalInk: pal.onAccent1,
      heroBg: shiftOklch(darkBase, 0.08, 0.01, 0),
      heroInk: ink,
      metaInk: ensureReadable(pal.accent2, darkBase, { minLc: 55, minWcag: 4.0 }),
    };
  }
  if (rhythmId === 'high-contrast-blocks') {
    return {
      canvasBg: pal.bg,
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
      lineCol: pal.ink,
      blocks: [pal.surface, pal.accent1, darkBase, pal.accent2, pal.bg],
      focalBg: pal.accent1,
      focalInk: pal.onAccent1,
      heroBg: darkBase,
      heroInk: invInk,
      metaInk: pal.ink,
    };
  }
  // Default: 'editorial-paper'
  return {
    canvasBg: pal.bg,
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
 * 5. Layer Renderers: Partition SVG, Disjoint Boxes, Frame, Ornament
 * ========================================================================= */
function renderPartitionLayer(spec, w, h, scheme, pal, rng) {
  const { partition, variant } = spec;
  const b = scheme.blocks;
  const strokeW = spec.frame === 'swiss-hairline' ? 1.5 : spec.frame === 'brutalist-hard' ? 3.5 : 2.2;
  const strokeCol = scheme.lineCol;

  if (partition === 'bsp-mondrian') {
    const rects = buildBspRects(w, h, rng);
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      ${rects.map((r, i) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`).join('')}
    </svg>`;
  }

  if (partition === 'squarified-treemap') {
    const rects = buildTreemapRects(w, h, rng);
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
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
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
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
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <rect x="0" y="0" width="${gx}" height="${gy}" fill="${b[0]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="${gx}" y="0" width="${w - gx}" height="${gy}" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="0" y="${gy}" width="${gx}" height="${h - gy}" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="${gx}" y="${gy}" width="${w - gx}" height="${h - gy}" fill="${b[3]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <path d="M 0 ${gy} A ${gx} ${gy} 0 0 1 ${gx} 0" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-dasharray="6 5" opacity="0.5"/>
    </svg>`;
  }

  if (partition === 'diagonal-blade') {
    const dir = variant % 2 === 0 ? 1 : -1;
    const yA = h * (dir > 0 ? 0.30 : 0.62);
    const yB = h * (dir > 0 ? 0.62 : 0.30);
    const band = h * 0.22;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <polygon points="0,0 ${w},0 ${w},${yB} 0,${yA}" fill="${b[0]}"/>
      <polygon points="0,${yA} ${w},${yB} ${w},${yB + band} 0,${yA + band}" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <polygon points="0,${yA + band} ${w},${yB + band} ${w},${h} 0,${h}" fill="${b[1]}"/>
    </svg>`;
  }

  if (partition === 'polar-rings') {
    const cx = w * (variant % 3 === 0 ? 0.5 : variant % 3 === 1 ? 0.32 : 0.68);
    const cy = h * (Math.floor(variant / 3) % 2 === 0 ? 0.38 : 0.52);
    const R = Math.min(w, h) * 0.44;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <circle cx="${cx}" cy="${cy}" r="${R * 1.18}" fill="${b[1]}" fill-opacity="0.55" stroke="${strokeCol}" stroke-width="1.5" stroke-dasharray="6 6"/>
      <circle cx="${cx}" cy="${cy}" r="${R * 0.84}" fill="${b[2]}" fill-opacity="0.72" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <circle cx="${cx}" cy="${cy}" r="${R * 0.52}" fill="${b[3]}" fill-opacity="0.85" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${strokeCol}" stroke-width="1.2" opacity="0.28"/>
      <line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${strokeCol}" stroke-width="1.2" opacity="0.28"/>
    </svg>`;
  }

  if (partition === 'roman-arch') {
    const twin = variant % 2 === 1;
    if (twin) {
      const aw = w * 0.41;
      const gap = w * 0.06;
      const lx = w * 0.06;
      const rx = lx + aw + gap;
      const archH = h * 0.78;
      const topY = h * 0.11;
      const r = aw * 0.5;
      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
        <path d="M ${lx} ${topY + archH} V ${topY + r} A ${r} ${r} 0 0 1 ${lx + aw} ${topY + r} V ${topY + archH} Z" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
        <path d="M ${rx} ${topY + archH} V ${topY + r} A ${r} ${r} 0 0 1 ${rx + aw} ${topY + r} V ${topY + archH} Z" fill="${b[2]}" fill-opacity="0.75" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      </svg>`;
    }
    const aw = w * 0.72;
    const lx = (w - aw) * 0.5;
    const r = aw * 0.5;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <path d="M ${lx} ${h} V ${h * 0.14 + r} A ${r} ${r} 0 0 1 ${lx + aw} ${h * 0.14 + r} V ${h} Z" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <path d="M ${lx + 24} ${h} V ${h * 0.18 + r * 0.85} A ${r * 0.85} ${r * 0.85} 0 0 1 ${lx + aw - 24} ${h * 0.18 + r * 0.85} V ${h} Z" fill="none" stroke="${strokeCol}" stroke-width="1.5" opacity="0.45"/>
    </svg>`;
  }

  if (partition === 'stepped-terrace') {
    const rtl = variant % 2 === 1;
    const steps = [0.08, 0.30, 0.56, 0.78];
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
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
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <rect x="0" y="0" width="${cx}" height="${cy}" fill="${b[0]}"/>
      <rect x="${cx}" y="0" width="${w - cx}" height="${cy}" fill="${b[2]}"/>
      <rect x="0" y="${cy}" width="${cx}" height="${h - cy}" fill="${b[1]}"/>
      <rect x="${cx}" y="${cy}" width="${w - cx}" height="${h - cy}" fill="${b[3]}"/>
      <line x1="${cx}" y1="0" x2="${cx}" y2="${h}" stroke="${strokeCol}" stroke-width="${Math.max(3, strokeW)}"/>
      <line x1="0" y1="${cy}" x2="${w}" y2="${cy}" stroke="${strokeCol}" stroke-width="${Math.max(3, strokeW)}"/>
    </svg>`;
  }

  if (partition === 'vertical-stripes') {
    const widths = [0.14, 0.18, 0.30, 0.38];
    let curX = 0;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      ${widths.map((wf, i) => {
        const cw = w * wf;
        const el = `<rect x="${curX}" y="0" width="${cw}" height="${h}" fill="${b[i % b.length]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>`;
        curX += cw;
        return el;
      }).join('')}
    </svg>`;
  }

  if (partition === 'horizon-bands') {
    const y1 = h * 0.24;
    const y2 = h * 0.64;
    const wave = variant % 2 === 1;
    const midPath = wave
      ? `M 0 ${y2} Q ${w * 0.25} ${y2 - 30} ${w * 0.5} ${y2} T ${w} ${y2} L ${w} ${h} L 0 ${h} Z`
      : `M 0 ${y2} L ${w} ${y2} L ${w} ${h} L 0 ${h} Z`;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <rect x="0" y="0" width="${w}" height="${y1}" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
      <rect x="0" y="${y1}" width="${w}" height="${y2 - y1}" fill="${b[0]}"/>
      <path d="${midPath}" fill="${b[3]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    </svg>`;
  }

  // 'floating-collage'
  return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
    <g transform="rotate(${-5 + (variant % 5)} ${w * 0.35} ${h * 0.32})">
      <rect x="${w * 0.08}" y="${h * 0.12}" width="${w * 0.56}" height="${h * 0.38}" rx="12" fill="${b[2]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    </g>
    <g transform="rotate(${4 - (variant % 4)} ${w * 0.65} ${h * 0.65})">
      <rect x="${w * 0.30}" y="${h * 0.44}" width="${w * 0.60}" height="${h * 0.40}" rx="12" fill="${b[1]}" stroke="${strokeCol}" stroke-width="${strokeW}"/>
    </g>
  </svg>`;
}

/**
 * Computes strictly disjoint (focalBox, heroBox) inside the safe area for all 8 placements.
 */
function computeDisjointBoxes(spec, grid, safe) {
  const { sx, sy, sw, sh } = safe;
  const scMeta = SYNTH_SCALES.find((x) => x.id === spec.scale) || SYNTH_SCALES[1];
  const gap = 16;
  const r = scMeta.focalRatio;
  const wide = grid.spec.isWide;

  switch (spec.placement) {
    case 'focal-tl-hero-br': {
      const fw = Math.round(sw * (wide ? 0.44 : 0.54));
      const fh = Math.round(sh * (wide ? 0.56 : 0.44));
      const hw = Math.round(sw * (wide ? 0.54 : 0.78));
      const hh = Math.round(sh - fh - gap);
      return {
        focalBox: { x: sx, y: sy, w: fw, h: fh },
        heroBox: { x: sx + sw - hw, y: sy + fh + gap, w: hw, h: Math.max(120, hh) },
      };
    }
    case 'focal-tr-hero-bl': {
      const fw = Math.round(sw * (wide ? 0.44 : 0.54));
      const fh = Math.round(sh * (wide ? 0.56 : 0.44));
      const hw = Math.round(sw * (wide ? 0.54 : 0.78));
      const hh = Math.round(sh - fh - gap);
      return {
        focalBox: { x: sx + sw - fw, y: sy, w: fw, h: fh },
        heroBox: { x: sx, y: sy + fh + gap, w: hw, h: Math.max(120, hh) },
      };
    }
    case 'focal-left-hero-right': {
      const fw = Math.round(sw * clamp(r, 0.38, 0.48));
      const hw = sw - fw - gap;
      return {
        focalBox: { x: sx, y: sy, w: fw, h: sh },
        heroBox: { x: sx + fw + gap, y: sy, w: hw, h: sh },
      };
    }
    case 'focal-right-hero-left': {
      const fw = Math.round(sw * clamp(r, 0.38, 0.48));
      const hw = sw - fw - gap;
      return {
        focalBox: { x: sx + hw + gap, y: sy, w: fw, h: sh },
        heroBox: { x: sx, y: sy, w: hw, h: sh },
      };
    }
    case 'focal-side90-hero-gallery': {
      const fw = Math.round(sw * 0.34);
      const hw = sw - fw - gap;
      return {
        focalBox: { x: sx, y: sy, w: fw, h: sh, rotate90: true },
        heroBox: { x: sx + fw + gap, y: sy, w: hw, h: sh },
      };
    }
    case 'focal-center-hero-pedestal': {
      const fh = Math.round(sh * clamp(r + 0.08, 0.48, 0.60));
      const fw = Math.round(Math.min(sw * 0.82, fh * 1.18));
      const hh = sh - fh - gap;
      return {
        focalBox: { x: sx + Math.round((sw - fw) * 0.5), y: sy, w: fw, h: fh, circular: spec.partition === 'polar-rings' },
        heroBox: { x: sx, y: sy + fh + gap, w: sw, h: Math.max(110, hh), centered: true },
      };
    }
    case 'vertical-spine-seal': {
      const hw = Math.round(Math.max(112, sw * 0.32));
      const fw = sw - hw - gap;
      return {
        focalBox: { x: sx, y: sy + Math.round(sh * 0.14), w: Math.min(fw, Math.round(sw * 0.54)), h: Math.round(sh * 0.54) },
        heroBox: { x: sx + sw - hw, y: sy, w: hw, h: sh, vertical: true },
      };
    }
    case 'focal-top-hero-bot':
    default: {
      const fh = Math.round(sh * clamp(r + 0.06, 0.44, 0.58));
      const hh = sh - fh - gap;
      return {
        focalBox: { x: sx, y: sy, w: sw, h: fh },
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
    return `<div style="position:absolute; inset:0; border:${m}px solid ${pal.surface}; box-shadow:inset 0 0 0 2.5px ${col}; pointer-events:none; z-index:14;"></div>`;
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
    const badge = `SYN·${String(spec.variant + 1).padStart(2, '0')}`;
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
 * 6. Dynamic Archetype Resolver (Traits + Harmony + Render + LRU Cache)
 * ========================================================================= */
const _synthCache = new Map();

export function getSynthHarmonyTag(id) {
  const s = decodeSynthSpec(id);
  const fr = SYNTH_FRAMES[s.indices[2]];
  const rh = SYNTH_RHYTHMS[s.indices[3]];
  const or = SYNTH_ORNAMENTS[s.indices[5]];
  const isEast = s.placement === 'vertical-spine-seal';
  return {
    era: clamp(fr.retro * -0.45 + (s.partition === 'voronoi-mosaic' ? 0.35 : 0), -0.9, 0.9),
    culture: isEast ? -0.75 : 0.25,
    energy: clamp(rh.energy + or.energy * 0.7, 0.12, 0.85),
    finish: fr.finish,
    hand: fr.hand,
  };
}

export function resolveSynthArchetype(id) {
  if (_synthCache.has(id)) return _synthCache.get(id);
  const spec = decodeSynthSpec(id);
  const [pi, pli, fri, rhi, sci, ori] = spec.indices;
  const P = SYNTH_PARTITIONS[pi];
  const PL = SYNTH_PLACEMENTS[pli];
  const FR = SYNTH_FRAMES[fri];
  const RH = SYNTH_RHYTHMS[rhi];
  const SC = SYNTH_SCALES[sci];
  const OR = SYNTH_ORNAMENTS[ori];

  const traits = {
    minimalism: clamp((P.min + FR.min + RH.min + SC.min + OR.min) / 5, -1, 1),
    warmth:     clamp(RH.dark < 0 ? 0.22 : -0.28, -1, 1),
    saturation: clamp(RH.sat, -1, 1),
    darkness:   clamp(RH.dark, -1, 1),
    retro:      clamp(FR.retro, -1, 1),
    tech:       clamp(FR.hand > 0.85 && RH.dark > 0.2 ? 0.55 : -0.15, -1, 1),
    organic:    clamp(P.id === 'voronoi-mosaic' || FR.id === 'torn-paper' ? 0.45 : -0.55, -1, 1),
    symmetry:   clamp((P.sym + PL.sym) * 0.5, -1, 1),
    drama:      clamp((P.drama + PL.drama) * 0.5, -1, 1),
    eastern:    PL.id === 'vertical-spine-seal' ? 0.88 : -0.20,
    tactile:    clamp(FR.tactile, -1, 1),
    geometric:  clamp(P.geom, -1, 1),
  };

  const archObj = {
    id,
    name: `合成 · ${P.name} × ${PL.name}`,
    family: 'procedural-synth',
    grammar: P.grammar,
    topology: PL.topology,
    synthSpec: spec,
    traits,
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, pad, spec: aspectSpec } = grid;
      const compact = isCompactAspect(aspectSpec);
      const rng = createMulberry32(((genome?.seed || 42) ^ (spec.variant * 2654435761)) >>> 0);
      const scheme = resolveRhythmScheme(spec.rhythm, pal);

      // Compute scale-modulated safe area respecting 9:16 & 16:9 platform clearance + frame inset
      const extraInset = spec.frame === 'passe-partout' ? 24 : spec.frame === 'stamp-scallop' || spec.frame === 'ticket-notch' ? 16 : spec.frame === 'giant-brackets' ? 16 : 0;
      const scPad = SC.padMult;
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

      // Only rotate 90deg for horizontal metrics / vector totems; keep upright for CJK single glyphs & user photos!
      const fMode = copy._ctx?.focalMode || 'metric';
      const doRotate90 = Boolean(focalBox.rotate90 && fMode !== 'glyph' && fMode !== 'user-image');
      const focalMinSide = Math.min(focalBox.w, focalBox.h);
      const focalAvail = doRotate90 ? focalBox.h * 0.72 : focalBox.w * 0.82;
      const maxFocalPx = Math.round(Math.min(compact ? 118 : 100, focalMinSide * 0.56));
      const numSize = fitFontPx(copy.bigNum, focalAvail, Math.max(46, maxFocalPx), 42);
      const focalRad = focalBox.circular ? '50%' : `${rad}px`;
      const focalTilt = spec.partition === 'floating-collage' ? `transform:rotate(${(spec.variant % 2 === 0 ? -3 : 3)}deg);` : '';

      // Hero Box Sizing
      let heroInnerHtml = '';
      let heroFontSize = 48;
      if (heroBox.vertical) {
        const len = Math.max(5, String(copy.title || '').replace(/\|/g, '').length);
        heroFontSize = Math.round(clamp((heroBox.h * 0.78) / (len * 0.85), 36, compact ? 58 : 50));
        heroInnerHtml = `<div class="cl-hero cl-tate ${hCls}" style="font-size:${heroFontSize}px; font-weight:900; color:${scheme.heroInk}; max-height:${heroBox.h - 24}px;">${renderVerticalSpineHtml(copy.title)}</div>`;
      } else {
        const fitted = fitPunchHeadline(copy.title, Math.max(140, heroBox.w - 36), compact ? 56 : 52, 36, copy.keyword);
        heroFontSize = fitted.size;
        heroInnerHtml = `<div class="cl-hero ${hCls}" style="font-size:${heroFontSize}px; color:${scheme.heroInk}; width:100%;">${fitted.html}</div>`;
      }

      const heroTilt = spec.partition === 'floating-collage' ? `transform:rotate(${(spec.variant % 2 === 0 ? 2 : -2)}deg);` : '';
      const hideChrome = Boolean(copy._ctx?.hideChrome && copy._ctx?.contentMode !== 'data-promo');
      const brandLabel = copy.brand ? `<span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.14em; color:${scheme.heroInk}; opacity:0.65;">${escapeHtml(copy.brand)}</span>` : '';
      const ctaLabel = !hideChrome && copy.ctaPrimary ? `<span class="mono" style="font-size:13px; font-weight:900; color:${scheme.heroInk}; opacity:0.78;">${escapeHtml(copy.ctaPrimary)} →</span>` : '';

      return `<div style="position:absolute; inset:0; background:${scheme.canvasBg}; z-index:0;"></div>
      ${renderPartitionLayer(spec, w, h, scheme, pal, rng)}
      ${renderFrameChromeLayer(spec, w, h, safe, scheme, pal, rng)}
      ${renderOrnamentLayer(spec, w, h, safe, scheme, pal)}

      <!-- Mathematically Disjoint Focal Container -->
      <div class="cl-card" style="position:absolute; left:${focalBox.x}px; top:${focalBox.y}px; width:${focalBox.w}px; height:${focalBox.h}px; z-index:11; background:${scheme.focalBg}; color:${scheme.focalInk}; border:${cardBorder}; border-radius:${focalRad}; box-shadow:${cardShadow}; padding:14px; display:flex; align-items:center; justify-content:center; overflow:hidden; ${focalTilt}">
        <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${scheme.focalInk}; ${doRotate90 ? 'transform:rotate(90deg); white-space:nowrap;' : 'text-align:center;'}">${renderBigNumHtml(copy.bigNum)}</div>
      </div>

      <!-- Mathematically Disjoint Editorial Hero Container -->
      <div class="cl-card" style="position:absolute; left:${heroBox.x}px; top:${heroBox.y}px; width:${heroBox.w}px; height:${heroBox.h}px; z-index:12; background:${scheme.heroBg}; color:${scheme.heroInk}; border:${cardBorder}; border-radius:${rad}px; box-shadow:${cardShadow}; padding:${heroBox.vertical ? '14px 10px' : '16px 18px'}; display:flex; flex-direction:column; justify-content:space-between; align-items:${heroBox.centered ? 'center' : heroBox.vertical ? 'center' : 'flex-start'}; text-align:${heroBox.centered ? 'center' : 'left'}; overflow:hidden; ${heroTilt}">
        ${!heroBox.vertical && brandLabel ? `<div>${brandLabel}</div>` : ''}
        <div style="margin:auto 0; width:100%; display:flex; justify-content:${heroBox.centered || heroBox.vertical ? 'center' : 'flex-start'};">${heroInnerHtml}</div>
        ${!heroBox.vertical && ctaLabel ? `<div style="width:100%; border-top:1.5px solid ${hexWithAlpha(scheme.heroInk, 0.2)}; padding-top:8px; display:flex; justify-content:space-between; align-items:center;">${ctaLabel}</div>` : ''}
      </div>`;
    },
  };

  if (_synthCache.size >= 512) _synthCache.clear();
  _synthCache.set(id, archObj);
  return archObj;
}
