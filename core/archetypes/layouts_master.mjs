/**
 * ChooseLove v2.2 Archetypes · Group D: 12 GitHub-Inspired Master Spatial Layouts
 * (core/archetypes/layouts_master.mjs)
 *
 * Pure ES Module (0 DOM, 0 runtime external dependencies, 100% open-source fonts, 0 CJK italic):
 *  1. mondrian-split    — Recursive binary Mondrian subdivision engine driven by genome.seed
 *  2. treemap-mosaic    — Bruls Squarified Treemap proportional information mosaic
 *  3. orbit-radial      — Polar concentric orbit rings with curved SVG <textPath> & satellite badges
 *  4. blob-portal       — Deterministic polar Catmull-Rom organic fluid Blob viewport
 *  5. rotated-swiss     — 15-deg full-bleed rotated CSS Grid poster (Swiss-in-CSS / Jen Simmons Labs)
 *  6. side-wing-90      — Left 34% full-height 90-deg clockwise monumental metric wing + right gallery
 *  7. swiss-quadrant    — Thick-ink 62:38 cross 4-quadrant high-contrast checkerboard
 *  8. obi-book-band     — Japanese hardcover Obi waist-band (top 56% gallery / bottom full-bleed split)
 *  9. ransom-collage    — Cutout ransom-note paper strips with translucent adhesive tape & sticker
 * 10. torn-wave-split   — Deterministic jagged SVG torn-paper diagonal split screen
 * 11. giant-bracket     — Full-bleed architectural square brackets [ ] with diagonal tension
 * 12. newspaper-front   — Classic broadsheet front page (left 2/3 masthead story + right 1/3 data rail)
 */

import { escapeHtml, panguSpacing } from '../typography.mjs';
import { hexWithAlpha, ensureReadable, createMulberry32 } from '../color_engine.mjs';
import {
  ICONS,
  isCompactAspect,
  fitFontPx,
  fitBalancedLines,
  fitPunchHeadline,
  renderBigNumHtml,
  safeWrapStyle,
  footRightPad,
} from './shared.mjs';

/* =========================================================================
 * Pure-Math Layout Geometry Solvers (Zero External Dependencies)
 * ========================================================================= */

/** Deterministic recursive binary Mondrian subdivision yielding 4-5 well-proportioned rectangles */
function subdivideMondrian(w, h, seed) {
  const rng = createMulberry32((seed ^ 0x9e3779b9) >>> 0);
  const rects = [{ x: 0, y: 0, w, h }];
  const targetCount = 4 + (seed % 2); // 4 or 5 blocks

  for (let step = 0; step < targetCount - 1; step++) {
    // Split the largest splittable rectangle along its longer dimension
    let bestIdx = 0;
    let bestArea = -1;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      const area = r.w * r.h;
      if (area > bestArea && (r.w > w * 0.34 || r.h > h * 0.32)) {
        bestArea = area;
        bestIdx = i;
      }
    }
    const r = rects.splice(bestIdx, 1)[0];
    const splitVert = r.w > r.h * 0.92 ? (r.h > h * 0.55 && rng() < 0.3 ? false : true) : (r.w > w * 0.58 && rng() < 0.45 ? true : false);
    const ratio = 0.38 + rng() * 0.24; // [0.38, 0.62] avoids razor slivers
    if (splitVert) {
      const w1 = Math.round(r.w * ratio);
      rects.push({ x: r.x, y: r.y, w: w1, h: r.h });
      rects.push({ x: r.x + w1, y: r.y, w: r.w - w1, h: r.h });
    } else {
      const h1 = Math.round(r.h * ratio);
      rects.push({ x: r.x, y: r.y, w: r.w, h: h1 });
      rects.push({ x: r.x, y: r.y + h1, w: r.w, h: r.h - h1 });
    }
  }
  return rects;
}

/** Authentic Bruls Squarified Treemap layout for arbitrary positive weights in box (0,0,W,H) */
function squarifiedTreemap(weights, W, H) {
  const total = weights.reduce((a, b) => a + b, 0);
  const areas = weights.map((wt, idx) => ({ idx, area: (wt / total) * W * H }));
  const placed = [];

  let x = 0, y = 0, rw = W, rh = H;

  const worstAspect = (row, sideLen) => {
    if (!row.length || sideLen <= 0) return Infinity;
    const s = row.reduce((acc, it) => acc + it.area, 0);
    const s2 = s * s;
    const side2 = sideLen * sideLen;
    let worst = 0;
    for (const it of row) {
      const r1 = (side2 * it.area) / s2;
      const r2 = s2 / (side2 * it.area);
      const a = Math.max(r1, r2);
      if (a > worst) worst = a;
    }
    return worst;
  };

  const layRow = (row) => {
    const s = row.reduce((acc, it) => acc + it.area, 0);
    if (rw >= rh) {
      const colW = s / rh;
      let cy = y;
      for (const it of row) {
        const ch = it.area / colW;
        placed.push({ idx: it.idx, x, y: cy, w: colW, h: ch });
        cy += ch;
      }
      x += colW;
      rw -= colW;
    } else {
      const rowH = s / rw;
      let cx = x;
      for (const it of row) {
        const cw = it.area / rowH;
        placed.push({ idx: it.idx, x: cx, y, w: cw, h: rowH });
        cx += cw;
      }
      y += rowH;
      rh -= rowH;
    }
  };

  let row = [];
  for (const item of areas) {
    const side = Math.min(rw, rh);
    if (!row.length || worstAspect([...row, item], side) <= worstAspect(row, side)) {
      row.push(item);
    } else {
      layRow(row);
      row = [item];
    }
  }
  if (row.length) layRow(row);
  return placed.sort((a, b) => a.idx - b.idx);
}

/** Deterministic closed Catmull-Rom -> Cubic Bezier organic polar Blob path */
function organicBlobPath(cx, cy, radiusX, radiusY, seed, ptsCount = 9) {
  const rng = createMulberry32((seed ^ 0x517cc1b7) >>> 0);
  const pts = [];
  for (let i = 0; i < ptsCount; i++) {
    const a = (i / ptsCount) * Math.PI * 2;
    const jitter = 0.78 + rng() * 0.34;
    pts.push([cx + Math.cos(a) * radiusX * jitter, cy + Math.sin(a) * radiusY * jitter]);
  }
  const p = (i) => pts[((i % ptsCount) + ptsCount) % ptsCount];
  let d = `M ${p(0)[0].toFixed(1)} ${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < ptsCount; i++) {
    const p0 = p(i - 1);
    const p1 = p(i);
    const p2 = p(i + 1);
    const p3 = p(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Deterministic jagged torn-paper edge polyline between two points */
function tornLinePoints(x1, y1, x2, y2, seed, steps = 28, amp = 9) {
  const rng = createMulberry32((seed ^ 0xa5a5a5a5) >>> 0);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const edgeDamp = i === 0 || i === steps ? 0 : 1;
    const jitter = (rng() - 0.5) * 2 * amp * edgeDamp;
    pts.push([x1 + dx * t + nx * jitter, y1 + dy * t + ny * jitter]);
  }
  return pts;
}

/** Splits a short headline into 3-4 cutout ransom-note chips without cutting English tokens */
function splitRansomTokens(raw) {
  const clean = panguSpacing(String(raw || '').trim());
  const parts = clean.split(/\s+/).filter(Boolean);
  const chunks = [];
  for (const part of parts) {
    if (/^[A-Za-z0-9%$+\-_.]+$/.test(part) || part.length <= 4) {
      chunks.push(part);
    } else {
      const mid = Math.ceil(part.length / 2);
      chunks.push(part.slice(0, mid), part.slice(mid));
    }
  }
  return chunks.slice(0, 6);
}

export const LAYOUTS_MASTER_ARCHETYPES = [
  /* 56. mondrian-split — Recursive Mondrian Binary Subdivision Engine */
  {
    id: 'mondrian-split',
    name: '递归蒙德里安色块分割',
    family: 'layout-masters',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.45, warmth: 0.15, saturation: 0.78, darkness: -0.35, retro: 0.65, tech: 0.1, organic: -0.92, symmetry: -0.35, drama: 0.78, eastern: -0.4, tactile: 0.25, geometric: 1.0 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const cells = subdivideMondrian(innerW, innerH, genome.seed || 42);
      // Pick largest cell for headline or metric, ensuring metric is NEVER vertically below headline in same column!
      const sorted = cells.map((c, idx) => ({ ...c, idx, area: c.w * c.h })).sort((a, b) => b.area - a.area);
      const c0 = sorted[0];
      const c1 = sorted[1];
      // Put bigNum in the higher/left-er of the top 2 cells, and hero in the other!
      const c0HigherOrLeft = (c0.y + c0.h * 0.5) < (c1.y + c1.h * 0.5) - 24 || (c0.x + c0.w * 0.5) < (c1.x + c1.w * 0.5);
      const numCellIdx = c0HigherOrLeft ? c0.idx : c1.idx;
      const heroCellIdx = c0HigherOrLeft ? c1.idx : c0.idx;
      const fills = [
        { bg: pal.accent1, fg: pal.onAccent1 },
        { bg: pal.accent2, fg: pal.onAccent2 },
        { bg: pal.accent3, fg: pal.onAccent3 },
        { bg: pal.ink, fg: pal.bg },
      ];
      const hCls = typoTreat?.heroClass || '';
      let decIdx = 0;

      const blocksHtml = cells.map((r, idx) => {
        if (idx === heroCellIdx) {
          const { html: heroHtml, size } = fitPunchHeadline(copy.title, Math.max(160, r.w - 28), compact ? 56 : 54, 38, copy.keyword);
          return `<div style="position:absolute; left:${r.x}px; top:${r.y}px; width:${r.w}px; height:${r.h}px; background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${pal.ink}; padding:16px; display:flex; flex-direction:column; justify-content:center; overflow:hidden;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>`;
        }
        if (idx === numCellIdx) {
          const numSize = fitFontPx(copy.bigNum, Math.max(130, r.w - 24), compact ? 114 : 98, 54);
          return `<div style="position:absolute; left:${r.x}px; top:${r.y}px; width:${r.w}px; height:${r.h}px; background:${pal.accent1}; color:${pal.onAccent1}; border:3px solid ${pal.ink}; padding:14px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; overflow:hidden;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>`;
        }
        const f = fills[(decIdx++ + 1) % fills.length];
        const label = decIdx === 1 ? copy.brand : decIdx === 2 ? copy.ctaPrimary : copy.tag;
        const lblSize = fitFontPx(label, Math.max(90, r.w - 20), 22, 13);
        return `<div style="position:absolute; left:${r.x}px; top:${r.y}px; width:${r.w}px; height:${r.h}px; background:${f.bg}; color:${f.fg}; border:3px solid ${pal.ink}; padding:12px; display:flex; align-items:flex-end; justify-content:flex-start; overflow:hidden;">
          <span class="mono" style="font-size:${lblSize}px; font-weight:900; line-height:1.15;">${escapeHtml(label)}</span>
        </div>`;
      }).join('');

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="position:relative; width:${innerW}px; height:${innerH}px; border:3px solid ${pal.ink}; background:${pal.ink}; overflow:hidden; box-shadow:8px 8px 0 ${pal.ink};">
          ${blocksHtml}
        </div>
      </div>`;
    },
  },

  /* 57. treemap-mosaic — Bruls Squarified Treemap Information Mosaic */
  {
    id: 'treemap-mosaic',
    name: 'Treemap 黄金树图马赛克',
    family: 'layout-masters',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.55, warmth: 0.05, saturation: 0.55, darkness: -0.25, retro: -0.4, tech: 0.72, organic: -0.75, symmetry: 0.25, drama: 0.65, eastern: -0.25, tactile: 0.3, geometric: 0.98 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const gap = 8;
      // Weights [0.42, 0.34, 0.14, 0.10] produce golden-ratio squarified tiles in all 4 aspects!
      const weights = (genome.seed % 2 === 0) ? [0.42, 0.34, 0.14, 0.10] : [0.44, 0.32, 0.14, 0.10];
      const rects = squarifiedTreemap(weights, innerW, innerH);
      const rNum = rects[0];
      const rHero = rects[1];
      const rBrand = rects[2];
      const rTag = rects[3];
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, Math.max(180, rHero.w - 30), compact ? 54 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, Math.max(160, rNum.w - 36), compact ? 136 : 112, 62);
      const hCls = typoTreat?.heroClass || '';
      const rad = Math.max(10, Math.round((genome.radius ?? 14) * 0.75));

      const box = (r, bg, fg, inner, extra = '') =>
        `<div class="cl-card" style="position:absolute; left:${(r.x + gap * 0.5).toFixed(1)}px; top:${(r.y + gap * 0.5).toFixed(1)}px; width:${(r.w - gap).toFixed(1)}px; height:${(r.h - gap).toFixed(1)}px; background:${bg}; color:${fg}; border:3px solid ${pal.ink}; border-radius:${rad}px; box-shadow:4px 4px 0 ${pal.ink}; overflow:hidden; ${extra}">${inner}</div>`;

      return `<div style="${safeWrapStyle(grid)}">
        <div style="position:relative; width:${innerW}px; height:${innerH}px;">
          ${box(rNum, pal.accent1, pal.onAccent1, `
            <span class="mono" style="font-size:14px; font-weight:900; letter-spacing:0.12em; opacity:0.84;">WEIGHT 42% · CORE</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.85;">${renderBigNumHtml(copy.bigNum)}</div>
          `, 'padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between;')}

          ${box(rHero, pal.surface, pal.surfaceInk, `
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          `, 'padding:18px; display:flex; align-items:center;')}

          ${box(rBrand, pal.accent2, pal.onAccent2, `
            <span class="mono" style="font-size:${fitFontPx(copy.brand, Math.max(100, rBrand.w - 20), 20, 13)}px; font-weight:900; line-height:1.2;">${escapeHtml(copy.brand)}</span>
          `, 'padding:14px; display:flex; align-items:center; justify-content:center; text-align:center;')}

          ${box(rTag, pal.accent3, pal.onAccent3, `
            <span style="font-size:${fitFontPx(copy.ctaPrimary, Math.max(90, rTag.w - 20), 22, 14)}px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</span>
          `, `padding:12px ${footRightPad(grid, 12)}px 12px 12px; display:flex; align-items:center; justify-content:center; text-align:center;`)}
        </div>
      </div>`;
    },
  },

  /* 58. orbit-radial — Polar Concentric Orbit Poster with Curved <textPath> & Satellite Badges */
  {
    id: 'orbit-radial',
    name: '极坐标同心圆轨道海报',
    family: 'layout-masters',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.48, warmth: -0.1, saturation: 0.45, darkness: 0.25, retro: 0.15, tech: 0.72, organic: 0.2, symmetry: 0.92, drama: 0.75, eastern: -0.1, tactile: 0.2, geometric: 0.96 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const orbitD = Math.round(Math.min(innerW * 0.88, innerH * 0.62));
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 32, compact ? 58 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, orbitD * 0.52, compact ? 108 : 94, 54);
      const hCls = typoTreat?.heroClass || '';
      const pathId = `orb_${genome.seed}`;
      const arcText = `${copy.brand}  ★  ${copy.tag}  ★  ${copy.ctaPrimary}  ★  `;

      return `<div style="${safeWrapStyle(grid)} align-items:center; justify-content:space-between; gap:12px;">
        <!-- Upper Polar Concentric Orbit Disc with Curved SVG textPath & 2/8 o'clock Satellites -->
        <div style="position:relative; width:${orbitD}px; height:${orbitD}px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <svg viewBox="0 0 360 360" style="position:absolute; inset:0; width:100%; height:100%; overflow:visible;">
            <defs>
              <path id="${pathId}" d="M 180,180 m -142,0 a 142,142 0 1,1 284,0 a 142,142 0 1,1 -284,0"/>
            </defs>
            <circle cx="180" cy="180" r="168" fill="none" stroke="${pal.ink}" stroke-width="2" stroke-dasharray="5 7" stroke-opacity="0.5"/>
            <circle cx="180" cy="180" r="120" fill="${pal.accent1}" stroke="${pal.ink}" stroke-width="3.5"/>
            <circle cx="180" cy="180" r="96" fill="none" stroke="${pal.onAccent1}" stroke-width="1.5" stroke-dasharray="3 5" stroke-opacity="0.55"/>
            <text fill="${pal.ink}" font-size="14" font-weight="900" letter-spacing="3.5">
              <textPath href="#${pathId}" startOffset="3%">${escapeHtml(arcText.repeat(2))}</textPath>
            </text>
            <!-- 2 o'clock & 8 o'clock Orbital Satellites -->
            <circle cx="324" cy="96" r="18" fill="${pal.accent2}" stroke="${pal.ink}" stroke-width="3"/>
            <circle cx="36" cy="264" r="14" fill="${pal.accent3}" stroke="${pal.ink}" stroke-width="3"/>
          </svg>
          <div class="cl-big-num mono" style="position:relative; z-index:4; font-size:${numSize}px; font-weight:900; color:${pal.onAccent1}; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom Grounded Orbital Banner Carrying Crisp Headline -->
        <div class="cl-card" style="width:100%; background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:20px; box-shadow:7px 7px 0 ${pal.ink}; padding:${compact ? '18px 20px' : '16px ' + footRightPad(grid, 24) + 'px 16px 24px'}; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 59. blob-portal — Organic Fluid SVG Blob Viewport + Asymmetric Offset Headline */
  {
    id: 'blob-portal',
    name: '有机流体 Blob 剪影视窗',
    family: 'layout-masters',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.45, warmth: 0.45, saturation: 0.65, darkness: -0.35, retro: -0.25, tech: -0.1, organic: 1.0, symmetry: -0.45, drama: 0.7, eastern: 0.1, tactile: 0.55, geometric: -0.7 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const blobCx = spec.isWide ? w * 0.30 : w * 0.46;
      const blobCy = spec.isWide ? h * 0.48 : h * 0.38;
      const rx = spec.isWide ? w * 0.24 : w * 0.40;
      const ry = spec.isWide ? h * 0.38 : h * 0.27;
      const dMain = organicBlobPath(blobCx, blobCy, rx, ry, genome.seed || 77, 9);
      const dBack = organicBlobPath(blobCx + 16, blobCy + 14, rx * 1.04, ry * 1.04, (genome.seed || 77) + 11, 9);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, spec.isWide ? innerW * 0.48 : innerW * 0.84, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, rx * 1.35, compact ? 124 : 104, 60);
      const hCls = typoTreat?.heroClass || '';

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <path d="${dBack}" fill="${pal.accent2}" fill-opacity="0.52"/>
        <path d="${dMain}" fill="${pal.accent1}" stroke="${pal.ink}" stroke-width="3.5"/>
      </svg>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="background:${pal.surface}; color:${pal.surfaceInk}; border:2.5px solid ${pal.ink}; border-radius:999px; padding:6px 15px; font-size:${compact ? 19 : 16}px; font-weight:900;">${escapeHtml(copy.brand)}</span>
          <span class="mono" style="font-size:15px; font-weight:900; color:${pal.mutedInk};">${escapeHtml(copy.tag)}</span>
        </div>

        <!-- Fluid Blob Centered/Left Metric + Asymmetric Offset Lower-Right Headline -->
        <div style="flex:1; display:grid; grid-template-columns:${spec.isWide ? '1fr 1fr' : '1fr'}; grid-template-rows:${spec.isWide ? '1fr' : '1.15fr 0.85fr'}; align-items:center; gap:14px;">
          <div style="display:flex; align-items:center; justify-content:center;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${pal.onAccent1}; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div style="justify-self:end; text-align:right; max-width:${spec.isWide ? '100%' : '88%'}; padding-right:${footRightPad(grid, 0)}px;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 60. rotated-swiss — 15-deg Full-Bleed Rotated Swiss CSS Grid Poster */
  {
    id: 'rotated-swiss',
    name: '15° 旋转瑞士全出血网格',
    family: 'layout-masters',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.45, warmth: -0.05, saturation: 0.62, darkness: -0.25, retro: 0.45, tech: 0.35, organic: -0.88, symmetry: -0.75, drama: 0.92, eastern: -0.4, tactile: 0.2, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.72, compact ? 58 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 124 : 102, 60);
      const hCls = typoTreat?.heroClass || '';

      return `<!-- Full-Bleed 15-deg Rotated Architectural Swiss Grid Background -->
      <div style="position:absolute; inset:-18%; transform:rotate(-15deg); display:grid; grid-template-columns:1fr 1.2fr 1fr; grid-template-rows:1fr 1.1fr 1fr; gap:6px; background:${pal.ink}; padding:6px; z-index:1; pointer-events:none;">
        <div style="background:${pal.bg};"></div>
        <div style="background:${pal.accent1};"></div>
        <div style="background:${pal.surface};"></div>
        <div style="background:${pal.accent2};"></div>
        <div style="background:${pal.surface};"></div>
        <div style="background:${pal.bg};"></div>
        <div style="background:${pal.surface};"></div>
        <div style="background:${pal.accent3};"></div>
        <div style="background:${pal.ink};"></div>
      </div>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <!-- Upper-Left Angled Metric Cell (Aligned with -15deg Axis!) -->
        <div style="align-self:flex-start; transform:rotate(-12deg); margin-top:16px; background:${pal.ink}; color:${pal.accent1}; border:4px solid ${pal.surface}; box-shadow:8px 8px 0 ${pal.accent2}; padding:14px 26px;">
          <div class="mono" style="font-size:13px; font-weight:900; letter-spacing:0.14em; color:${pal.surface};">${escapeHtml(copy.brand)}</div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; margin-top:4px;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Lower-Right Angled Headline Block Balancing the Diagonal Grid -->
        <div class="cl-card" style="align-self:flex-end; max-width:${spec.isWide ? '64%' : '86%'}; transform:rotate(-5deg); margin-bottom:24px; margin-right:${footRightPad(grid, 6)}px; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; box-shadow:9px 9px 0 ${pal.ink}; padding:20px 22px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 61. side-wing-90 — Left 34% Full-Height 90-deg Clockwise Towering Metric Wing + Right 66% Gallery Headline */
  {
    id: 'side-wing-90',
    name: '90° 顶天侧翼巨数双栏',
    family: 'layout-masters',
    grammar: 'G1',
    topology: 'side-split',
    traits: { minimalism: 0.72, warmth: 0.05, saturation: 0.52, darkness: -0.2, retro: 0.35, tech: 0.35, organic: -0.82, symmetry: 0.25, drama: 0.88, eastern: -0.2, tactile: 0.25, geometric: 0.95 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wingW = Math.round(w * 0.34);
      const rightAvail = w - wingW - grid.pad.right - 28;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, rightAvail, compact ? 58 : 58, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, h * 0.56, compact ? 164 : 138, 76);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:relative; z-index:10; width:100%; height:100%; display:flex;">
        <!-- Left 34% Edge-to-Edge Full-Height Color Wing w/ 90deg Giant Metric -->
        <div style="width:${wingW}px; height:100%; background:${pal.accent1}; color:${pal.onAccent1}; border-right:5px solid ${pal.ink}; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; flex-shrink:0;">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.82; transform:rotate(90deg); white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Right 66% Open Editorial Gallery Field -->
        <div style="flex:1; padding:${grid.pad.top}px ${footRightPad(grid, grid.pad.right)}px ${grid.pad.bottom}px 24px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="border-bottom:3px solid ${pal.ink}; padding-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
            <span class="mono" style="font-size:${compact ? 18 : 16}px; font-weight:900; color:${pal.ink};">${escapeHtml(copy.brand)}</span>
          </div>

          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; margin:auto 0;">${heroHtml}</div>

          <div style="display:flex; justify-content:space-between; align-items:center; border-top:2px solid ${hexWithAlpha(pal.ink, 0.25)}; padding-top:12px;">
            <span style="background:${pal.ink}; color:${pal.bg}; padding:6px 14px; font-size:${compact ? 18 : 15}px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</span>
            <span class="mono" style="font-size:14px; font-weight:900; color:${pal.mutedInk};">${escapeHtml(copy.tag)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 62. swiss-quadrant — Thick-Ink Cross 62:38 4-Quadrant High-Contrast Checkerboard */
  {
    id: 'swiss-quadrant',
    name: '粗黑十字棋盘撞色四象限',
    family: 'layout-masters',
    grammar: 'G10',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.55, warmth: 0.1, saturation: 0.7, darkness: -0.15, retro: 0.55, tech: 0.25, organic: -0.9, symmetry: 0.55, drama: 0.85, eastern: -0.35, tactile: 0.2, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.60 - 20, compact ? 54 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 104 : 96, 54);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; border:5px solid ${pal.ink}; display:grid; grid-template-columns:62% 38%; grid-template-rows:44% 56%; overflow:hidden;">
          <!-- Q1 Top-Left: High-Contrast Dark Brand & Geometric Dot Array -->
          <div style="background:${pal.ink}; color:${pal.bg}; border-right:5px solid ${pal.ink}; border-bottom:5px solid ${pal.ink}; padding:18px; display:flex; flex-direction:column; justify-content:space-between;">
            <span class="mono" style="font-size:${compact ? 20 : 17}px; font-weight:900; color:${ensureReadable(pal.accent1, pal.ink, { minLc: 55, minWcag: 4.0 })};">${escapeHtml(copy.brand)}</span>
            <div style="display:flex; gap:10px; align-items:center;">
              <span style="width:24px; height:24px; border-radius:50%; background:${pal.accent1};"></span>
              <span style="width:24px; height:24px; border-radius:50%; background:${pal.accent2};"></span>
              <span style="width:24px; height:24px; border-radius:50%; background:${pal.accent3};"></span>
            </div>
          </div>

          <!-- Q2 Top-Right: Vibrant Accent Quadrant w/ Giant 46% -->
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; border-bottom:5px solid ${pal.ink}; padding:14px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;">
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.14em;">INDEX</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; margin-top:4px;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>

          <!-- Q3 Bottom-Left: Pure Surface Wide Quadrant w/ Sharp Headline -->
          <div style="background:${pal.surface}; color:${pal.surfaceInk}; border-right:5px solid ${pal.ink}; padding:20px 18px; display:flex; align-items:center;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>

          <!-- Q4 Bottom-Right: Secondary Accent Checkerboard Tile -->
          <div style="background:${pal.accent2}; color:${pal.onAccent2}; padding:16px ${footRightPad(grid, 14)}px 16px 14px; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-end; text-align:right;">
            <span class="mono" style="font-size:14px; font-weight:900;">${escapeHtml(copy.tag)}</span>
            <span style="font-size:${compact ? 22 : 18}px; font-weight:900; line-height:1.18;">${escapeHtml(copy.ctaPrimary)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 63. obi-book-band — Japanese Book Obi Waist-Band (Top 56% Minimal Gallery / Bottom 44% Full-Bleed Split Obi) */
  {
    id: 'obi-book-band',
    name: '日系精装书腰带双分屏',
    family: 'layout-masters',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: 0.85, warmth: 0.35, saturation: 0.45, darkness: -0.4, retro: 0.45, tech: -0.35, organic: 0.25, symmetry: 0.45, drama: 0.65, eastern: 0.78, tactile: 0.85, geometric: 0.65 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.58 - 16, compact ? 52 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.36, compact ? 104 : 96, 54);
      const hCls = typoTreat?.heroClass || '';
      const obiPadBot = spec.id === '9:16' ? '168px' : '26px';

      return `<div style="position:relative; z-index:10; width:100%; height:100%; display:flex; flex-direction:column; justify-content:space-between;">
        <!-- Top 54% Serene Gallery Hardcover Whitespace -->
        <div style="flex:1.15; padding:${grid.pad.top}px ${grid.pad.right}px 18px ${grid.pad.left}px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <span style="font-size:${compact ? 22 : 18}px; font-weight:900; letter-spacing:0.12em; color:${pal.ink};">${escapeHtml(copy.brand)}</span>
            <span class="mono" style="border:1.5px solid ${pal.ink}; padding:3px 10px; font-size:13px; font-weight:800; color:${pal.ink};">EDITION NO.01</span>
          </div>
          <div style="display:flex; align-items:center; gap:14px;">
            <span style="width:42px; height:3px; background:${pal.ink};"></span>
            <span class="mono" style="font-size:14px; font-weight:800; color:${pal.mutedInk}; letter-spacing:0.1em;">${escapeHtml(copy.tag)}</span>
          </div>
        </div>

        <!-- Bottom 46% Full-Bleed Vibrant Paper Obi Band: Left Headline / Right Monumental Metric -->
        <div class="cl-card" style="flex:0.95; width:100%; background:${pal.accent1}; color:${pal.onAccent1}; border-top:4px solid ${pal.ink}; box-shadow:0 -12px 28px ${pal.shadowKey}; padding:22px ${footRightPad(grid, grid.pad.right)}px ${obiPadBot} ${grid.pad.left}px; display:grid; grid-template-columns:1.35fr 0.65fr; gap:16px; align-items:center;">
          <div style="border-right:3px solid ${pal.onAccent1}; padding-right:16px;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.onAccent1};">${heroHtml}</div>
          </div>
          <div style="text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.16em; opacity:0.8;">RECOMMEND</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; margin-top:6px;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 64. ransom-collage — Cutout Ransom-Note Paper Strips + Translucent Tape + Round Sticker */
  {
    id: 'ransom-collage',
    name: '独立志剪报拼贴大字报',
    family: 'layout-masters',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: -0.5, warmth: 0.35, saturation: 0.85, darkness: -0.45, retro: 0.65, tech: -0.35, organic: 0.65, symmetry: -0.9, drama: 0.96, eastern: 0.1, tactile: 0.92, geometric: 0.2 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const rng = createMulberry32((genome.seed || 91) + 404);
      const tokens = copy._ctx?.abstractHero
        ? ['○ △', '□ ◇', '◐ ✦']
        : splitRansomTokens(copy.title);
      const styles = [
        { bg: pal.surface, fg: pal.surfaceInk },
        { bg: pal.accent1, fg: pal.onAccent1 },
        { bg: pal.ink, fg: pal.bg },
        { bg: pal.accent2, fg: pal.onAccent2 },
        { bg: pal.accent3, fg: pal.onAccent3 },
      ];
      const chipFont = Math.round(Math.max(40, Math.min(compact ? 58 : 54, (innerW * 0.92) / Math.max(4.8, tokens[0]?.length || 4))));
      const stickerD = compact ? 176 : 156;
      const numSize = fitFontPx(copy.bigNum, stickerD * 0.74, compact ? 74 : 66, 44);
      const hCls = typoTreat?.heroClass || '';

      const chipsHtml = tokens.map((tok, i) => {
        const st = styles[i % styles.length];
        const rot = ((rng() - 0.5) * 10).toFixed(1);
        return `<span style="position:relative; display:inline-block; background:${st.bg}; color:${st.fg}; border:3.5px solid ${pal.ink}; box-shadow:5px 5px 0 ${pal.ink}; padding:6px 14px; transform:rotate(${rot}deg); line-height:1.08;">
          <span style="position:absolute; top:-9px; left:50%; transform:translateX(-50%) rotate(${(-Number(rot) * 0.8).toFixed(1)}deg); width:46px; height:14px; background:rgba(255,255,240,0.68); border:1px solid rgba(20,20,20,0.18);"></span>
          ${escapeHtml(tok)}
        </span>`;
      }).join('');

      return `<div style="${safeWrapStyle(grid)} justify-content:space-between; gap:14px;">
        <!-- Top Row: Cutout Brand Left + Giant Angled Round Sticker Top-Right -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <span style="background:${pal.ink}; color:${pal.bg}; padding:7px 14px; font-size:${compact ? 20 : 16}px; font-weight:900; transform:rotate(-3deg); box-shadow:4px 4px 0 ${pal.accent1};">${escapeHtml(copy.brand)}</span>
          <div class="cl-card" style="width:${stickerD}px; height:${stickerD}px; border-radius:50%; background:${pal.accent1}; color:${pal.onAccent1}; border:4px solid ${pal.ink}; box-shadow:7px 7px 0 ${pal.ink}; transform:rotate(9deg); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Ransom-Note Multi-Chunk Cutout Paper Collage -->
        <div class="cl-hero ${hCls}" style="font-size:${chipFont}px; font-weight:900; display:flex; flex-wrap:wrap; align-items:center; gap:12px 10px; padding:10px 4px; margin:auto 0;">
          ${chipsHtml}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 4)}px;">
          <span style="background:${pal.accent3}; color:${pal.onAccent3}; border:3px solid ${pal.ink}; padding:5px 14px; font-size:${compact ? 19 : 15}px; font-weight:900; transform:rotate(1.5deg);">${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 65. torn-wave-split — Deterministic Jagged SVG Torn-Paper Diagonal Split Screen */
  {
    id: 'torn-wave-split',
    name: '锯齿撕纸斜切撞色双屏',
    family: 'layout-masters',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.2, warmth: 0.25, saturation: 0.72, darkness: -0.1, retro: 0.45, tech: -0.15, organic: 0.75, symmetry: -0.6, drama: 0.95, eastern: 0.05, tactile: 0.98, geometric: 0.25 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const seamPts = spec.isWide
        ? tornLinePoints(w * 0.46, 0, w * 0.56, h, genome.seed || 33, 28, 10)
        : tornLinePoints(0, h * 0.52, w, h * 0.36, genome.seed || 33, 28, 10);
      const seamStr = seamPts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
      const polyLower = spec.isWide
        ? `${seamStr} ${w},${h} ${w},0`
        : `${seamStr} ${w},${h} 0,${h}`;
      const rimLine = seamPts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');

      const topBg = pal.accent1;
      const topFg = pal.onAccent1;
      const botBg = pal.isDark ? pal.surface : pal.ink;
      const botFg = ensureReadable('#FAF8F2', botBg, { minLc: 70, minWcag: 6 });

      const { html: heroHtml, size } = fitPunchHeadline(copy.title, spec.isWide ? innerW * 0.44 : innerW - 32, compact ? 62 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, spec.isWide ? innerW * 0.42 : innerW * 0.62, compact ? 148 : 118, 66);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${topBg}; z-index:0;"></div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <polygon points="${polyLower}" fill="${botBg}"/>
        <!-- Crisp Torn White Paper Fiber Edge & Cast Shadow -->
        <path d="${rimLine}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round" stroke-opacity="0.92"/>
        <path d="${rimLine}" fill="none" stroke="rgba(0,0,0,0.32)" stroke-width="3" stroke-linejoin="round" transform="translate(3,4)"/>
      </svg>
      <div style="${safeWrapStyle(grid)} flex-direction:${spec.isWide ? 'row' : 'column'}; justify-content:space-between; align-items:${spec.isWide ? 'center' : 'stretch'}; gap:18px;">
        <!-- Upper / Left Torn Half: Monumental Metric -->
        <div style="flex:1; display:flex; flex-direction:column; justify-content:flex-start; gap:10px; color:${topFg};">
          <span class="mono" style="font-size:${compact ? 19 : 16}px; font-weight:900; opacity:0.88;">${escapeHtml(copy.brand)}</span>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Lower / Right Torn Half: Bold High-Contrast Headline -->
        <div style="flex:1; display:flex; flex-direction:column; justify-content:flex-end; align-items:flex-end; text-align:right; color:${botFg}; padding-right:${footRightPad(grid, 0)}px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${botFg};">${heroHtml}</div>
          <span class="mono" style="margin-top:12px; background:${pal.accent2}; color:${pal.onAccent2}; padding:5px 14px; font-size:15px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 66. giant-bracket — Full-Bleed Architectural Square Brackets [ ] with Diagonal Text Tension */
  {
    id: 'giant-bracket',
    name: '满屏建筑感巨型方括号 [ ]',
    family: 'layout-masters',
    grammar: 'G1',
    topology: 'collage-slant',
    traits: { minimalism: 0.78, warmth: -0.1, saturation: 0.45, darkness: -0.2, retro: 0.1, tech: 0.75, organic: -0.9, symmetry: 0.55, drama: 0.88, eastern: -0.2, tactile: 0.15, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const brCol = ensureReadable(pal.accent1, pal.bg, { minLc: 35, minWcag: 2.5 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.76, compact ? 62 : 56, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.54, compact ? 142 : 114, 68);
      const hCls = typoTreat?.heroClass || '';
      const bxL = grid.pad.left;
      const bxR = w - grid.pad.right;
      const byT = grid.pad.top;
      const byB = h - grid.pad.bottom;
      const arm = compact ? 52 : 66;

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <!-- Left Monumental Square Bracket [ -->
        <path d="M ${bxL + arm} ${byT} H ${bxL} V ${byB} H ${bxL + arm}" fill="none" stroke="${pal.ink}" stroke-width="11" stroke-linejoin="miter"/>
        <!-- Right Monumental Square Bracket ] -->
        <path d="M ${bxR - arm} ${byT} H ${bxR} V ${byB} H ${bxR - arm}" fill="none" stroke="${brCol}" stroke-width="11" stroke-linejoin="miter"/>
      </svg>
      <div style="${safeWrapStyle(grid)} padding:${byT + 26}px ${grid.pad.right + 28}px ${grid.pad.bottom + 26}px ${bxL + 28}px; justify-content:space-between;">
        <!-- Top-Left Giant Metric Anchored Inside [ -->
        <div style="align-self:flex-start;">
          <div class="mono" style="font-size:${compact ? 18 : 15}px; font-weight:900; color:${pal.mutedInk}; letter-spacing:0.1em;">[ ${escapeHtml(copy.brand)} ]</div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${brCol}; margin-top:8px;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom-Right Balanced Headline Anchored Inside ] -->
        <div style="align-self:flex-end; text-align:right; max-width:86%; padding-right:${footRightPad(grid, 0)}px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          <div class="mono" style="margin-top:10px; font-size:15px; font-weight:900; color:${pal.mutedInk};">${escapeHtml(copy.tag)} · ${escapeHtml(copy.ctaPrimary)}</div>
        </div>
      </div>`;
    },
  },

  /* 67. newspaper-front — Vintage Broadsheet Newspaper Front Page (Left 2/3 Headline + Right 1/3 Data Sidebar) */
  {
    id: 'newspaper-front',
    name: '复古头版多栏报纸封',
    family: 'layout-masters',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.3, warmth: 0.45, saturation: -0.3, darkness: -0.45, retro: 0.96, tech: -0.65, organic: 0.15, symmetry: 0.65, drama: 0.78, eastern: -0.1, tactile: 0.88, geometric: 0.72 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const newsBg = pal.isDark ? pal.surface : '#F4EFE3';
      const newsInk = ensureReadable('#171614', newsBg, { minLc: 75, minWcag: 7 });
      const serif = '"Source Han Serif CN", "Noto Serif SC", serif';
      const leftW = innerW * 0.63 - 20;
      const rightW = innerW * 0.35 - 14;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, leftW, compact ? 54 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, rightW * 1.05, compact ? 86 : 88, 48);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${newsBg}; z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} color:${newsInk}; gap:12px;">
        <!-- Broadsheet Masthead Banner + Double Rule -->
        <div style="border-top:5px solid ${newsInk}; border-bottom:4px double ${newsInk}; padding:8px 0 10px; text-align:center;">
          <div style="font-size:${compact ? 34 : 30}px; font-weight:900; font-family:${serif}; letter-spacing:0.12em; line-height:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(copy.brand)}</div>
          <div class="mono" style="margin-top:6px; border-top:1.5px solid ${newsInk}; padding-top:4px; display:flex; justify-content:space-between; font-size:12px; font-weight:800;">
            <span>VOL. XXII · EXTRA EDITION</span>
            <span>${escapeHtml(copy.tag)}</span>
          </div>
        </div>

        <!-- Two-Column Broadsheet Body: Left 65% Story Headline / Right 35% Vertical Data Box -->
        <div style="flex:1; display:grid; grid-template-columns:64% 36%; gap:14px; align-items:stretch;">
          <div style="border-right:2px solid ${newsInk}; padding-right:14px; display:flex; flex-direction:column; justify-content:space-between;">
            <div style="font-size:13px; font-weight:900; letter-spacing:0.14em; background:${newsInk}; color:${newsBg}; padding:3px 10px; align-self:flex-start;">SPECIAL REPORT</div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; font-family:${serif}; color:${newsInk}; margin:auto 0;">${heroHtml}</div>
            <div style="border-top:1.5px solid ${hexWithAlpha(newsInk, 0.45)}; padding-top:8px; font-size:${compact ? 17 : 15}px; font-weight:700; color:${hexWithAlpha(newsInk, 0.78)}; line-height:1.35;">${escapeHtml(panguSpacing(copy.subline))}</div>
          </div>

          <!-- Right 36% Vertical Broadsheet Data Callout Column -->
          <div style="display:flex; flex-direction:column; justify-content:space-between; gap:10px; padding-right:${footRightPad(grid, 0)}px;">
            <div class="cl-card" style="flex:1; background:${pal.accent1}; color:${pal.onAccent1}; border:3px solid ${newsInk}; padding:14px 8px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;">
              <span class="mono" style="font-size:12px; font-weight:900; border-bottom:1.5px solid ${pal.onAccent1}; padding-bottom:4px; margin-bottom:8px;">KEY STAT</span>
              <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.88;">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
            <div style="border:2px solid ${newsInk}; padding:8px; text-align:center; font-size:${compact ? 16 : 14}px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</div>
          </div>
        </div>
      </div>`;
    },
  },
];
