/**
 * ChooseLove v2.2 Archetypes · Group E: 20 Antigravity Signature Curated Original Layouts
 * (core/archetypes/layouts_signature.mjs)
 *
 * Handcrafted pure HTML/CSS/SVG original compositions (0 runtime deps, 0 CJK italic, 0 Emoji tofu):
 *  1. golden-spiral-cut        — True Phi Golden Ratio Fibonacci spiral nested grid
 *  2. kinetic-type-matrix      — Full-canvas 2x3 / 3x3 individual character grid + fluorescent sticker
 *  3. louvre-arch-split        — Twin museum gallery vertical arches side-by-side
 *  4. folder-tab-dossier       — Stepped classified file folder tabs + window metric stamp
 *  5. ticket-stub-diptych      — Semicircular side-notched perforated diptych cinema/exhibition ticket
 *  6. crosshair-sniper-hud     — Precision optical viewfinder reticle + bottom exposure strip
 *  7. vinyl-obi-corner         — 45-deg top-left diagonal corner Obi sash + airy gallery canvas
 *  8. venn-clash-rings         — Overlapping translucent Venn diagram clash circles + center lens
 *  9. ribbon-fold-banner       — 3D folded origami paper ribbon zig-zag with crisp dark fold-backs
 * 10. museum-plaque-wall       — Large passe-partout gallery color field + curator wall plaque
 * 11. cassette-deck-window     — Retro audio cassette twin tape-reel sprockets + lower striped label
 * 12. stairs-terrace-steps     — 4-tier climbing architectural color terraces from BL to TR
 * 13. keyhole-monolith         — Full-height contrast monolith pierced by giant geometric keyhole
 * 14. price-tag-hang           — Tilted streetwear hang-tag dangling from SVG cord & eyelet grommet
 * 15. mirror-reflection-split  — Horizon metric standing over inverted mirror-echo dark reflection
 * 16. postage-stamp-perforated — True scalloped perforated stamp border + wavy circular postmark
 * 17. accordion-spine-stripes  — 5 pleated vertical paper-fold panels with alternating crease shading
 * 18. window-blinds-slice      — Architectural louver light slats slicing diagonally behind blocks
 * 19. seismograph-pulse-split  — Dark oscilloscope high-voltage seismic spike + bright paper dock
 * 20. bookmark-ribbon-spine    — Hardcover stitched cloth vertical-rl spine + notched silk bookmark
 */

import { escapeHtml, panguSpacing } from '../typography.mjs';
import { hexWithAlpha, ensureReadable, shiftOklch, createMulberry32 } from '../color_engine.mjs';
import {
  ICONS,
  isCompactAspect,
  fitFontPx,
  fitPunchHeadline,
  renderBigNumHtml,
  renderVerticalSpineHtml,
  safeWrapStyle,
  footRightPad,
} from './shared.mjs';

/** Splits title into individual dramatic tiles for kinetic-type-matrix (grouping ASCII tokens cleanly) */
function extractMatrixGlyphs(rawTitle) {
  const clean = String(rawTitle || '').replace(/[|「」『』]/g, '').trim();
  const tokens = [];
  const re = /[A-Za-z0-9%$+\-]+|[\u4e00-\u9fff]|[^\s]/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    tokens.push(m[0]);
  }
  return tokens.slice(0, 9);
}

/** Generates true scalloped postage-stamp border dots around a rectangular canvas */
function stampPerforationsSvg(w, h, step, r, bg, strokeCol = 'none') {
  const strokeAttr = strokeCol && strokeCol !== 'none' ? ` stroke="${strokeCol}" stroke-width="1.5"` : '';
  const dots = [];
  for (let x = step; x < w; x += step) {
    dots.push(`<circle cx="${x}" cy="0" r="${r}" fill="${bg}"${strokeAttr}/>`);
    dots.push(`<circle cx="${x}" cy="${h}" r="${r}" fill="${bg}"${strokeAttr}/>`);
  }
  for (let y = step; y < h; y += step) {
    dots.push(`<circle cx="0" cy="${y}" r="${r}" fill="${bg}"${strokeAttr}/>`);
    dots.push(`<circle cx="${w}" cy="${y}" r="${r}" fill="${bg}"${strokeAttr}/>`);
  }
  return dots.join('');
}

export const LAYOUTS_SIGNATURE_ARCHETYPES = [
  /* 68. golden-spiral-cut — True Phi Fibonacci Spiral Nested Grid */
  {
    id: 'golden-spiral-cut',
    name: '黄金斐波那契螺旋格',
    family: 'signature-curated',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.72, warmth: 0.25, saturation: 0.45, darkness: -0.25, retro: 0.35, tech: 0.45, organic: -0.35, symmetry: 0.35, drama: 0.72, eastern: 0.05, tactile: 0.35, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, wide ? innerW * 0.56 - 24 : innerW * 0.62 - 22, compact ? 54 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, wide ? innerW * 0.36 : innerW * 0.56, compact ? 124 : 104, 58);
      const hCls = typoTreat?.heroClass || '';

      // Golden spiral SVG sweeping gracefully through the 61.8 : 38.2 junctions
      const spiralSvg = `<svg viewBox="0 0 500 620" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:6;">
        <path d="M 0 383 A 383 383 0 0 1 383 0 M 383 0 A 117 117 0 0 1 500 117 M 500 117 A 117 117 0 0 1 383 234" fill="none" stroke="${pal.ink}" stroke-width="2.5" stroke-dasharray="6 5" stroke-opacity="0.45"/>
      </svg>`;

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; position:relative; border:4px solid ${pal.ink}; box-shadow:8px 8px 0 ${pal.ink}; display:grid; grid-template-columns:${wide ? '38.2% 61.8%' : '61.8% 38.2%'}; grid-template-rows:${wide ? '61.8% 38.2%' : '46% 54%'}; background:${pal.surface}; overflow:hidden;">
          ${spiralSvg}
          <!-- Primary Golden Square: Monumental 46% -->
          <div style="grid-column:${wide ? '1 / 2' : '1 / 3'}; grid-row:${wide ? '1 / 3' : '1 / 2'}; background:${pal.accent1}; color:${pal.onAccent1}; border-right:${wide ? `3.5px solid ${pal.ink}` : 'none'}; border-bottom:${wide ? 'none' : `3.5px solid ${pal.ink}`}; padding:20px; display:flex; flex-direction:column; justify-content:space-between;">
            <span class="mono" style="font-size:14px; font-weight:900; letter-spacing:0.14em;">Φ = 1.618 · ${escapeHtml(copy.brand)}</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>

          <!-- Secondary Golden Rectangle: Crisp Editorial Headline -->
          <div style="grid-column:${wide ? '2 / 3' : '1 / 2'}; grid-row:${wide ? '1 / 2' : '2 / 3'}; background:${pal.surface}; color:${pal.surfaceInk}; border-right:${wide ? 'none' : `3.5px solid ${pal.ink}`}; border-bottom:${wide ? `3.5px solid ${pal.ink}` : 'none'}; padding:18px; display:flex; align-items:center;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>

          <!-- Nested Fibonacci Tail Cells (23.6% + 14.6%) -->
          <div style="grid-column:2 / 3; grid-row:2 / 3; display:grid; grid-template-columns:${wide ? '61.8% 38.2%' : '1fr'}; grid-template-rows:${wide ? '1fr' : '61.8% 38.2%'};">
            <div style="background:${pal.accent2}; color:${pal.onAccent2}; border-bottom:${wide ? 'none' : `3px solid ${pal.ink}`}; border-right:${wide ? `3px solid ${pal.ink}` : 'none'}; padding:14px; display:flex; align-items:center; justify-content:center; text-align:center;">
              <span style="font-size:${compact ? 22 : 18}px; font-weight:900; line-height:1.15;">${escapeHtml(copy.ctaPrimary)}</span>
            </div>
            <div style="background:${pal.accent3}; color:${pal.onAccent3}; padding:10px ${footRightPad(grid, 10)}px 10px 10px; display:flex; align-items:center; justify-content:center; text-align:center;">
              <span class="mono" style="font-size:14px; font-weight:900;">${escapeHtml(copy.tag)}</span>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 69. kinetic-type-matrix — Full-Canvas Character Grid Poster + Fluorescent Sticker */
  {
    id: 'kinetic-type-matrix',
    name: '逐字巨阵大字报 · 私藏',
    family: 'signature-curated',
    grammar: 'G8',
    topology: 'collage-slant',
    traits: { minimalism: 0.1, warmth: 0.2, saturation: 0.82, darkness: -0.15, retro: 0.25, tech: 0.35, organic: -0.45, symmetry: 0.3, drama: 1.0, eastern: 0.45, tactile: 0.4, geometric: 0.92 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const glyphs = copy._ctx?.abstractHero
        ? ['○', '△', '□', '◇', '◐', '◒', '✦', '⊞']
        : extractMatrixGlyphs(copy.title);
      const cols = spec.isWide ? Math.min(5, Math.max(3, Math.ceil((glyphs.length + 1) / 2))) : 3;
      const rows = Math.max(2, Math.ceil((glyphs.length + 1) / cols));
      const totalCells = cols * rows;
      const glyphCount = glyphs.length;
      while (glyphs.length < totalCells) glyphs.push('');
      const cellW = innerW / cols;
      const cellH = (innerH - 44) / rows;
      const cellFont = Math.round(Math.max(46, Math.min(compact ? 84 : 74, cellW * 0.54, cellH * 0.56)));
      const numSize = fitFontPx(copy.bigNum, Math.max(134, cellW * 0.96), compact ? 82 : 76, 48);
      const hCls = typoTreat?.heroClass || '';

      const tiles = glyphs.map((g, idx) => {
        const isLastCell = idx === totalCells - 1;
        const isFiller = idx >= glyphCount;
        const isHi = idx === 0;
        const isToken = g.length > 2;
        const bg = isHi ? pal.accent1 : isLastCell ? pal.accent3 : idx % 2 === 0 ? pal.surface : pal.surfaceAlt;
        const fg = isHi ? pal.onAccent1 : isLastCell ? pal.onAccent3 : pal.surfaceInk;
        const fs = isToken ? Math.round(cellFont * 0.48) : cellFont;
        const displayChar = isLastCell ? '' : isFiller ? '·' : g;
        return `<div style="background:${bg}; color:${fg}; border:2.5px solid ${pal.ink}; display:flex; align-items:center; justify-content:center; font-size:${fs}px; font-weight:900; line-height:1; overflow:hidden;">${escapeHtml(displayChar)}</div>`;
      }).join('');

      return `<div style="${safeWrapStyle(grid)} gap:10px; position:relative;">
        <div class="mono" style="display:flex; justify-content:space-between; align-items:center; font-size:${compact ? 19 : 15}px; font-weight:900; color:${pal.ink};">
          <span>${escapeHtml(copy.brand)}</span>
          <span>TYPE MATRIX // ${cols}×${rows}</span>
        </div>

        <!-- Edge-to-Edge Monumental Individual Character Grid -->
        <div class="cl-hero ${hCls}" style="flex:1; font-size:${cellFont}px; display:grid; grid-template-columns:repeat(${cols}, 1fr); grid-template-rows:repeat(${rows}, 1fr); border:3.5px solid ${pal.ink}; box-shadow:7px 7px 0 ${pal.ink}; position:relative; overflow:visible;">
          ${tiles}
        </div>

        <!-- Slanted High-Contrast Fluorescent Sticker Metric Anchored Over Reserved Bottom-Right Cell -->
        <div class="cl-card" style="position:absolute; right:${footRightPad(grid, grid.pad.right - 2)}px; bottom:${grid.pad.bottom + 12}px; z-index:20; background:${pal.accent2}; color:${pal.onAccent2}; border:4px solid ${pal.ink}; border-radius:16px; box-shadow:6px 6px 0 ${pal.ink}; padding:8px 16px; transform:rotate(-6deg);">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>
      </div>`;
    },
  },

  /* 70. louvre-arch-split — Twin Museum Gallery Vertical Arches Side-by-Side */
  {
    id: 'louvre-arch-split',
    name: '卢浮双拱廊柱分屏 · 私藏',
    family: 'signature-curated',
    grammar: 'G10',
    topology: 'side-split',
    traits: { minimalism: 0.65, warmth: 0.45, saturation: 0.3, darkness: -0.35, retro: 0.72, tech: -0.6, organic: 0.25, symmetry: 0.85, drama: 0.65, eastern: -0.15, tactile: 0.72, geometric: 0.88 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const colW = innerW * 0.48 - 22;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, colW, compact ? 52 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, colW * 0.96, compact ? 98 : 96, 52);
      const hCls = typoTreat?.heroClass || '';
      const archRad = '180px 180px 12px 12px';

      return `<div style="${safeWrapStyle(grid)} gap:12px;">
        <div class="mono" style="display:flex; justify-content:space-between; font-size:${compact ? 17 : 14}px; font-weight:900; letter-spacing:0.14em; color:${pal.mutedInk};">
          <span>GALERIE I · II</span>
          <span>${escapeHtml(copy.brand)}</span>
        </div>

        <!-- Twin Side-by-Side Architectural Museum Arches -->
        <div style="flex:1; display:grid; grid-template-columns:48% 52%; gap:14px; align-items:stretch;">
          <!-- Left Tall Colored Arch: Sculptural 46% Column -->
          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; border-radius:${archRad}; box-shadow:6px 6px 0 ${pal.ink}; padding:34px 14px 20px; display:flex; flex-direction:column; justify-content:space-between; align-items:center; text-align:center;">
            <span class="mono" style="font-size:13px; font-weight:900; letter-spacing:0.16em; border:2px solid ${pal.onAccent1}; border-radius:999px; padding:3px 12px;">NO.01</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="font-size:14px; font-weight:900;">${escapeHtml(copy.tag)}</span>
          </div>

          <!-- Right Tall Ivory Arch: Editorial Headline Column -->
          <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:${archRad}; box-shadow:6px 6px 0 ${pal.ink}; padding:36px ${footRightPad(grid, 16)}px 20px 16px; display:flex; flex-direction:column; justify-content:space-between;">
            <div style="width:36px; height:3px; background:${pal.accent2}; align-self:center;"></div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>
            <div style="border-top:2px solid ${hexWithAlpha(pal.ink, 0.25)}; padding-top:10px; font-size:${compact ? 18 : 15}px; font-weight:900; color:${pal.surfaceMutedInk};">${escapeHtml(copy.ctaPrimary)} →</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 71. folder-tab-dossier — Stepped Classified Manila File Folder Tabs + Cutout Metric Window */
  {
    id: 'folder-tab-dossier',
    name: '机密档案夹分层抽屉 · 私藏',
    family: 'signature-curated',
    grammar: 'G3',
    topology: 'top-num',
    traits: { minimalism: 0.35, warmth: 0.55, saturation: 0.3, darkness: -0.35, retro: 0.78, tech: 0.25, organic: -0.2, symmetry: 0.35, drama: 0.72, eastern: -0.2, tactile: 0.96, geometric: 0.78 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 52, compact ? 62 : 56, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.58, compact ? 142 : 112, 66);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} gap:0; justify-content:flex-end;">
        <!-- Layered File Folder Top Index Tabs -->
        <div style="display:flex; align-items:flex-end; gap:6px; padding-left:10px; margin-bottom:-3px; position:relative; z-index:4;">
          <div class="mono" style="background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; border-bottom:none; border-radius:12px 12px 0 0; padding:8px 18px 10px; font-size:${compact ? 17 : 14}px; font-weight:900;">${escapeHtml(copy.brand)}</div>
          <div class="mono" style="background:${pal.accent2}; color:${pal.onAccent2}; border:3px solid ${pal.ink}; border-bottom:none; border-radius:10px 10px 0 0; padding:6px 14px 8px; font-size:13px; font-weight:900;">CASE #46</div>
          <div class="mono" style="background:${pal.accent3}; color:${pal.onAccent3}; border:3px solid ${pal.ink}; border-bottom:none; border-radius:10px 10px 0 0; padding:6px 12px 8px; font-size:13px; font-weight:900;">${escapeHtml(copy.tag)}</div>
        </div>

        <!-- Front Main Manila Dossier Body -->
        <div class="cl-card" style="flex:1; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; border-radius:0 18px 18px 18px; box-shadow:9px 9px 0 ${pal.ink}; padding:${compact ? '22px 20px' : '20px 26px'}; display:flex; flex-direction:column; justify-content:space-between; position:relative; z-index:5;">
          <!-- Recessed Cutout Window Holding Stamped Giant 46% -->
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; border-radius:12px; padding:${compact ? '24px 18px' : '16px 22px'}; display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="border:3px solid ${pal.onAccent1}; padding:5px 10px; font-size:14px; font-weight:900; transform:rotate(-7deg);">VERIFIED</span>
          </div>

          <!-- Horizontal Ruled Dossier Lines + Bold Headline -->
          <div style="border-top:2.5px dashed ${hexWithAlpha(pal.ink, 0.35)}; padding-top:16px; margin:auto 0;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>

          <div class="mono" style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 0)}px; border-top:2px solid ${pal.ink}; padding-top:10px; font-size:15px; font-weight:900;">
            <span>CONFIDENTIAL</span>
            <span>▶ ${escapeHtml(copy.ctaPrimary)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 72. ticket-stub-diptych — Semicircular Side-Notched Perforated Diptych Cinema Ticket */
  {
    id: 'ticket-stub-diptych',
    name: '半圆打孔双联戏票 · 私藏',
    family: 'signature-curated',
    grammar: 'G9',
    topology: 'side-split',
    traits: { minimalism: 0.3, warmth: 0.45, saturation: 0.55, darkness: -0.35, retro: 0.85, tech: -0.25, organic: -0.2, symmetry: 0.55, drama: 0.68, eastern: 0.0, tactile: 0.96, geometric: 0.82 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const leftW = innerW * 0.60 - 24;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, leftW, compact ? 54 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, spec.isWide ? 190 : 240, compact ? 114 : 98, 56);
      const hCls = typoTreat?.heroClass || '';
      const notch = (side) => `<span style="position:absolute; ${side}:-16px; top:50%; transform:translateY(-50%); width:32px; height:32px; border-radius:50%; background:${pal.bg}; border:3.5px solid ${pal.ink}; z-index:10;"></span>`;

      return `<div style="${safeWrapStyle(grid)} justify-content:center;">
        <div class="cl-card" style="position:relative; flex:1; border:4px solid ${pal.ink}; border-radius:18px; box-shadow:8px 8px 0 ${pal.ink}; display:grid; grid-template-columns:62% 38%; overflow:hidden; background:${pal.surface};">
          ${notch('left')}
          ${notch('right')}
          <!-- Left 62% Main Ticket Face -->
          <div style="padding:24px 20px 24px 26px; border-right:4px dashed ${pal.ink}; display:flex; flex-direction:column; justify-content:space-between;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid ${pal.ink}; padding-bottom:8px;">
              <span class="mono" style="font-size:${compact ? 17 : 15}px; font-weight:900; color:${pal.surfaceInk};">ADMIT ONE</span>
              <span class="mono" style="font-size:13px; font-weight:900; color:${pal.surfaceMutedInk};">ROW A</span>
            </div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>
            <div class="mono" style="font-size:${compact ? 17 : 15}px; font-weight:900; color:${pal.surfaceMutedInk};">${escapeHtml(copy.brand)}</div>
          </div>

          <!-- Right 38% Detachable Vibrant Stub Holding 90deg Giant Metric -->
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; padding:20px ${footRightPad(grid, 16)}px 20px 12px; display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative; overflow:hidden;">
            <span class="mono" style="position:absolute; top:14px; font-size:12px; font-weight:900; letter-spacing:0.16em;">STUB</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; transform:rotate(-90deg); white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="position:absolute; bottom:14px; font-size:13px; font-weight:900;">${escapeHtml(copy.tag)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 73. crosshair-sniper-hud — Precision Optical Viewfinder Reticle + Bottom Exposure Bar */
  {
    id: 'crosshair-sniper-hud',
    name: '光学取景器十字准星 · 私藏',
    family: 'signature-curated',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.65, warmth: -0.45, saturation: 0.35, darkness: 0.85, retro: 0.25, tech: 0.96, organic: -0.95, symmetry: 1.0, drama: 0.85, eastern: -0.3, tactile: 0.45, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const vfBg = pal.isDark ? pal.bg : '#10141A';
      const vfInk = '#F2F6FA';
      const retCol = ensureReadable(pal.accent1, vfBg, { minLc: 60, minWcag: 4.5 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 58 : 54, 40, copy.keyword);
      const ringD = Math.round(Math.min(innerW * 0.72, innerH * 0.48));
      const numSize = fitFontPx(copy.bigNum, ringD * 0.72, compact ? 112 : 98, 56);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${vfBg}; z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} color:${vfInk}; align-items:center; justify-content:space-between; gap:12px;">
        <!-- Top Camera Telemetry Bar -->
        <div class="mono" style="width:100%; display:flex; justify-content:space-between; align-items:center; font-size:${compact ? 17 : 14}px; font-weight:900; color:${retCol};">
          <span>[ ● REC ] ${escapeHtml(copy.brand)}</span>
          <span>f/1.4 · ISO 100</span>
        </div>

        <!-- Center Precision Optical Reticle Locking 46% -->
        <div style="position:relative; width:${ringD}px; height:${ringD}px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <svg viewBox="0 0 300 300" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none;">
            <circle cx="150" cy="150" r="128" fill="none" stroke="${retCol}" stroke-width="2.5"/>
            <circle cx="150" cy="150" r="102" fill="none" stroke="${vfInk}" stroke-width="1.2" stroke-dasharray="6 8" stroke-opacity="0.5"/>
            <line x1="150" y1="0" x2="150" y2="48" stroke="${retCol}" stroke-width="3"/>
            <line x1="150" y1="252" x2="150" y2="300" stroke="${retCol}" stroke-width="3"/>
            <line x1="0" y1="150" x2="48" y2="150" stroke="${retCol}" stroke-width="3"/>
            <line x1="252" y1="150" x2="300" y2="150" stroke="${retCol}" stroke-width="3"/>
            <!-- 4 L-Brackets -->
            <path d="M 16 44 V 16 H 44 M 256 16 H 284 V 44 M 284 256 V 284 H 256 M 44 284 H 16 V 256" fill="none" stroke="${vfInk}" stroke-width="3.5"/>
          </svg>
          <div class="cl-big-num mono" style="position:relative; z-index:4; font-size:${numSize}px; font-weight:900; color:${retCol};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom Exposure Strip Carrying Bold Headline -->
        <div class="cl-card" style="width:100%; border-top:2.5px solid ${retCol}; border-bottom:2.5px solid ${retCol}; padding:14px ${footRightPad(grid, 14)}px 14px 14px; background:${hexWithAlpha('#FFFFFF', 0.06)}; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${vfInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 74. vinyl-obi-corner — 45-deg Top-Left Diagonal Corner Obi Sash + Airy Gallery Typography */
  {
    id: 'vinyl-obi-corner',
    name: '日版 45° 斜角腰封画册 · 私藏',
    family: 'signature-curated',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.85, warmth: 0.25, saturation: 0.55, darkness: -0.35, retro: 0.55, tech: -0.25, organic: -0.2, symmetry: -0.55, drama: 0.78, eastern: 0.62, tactile: 0.75, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (spec.isWide ? 0.58 : 0.78), compact ? 62 : 56, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, compact ? 200 : 180, compact ? 104 : 92, 54);
      const hCls = typoTreat?.heroClass || '';

      return `<!-- 45-deg Top-Left Bleeding Corner Sash Carrying Giant Metric -->
      <div style="position:absolute; left:-96px; top:${spec.id === '9:16' ? 168 : 66}px; width:${compact ? 420 : 440}px; background:${pal.accent1}; color:${pal.onAccent1}; border-top:4px solid ${pal.ink}; border-bottom:4px solid ${pal.ink}; box-shadow:0 12px 26px ${pal.shadowKey}; transform:rotate(-34deg); padding:16px 20px; text-align:center; z-index:8;">
        <div class="mono" style="font-size:13px; font-weight:900; letter-spacing:0.2em;">JAPAN PRESSING</div>
        <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
      </div>

      <div style="${safeWrapStyle(grid)} justify-content:space-between; align-items:flex-end;">
        <div style="text-align:right;">
          <span class="mono" style="font-size:${compact ? 18 : 15}px; font-weight:900; color:${pal.ink}; border-bottom:2.5px solid ${pal.ink}; padding-bottom:4px;">${escapeHtml(copy.brand)}</span>
        </div>

        <!-- Lower-Right Airy Gallery Headline Balancing the Top-Left Sash -->
        <div style="max-width:${spec.isWide ? '62%' : '82%'}; text-align:right; padding-right:${footRightPad(grid, 0)}px; display:flex; flex-direction:column; align-items:flex-end; gap:14px;">
          <div style="width:64px; height:6px; background:${pal.accent2};"></div>
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          <span class="mono" style="background:${pal.ink}; color:${pal.bg}; padding:6px 14px; font-size:15px; font-weight:900;">${escapeHtml(copy.tag)} · ${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 75. venn-clash-rings — Overlapping Translucent Venn Diagram Clash Circles */
  {
    id: 'venn-clash-rings',
    name: '双撞色韦恩交集窗 · 私藏',
    family: 'signature-curated',
    grammar: 'G10',
    topology: 'portal-orbit',
    traits: { minimalism: 0.62, warmth: 0.2, saturation: 0.72, darkness: -0.25, retro: 0.25, tech: 0.35, organic: 0.25, symmetry: 0.75, drama: 0.78, eastern: -0.15, tactile: 0.25, geometric: 0.98 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const r = Math.round(Math.min(w, h) * (spec.isWide ? 0.34 : 0.33));
      const c1x = Math.round(w * 0.35);
      const c2x = Math.round(w * 0.65);
      const cy = Math.round(h * (spec.isWide ? 0.46 : 0.39));
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, r * 1.18, compact ? 116 : 102, 58);
      const hCls = typoTreat?.heroClass || '';

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <circle cx="${c1x}" cy="${cy}" r="${r}" fill="${pal.accent1}" fill-opacity="0.72" stroke="${pal.ink}" stroke-width="3.5"/>
        <circle cx="${c2x}" cy="${cy}" r="${r}" fill="${pal.accent2}" fill-opacity="0.72" stroke="${pal.ink}" stroke-width="3.5"/>
        <circle cx="${w * 0.5}" cy="${cy}" r="${Math.round(r * 0.58)}" fill="${pal.surface}" stroke="${pal.ink}" stroke-width="3.5"/>
      </svg>
      <div style="${safeWrapStyle(grid)} align-items:center; justify-content:space-between;">
        <div class="mono" style="width:100%; display:flex; justify-content:space-between; font-size:${compact ? 18 : 15}px; font-weight:900; color:${pal.ink};">
          <span>A ∩ B</span>
          <span>${escapeHtml(copy.brand)}</span>
        </div>

        <!-- Center Glowing Venn Intersection Lens Holding 46% -->
        <div style="flex:1; display:flex; align-items:center; justify-content:center; transform:translateY(${spec.isWide ? '-6px' : '-28px'});">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${pal.surfaceInk}; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom Crisp Editorial Headline Bar -->
        <div class="cl-card" style="width:100%; background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:16px; box-shadow:7px 7px 0 ${pal.ink}; padding:18px ${footRightPad(grid, 20)}px 18px 20px; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 76. ribbon-fold-banner — 3D Folded Origami Paper Ribbon Zig-Zag */
  {
    id: 'ribbon-fold-banner',
    name: '3D 折纸丝带横贯招牌 · 私藏',
    family: 'signature-curated',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: 0.2, warmth: 0.35, saturation: 0.72, darkness: -0.3, retro: 0.35, tech: -0.1, organic: 0.25, symmetry: -0.4, drama: 0.9, eastern: 0.1, tactile: 0.95, geometric: 0.88 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const foldDark1 = shiftOklch(pal.accent1, -0.22, 0.01, 0);
      const foldDark2 = shiftOklch(pal.accent2, -0.22, 0.01, 0);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 44, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.52, compact ? 132 : 104, 62);
      const hCls = typoTreat?.heroClass || '';

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <!-- Connecting Dark Origami Fold-Back Connectors Behind the Two Front Ribbons -->
        <polygon points="${w * 0.10},${h * 0.36} ${w * 0.88},${h * 0.24} ${w * 0.88},${h * 0.56} ${w * 0.10},${h * 0.66}" fill="${foldDark1}" stroke="${pal.ink}" stroke-width="3"/>
        <polygon points="${w * 0.08},${h * 0.60} ${w * 0.92},${h * 0.72} ${w * 0.78},${h * 0.86} ${w * 0.08},${h * 0.76}" fill="${foldDark2}" stroke="${pal.ink}" stroke-width="3"/>
      </svg>
      <div style="${safeWrapStyle(grid)} justify-content:space-between; gap:18px;">
        <div class="mono" style="display:flex; justify-content:space-between; font-size:${compact ? 19 : 15}px; font-weight:900; color:${pal.ink};">
          <span>${escapeHtml(copy.brand)}</span>
          <span>${escapeHtml(copy.tag)}</span>
        </div>

        <!-- Upper Front Folded Ribbon Segment Carrying Giant 46% -->
        <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:4px solid ${pal.ink}; box-shadow:8px 8px 0 ${pal.ink}; padding:${compact ? '18px 24px' : '14px 28px'}; transform:rotate(-4deg); display:flex; align-items:center; justify-content:space-between;">
          <span class="mono" style="font-size:16px; font-weight:900; letter-spacing:0.12em;">FOLD // 01</span>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Lower Counter-Angled Folded Ribbon Segment Carrying Headline -->
        <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; box-shadow:8px 8px 0 ${pal.ink}; padding:${compact ? '22px 22px' : '18px ' + footRightPad(grid, 26) + 'px 18px 26px'}; transform:rotate(3deg); margin-bottom:10px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 77. museum-plaque-wall — Large Gallery Passe-Partout Canvas + Curator Wall Plaque */
  {
    id: 'museum-plaque-wall',
    name: '美术馆展签大色域墙 · 私藏',
    family: 'signature-curated',
    grammar: 'G4',
    topology: 'side-split',
    traits: { minimalism: 0.92, warmth: 0.2, saturation: 0.25, darkness: -0.45, retro: 0.25, tech: -0.35, organic: -0.2, symmetry: 0.45, drama: 0.55, eastern: 0.35, tactile: 0.85, geometric: 0.88 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const leftW = innerW * 0.54;
      const rightW = innerW * 0.44 - 16;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, rightW - 14, compact ? 48 : 50, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, leftW * 0.72, compact ? 108 : 108, 56);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} flex-direction:row; gap:18px; align-items:stretch;">
        <!-- Left 54% Passe-Partout Framed Gallery Artwork Holding Monumental 46% -->
        <div class="cl-card" style="width:54%; background:${pal.surface}; border:4px solid ${pal.ink}; box-shadow:10px 14px 32px ${pal.shadowKey}; padding:18px; display:flex; flex-direction:column;">
          <div style="flex:1; background:${pal.accent1}; color:${pal.onAccent1}; border:2px solid ${hexWithAlpha(pal.ink, 0.35)}; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px; text-align:center;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
            <div style="width:40px; height:2px; background:${pal.onAccent1}; margin-top:14px; opacity:0.7;"></div>
          </div>
          <div class="mono" style="margin-top:10px; font-size:12px; font-weight:800; color:${pal.surfaceMutedInk}; text-align:center;">PLATE I · 2026</div>
        </div>

        <!-- Right 46% Museum Curator Wall Plaque Floating on Gallery Wall -->
        <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; padding:12px ${footRightPad(grid, 0)}px 12px 0;">
          <div class="mono" style="font-size:${compact ? 16 : 14}px; font-weight:900; color:${pal.mutedInk}; letter-spacing:0.12em;">EXHIBITION</div>

          <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border-left:5px solid ${pal.ink}; box-shadow:0 10px 24px ${pal.shadowKey}; padding:18px 16px;">
            <div class="mono" style="font-size:12px; font-weight:800; color:${pal.surfaceMutedInk}; margin-bottom:8px;">${escapeHtml(copy.brand)}</div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>

          <div class="mono" style="font-size:13px; font-weight:800; color:${pal.mutedInk};">${escapeHtml(copy.tag)} · ${escapeHtml(copy.ctaPrimary)}</div>
        </div>
      </div>`;
    },
  },

  /* 78. cassette-deck-window — Retro Audio Cassette Twin Tape-Reel Sprockets + Lower Striped Label */
  {
    id: 'cassette-deck-window',
    name: '复古卡带双轴透明窗 · 私藏',
    family: 'signature-curated',
    grammar: 'G5',
    topology: 'top-num',
    traits: { minimalism: 0.15, warmth: 0.45, saturation: 0.55, darkness: 0.1, retro: 1.0, tech: 0.35, organic: -0.35, symmetry: 0.92, drama: 0.65, eastern: -0.15, tactile: 0.96, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const shell = pal.isDark ? '#20222A' : '#1E2026';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 60, compact ? 58 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 104 : 92, 54);
      const hCls = typoTreat?.heroClass || '';
      const reelSvg = `<svg width="56" height="56" viewBox="0 0 60 60" style="flex-shrink:0;">
        <circle cx="30" cy="30" r="26" fill="#FAF8F2" stroke="#141414" stroke-width="3"/>
        <circle cx="30" cy="30" r="12" fill="${shell}"/>
        <line x1="30" y1="6" x2="30" y2="54" stroke="${shell}" stroke-width="4"/>
        <line x1="6" y1="30" x2="54" y2="30" stroke="${shell}" stroke-width="4"/>
      </svg>`;

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; background:${shell}; color:#FAF8F2; border:4px solid #0B0C0E; border-radius:22px; box-shadow:0 20px 44px rgba(0,0,0,0.4); padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
          <!-- Top Tape Reel Deck Window Holding Giant 46% Between Twin Sprockets -->
          <div style="background:#0F1116; border:3px solid ${pal.accent1}; border-radius:14px; padding:18px 14px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
            ${reelSvg}
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ensureReadable(pal.accent1, '#0F1116', { minLc: 60, minWcag: 4.5 })}; line-height:0.86; text-align:center;">${renderBigNumHtml(copy.bigNum)}</div>
            ${reelSvg}
          </div>

          <!-- Classic Striped Lower Cassette Paper Label Carrying Bold Headline -->
          <div style="flex:1; background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid #0B0C0E; border-radius:12px; overflow:hidden; display:flex; flex-direction:column;">
            <div style="background:${pal.accent2}; color:${pal.onAccent2}; padding:8px 16px; border-bottom:3px solid #0B0C0E; display:flex; justify-content:space-between; font-weight:900;">
              <span class="mono" style="font-size:${compact ? 18 : 15}px;">SIDE A · ${escapeHtml(copy.brand)}</span>
              <span class="mono" style="font-size:14px;">C-90</span>
            </div>
            <div style="flex:1; padding:18px ${footRightPad(grid, 18)}px 18px 18px; display:flex; align-items:center; justify-content:center; text-align:center;">
              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
            </div>
          </div>

          <!-- Cassette Bottom Trapezoid Drive Bar -->
          <div style="width:68%; align-self:center; height:22px; background:#2E323D; border-radius:8px 8px 0 0; display:flex; justify-content:space-around; align-items:center;">
            <span style="width:10px; height:10px; border-radius:50%; background:#0B0C0E;"></span>
            <span style="width:10px; height:10px; border-radius:50%; background:#0B0C0E;"></span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 79. stairs-terrace-steps — 4-Tier Architectural Climbing Color Terraces (BL to TR) */
  {
    id: 'stairs-terrace-steps',
    name: '建筑阶梯叠层色块 · 私藏',
    family: 'signature-curated',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: 0.45, warmth: 0.25, saturation: 0.68, darkness: -0.25, retro: 0.25, tech: 0.25, organic: -0.85, symmetry: -0.65, drama: 0.85, eastern: -0.1, tactile: 0.65, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const y2 = Math.round(grid.pad.top + innerH * 0.30);
      const y3 = Math.round(grid.pad.top + innerH * 0.76);
      const y4 = Math.round(grid.pad.top + innerH * 0.87);
      const x1 = Math.round(w * 0.42);
      const x2 = Math.round(w * 0.22);
      const x3 = Math.round(w * 0.10);
      const availHeroW = w - x2 - grid.pad.right - 28;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, availHeroW, compact ? 58 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, w - x1 - grid.pad.right - 20, compact ? 116 : 98, 56);
      const hCls = typoTreat?.heroClass || '';

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
        <!-- 4 Climbing Architectural Terraces Aligned Pixel-for-Pixel to Content Bands -->
        <rect x="${x1}" y="0" width="${w - x1 + 4}" height="${h}" fill="${pal.accent1}" stroke="${pal.ink}" stroke-width="4"/>
        <rect x="${x2}" y="${y2}" width="${w - x2 + 4}" height="${h - y2 + 4}" fill="${pal.surface}" stroke="${pal.ink}" stroke-width="4"/>
        <rect x="${x3}" y="${y3}" width="${w - x3 + 4}" height="${h - y3 + 4}" fill="${pal.accent2}" stroke="${pal.ink}" stroke-width="4"/>
        <rect x="-2" y="${y4}" width="${w + 4}" height="${h - y4 + 4}" fill="${pal.accent3}" stroke="${pal.ink}" stroke-width="4"/>
      </svg>
      <div style="position:relative; z-index:10; width:100%; height:100%; display:flex; flex-direction:column;">
        <!-- Terrace 1 (Peak): Top-Right 46% Safely Inside Accent1 Block -->
        <div style="height:${y2}px; padding:${grid.pad.top}px ${grid.pad.right}px 12px ${x1 + 16}px; display:flex; flex-direction:column; justify-content:center; align-items:flex-end; text-align:right;">
          <div class="mono" style="font-size:14px; font-weight:900; letter-spacing:0.08em; color:${pal.onAccent1};">STEP 04 · PEAK</div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${pal.onAccent1}; margin-top:4px;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Terrace 2 (Main Gallery): Crisp Headline Vertically Centered Inside Surface Block -->
        <div style="height:${y3 - y2}px; padding:16px ${grid.pad.right}px 16px ${x2 + 22}px; display:flex; align-items:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>

        <!-- Terrace 3 (Riser): Secondary Tag Strip -->
        <div style="height:${y4 - y3}px; padding:0 ${grid.pad.right}px 0 ${x3 + 20}px; display:flex; align-items:center; justify-content:space-between;">
          <span class="mono" style="font-size:14px; font-weight:900; letter-spacing:0.1em; color:${pal.onAccent2};">LEVEL 02 · ${escapeHtml(copy.tag)}</span>
        </div>

        <!-- Terrace 4 (Base Plinth): Brand & CTA -->
        <div style="flex:1; padding:0 ${footRightPad(grid, grid.pad.right)}px ${Math.max(10, Math.round(grid.pad.bottom * 0.45))}px ${grid.pad.left}px; display:flex; align-items:center; justify-content:space-between; font-size:${compact ? 19 : 16}px; font-weight:900; color:${pal.onAccent3};">
          <span>${escapeHtml(copy.brand)}</span>
          <span class="mono">${escapeHtml(copy.ctaPrimary)} →</span>
        </div>
      </div>`;
    },
  },

  /* 80. keyhole-monolith — Monumental Monolith Pierced by Giant Geometric Keyhole Portal */
  {
    id: 'keyhole-monolith',
    name: '纪念碑钥匙孔视窗 · 私藏',
    family: 'signature-curated',
    grammar: 'G7',
    topology: 'portal-orbit',
    traits: { minimalism: 0.72, warmth: 0.1, saturation: 0.45, darkness: 0.45, retro: 0.35, tech: -0.1, organic: -0.4, symmetry: 1.0, drama: 0.92, eastern: 0.05, tactile: 0.65, geometric: 0.96 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const monoBg = pal.isDark ? '#0D1017' : pal.ink;
      const monoInk = ensureReadable('#FAF8F2', monoBg, { minLc: 72, minWcag: 6.5 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, Math.min(w, h) * 0.42, compact ? 104 : 92, 54);
      const hCls = typoTreat?.heroClass || '';
      const cx = w * 0.5;
      const cy = h * (spec.isWide ? 0.34 : 0.36);
      const kr = Math.round(Math.min(w, h) * (spec.isWide ? 0.24 : 0.25));

      return `<div style="position:absolute; inset:0; background:${monoBg}; z-index:0;"></div>
      <!-- Giant Illuminated Keyhole Silhouette Carved Out of Monolith -->
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <circle cx="${cx}" cy="${cy}" r="${kr}" fill="${pal.accent1}"/>
        <polygon points="${cx - kr * 0.42},${cy + kr * 0.65} ${cx + kr * 0.42},${cy + kr * 0.65} ${cx + kr * 0.72},${h * 0.70} ${cx - kr * 0.72},${h * 0.70}" fill="${pal.accent1}"/>
      </svg>
      <div style="${safeWrapStyle(grid)} align-items:center; justify-content:space-between; color:${monoInk};">
        <div class="mono" style="font-size:${compact ? 18 : 15}px; font-weight:900; letter-spacing:0.18em; color:${ensureReadable(pal.accent2, monoBg, { minLc: 55, minWcag: 4.0 })};">${escapeHtml(copy.brand)}</div>

        <!-- Glowing Metric Floating Inside the Keyhole Circular Chamber -->
        <div style="flex:1; display:flex; align-items:center; justify-content:center; transform:translateY(${spec.isWide ? '-26px' : '-56px'});">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${pal.onAccent1}; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Grounded Pedestal Headline Across Monolith Base -->
        <div style="width:100%; border-top:2.5px solid ${hexWithAlpha(monoInk, 0.35)}; padding-top:14px; padding-right:${footRightPad(grid, 0)}px; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${monoInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 81. price-tag-hang — Tilted Streetwear Hang-Tag Dangling from Cord & Metal Grommet */
  {
    id: 'price-tag-hang',
    name: '潮牌穿绳斜吊牌 · 私藏',
    family: 'signature-curated',
    grammar: 'G9',
    topology: 'collage-slant',
    traits: { minimalism: 0.3, warmth: 0.2, saturation: 0.65, darkness: -0.25, retro: 0.35, tech: 0.15, organic: 0.15, symmetry: -0.35, drama: 0.85, eastern: -0.1, tactile: 0.96, geometric: 0.75 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const tagW = spec.isWide ? Math.round(innerW * 0.62) : Math.round(innerW * 0.82);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, tagW - 44, compact ? 56 : 50, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, tagW - 48, compact ? 118 : 96, 58);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} align-items:center; justify-content:center; position:relative;">
        <!-- Dangling Cord from Top Edge -->
        <div style="position:absolute; top:0; left:50%; transform:translateX(-50%); width:4px; height:${spec.id === '9:16' ? 168 : 54}px; background:${pal.ink}; z-index:2;"></div>

        <!-- Angled Streetwear Hang-Tag Card with Chamfered Shoulders & Eyelet -->
        <div class="cl-card" style="width:${tagW}px; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; border-radius:16px; box-shadow:10px 12px 0 ${pal.ink}; transform:rotate(-2.6deg); overflow:hidden; display:flex; flex-direction:column; position:relative; z-index:5;">
          <!-- Top Grommet Header + Giant Price/Metric Tag -->
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; padding:20px 22px 18px; border-bottom:4px dashed ${pal.ink}; display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px;">
            <span style="width:24px; height:24px; border-radius:50%; background:${pal.bg}; border:4px solid ${pal.ink}; box-shadow:inset 0 2px 4px rgba(0,0,0,0.25);"></span>
            <span class="mono" style="font-size:15px; font-weight:900; letter-spacing:0.14em;">${escapeHtml(copy.brand)}</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>

          <!-- Lower Perforated Tag Body Holding Headline -->
          <div style="padding:22px 22px 24px; text-align:center; display:flex; flex-direction:column; gap:12px;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
            <div class="mono" style="font-size:14px; font-weight:900; color:${pal.surfaceMutedInk};">SIZE: FREE · ${escapeHtml(copy.tag)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 82. mirror-reflection-split — Horizon Metric Standing Over Inverted Dark Mirror Echo */
  {
    id: 'mirror-reflection-split',
    name: '镜像倒影双生屏 · 私藏',
    family: 'signature-curated',
    grammar: 'G10',
    topology: 'top-num',
    traits: { minimalism: 0.72, warmth: -0.15, saturation: 0.45, darkness: 0.35, retro: 0.1, tech: 0.65, organic: -0.25, symmetry: 0.95, drama: 0.92, eastern: 0.1, tactile: 0.35, geometric: 0.88 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const topBg = pal.isDark ? pal.surface : '#F6F5F0';
      const topFg = ensureReadable('#141414', topBg, { minLc: 75, minWcag: 7 });
      const botBg = pal.isDark ? '#0B0D14' : pal.ink;
      const botFg = ensureReadable('#FAF8F2', botBg, { minLc: 75, minWcag: 7 });
      const echoCol = ensureReadable(pal.accent1, botBg, { minLc: 50, minWcag: 3.5 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 62 : 56, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.72, compact ? 156 : 126, 76);
      const hCls = typoTreat?.heroClass || '';
      const topPad = spec.id === '9:16' ? '140px' : '26px';
      const botPad = spec.id === '9:16' ? '166px' : '28px';

      return `<div style="position:relative; z-index:10; width:100%; height:100%; display:flex; flex-direction:column;">
        <!-- Top 50% Bright Surface w/ Giant Metric Standing Flush on Horizon -->
        <div style="flex:1; background:${topBg}; color:${topFg}; padding:${topPad} 28px 0; display:flex; flex-direction:column; justify-content:space-between; align-items:center; border-bottom:4px solid ${pal.accent1}; overflow:hidden;">
          <div class="mono" style="width:100%; display:flex; justify-content:space-between; font-size:${compact ? 18 : 15}px; font-weight:900; color:${hexWithAlpha(topFg, 0.72)};">
            <span>${escapeHtml(copy.brand)}</span>
            <span>MIRROR // 180°</span>
          </div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.8; color:${topFg}; margin-bottom:-4px;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom 50% Inverted Dark Reflection w/ Ghost Flipped Echo Behind Razor Headline -->
        <div style="flex:1; background:${botBg}; color:${botFg}; padding:0 ${footRightPad(grid, 28)}px ${botPad} 28px; position:relative; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; overflow:hidden;">
          <div class="mono" style="position:absolute; top:-4px; left:50%; transform:translateX(-50%) scaleY(-1); font-size:${numSize}px; font-weight:900; line-height:0.8; color:${echoCol}; opacity:0.16; pointer-events:none; white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
          <div class="cl-hero ${hCls}" style="position:relative; z-index:4; font-size:${size}px; color:${botFg};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 83. postage-stamp-perforated — True Scalloped Postage Stamp Border + Wavy Postmark */
  {
    id: 'postage-stamp-perforated',
    name: '锯齿邮票邮戳珍藏 · 私藏',
    family: 'signature-curated',
    grammar: 'G5',
    topology: 'side-split',
    traits: { minimalism: 0.35, warmth: 0.55, saturation: 0.45, darkness: -0.4, retro: 0.96, tech: -0.75, organic: 0.3, symmetry: 0.65, drama: 0.6, eastern: 0.15, tactile: 1.0, geometric: 0.72 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const stampBg = pal.surface;
      const stampFg = pal.surfaceInk;
      const matteBg = shiftOklch(pal.bg, pal.isDark ? 0.08 : -0.10, 0.01, 0);
      const leftW = innerW * 0.58 - 26;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, leftW, compact ? 52 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.32, compact ? 92 : 90, 50);
      const hCls = typoTreat?.heroClass || '';
      const perfSvg = stampPerforationsSvg(innerW, innerH, 24, 7.5, matteBg, hexWithAlpha(pal.ink, 0.42));

      return `<div style="position:absolute; inset:0; background:${matteBg}; z-index:0;"></div>
      <div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="position:relative; width:${innerW}px; height:${innerH}px; background:${stampBg}; color:${stampFg}; box-shadow:0 16px 36px ${pal.shadowKey}; padding:20px; display:flex;">
          <!-- True Perforated Stamp Edge Cutouts -->
          <svg viewBox="0 0 ${innerW} ${innerH}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:12; overflow:hidden;">
            ${perfSvg}
          </svg>

          <!-- Inner Engraved Stamp Frame: Left Commemorative Headline / Right Denomination & Postmark -->
          <div style="flex:1; border:3px solid ${stampFg}; outline:1.5px solid ${stampFg}; outline-offset:-7px; padding:18px ${footRightPad(grid, 16)}px 18px 18px; display:grid; grid-template-columns:1.25fr 0.75fr; gap:14px; align-items:stretch;">
            <div style="display:flex; flex-direction:column; justify-content:space-between; border-right:2px solid ${hexWithAlpha(stampFg, 0.25)}; padding-right:14px;">
              <div class="mono" style="font-size:${compact ? 16 : 14}px; font-weight:900; letter-spacing:0.14em; color:${pal.surfaceMutedInk};">AIR MAIL · POSTAGE</div>
              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${stampFg}; margin:auto 0;">${heroHtml}</div>
              <div style="font-size:${compact ? 18 : 15}px; font-weight:900; color:${stampFg};">${escapeHtml(copy.brand)}</div>
            </div>

            <div style="display:flex; flex-direction:column; justify-content:space-between; align-items:center; text-align:center; position:relative;">
              <!-- Circular Wavy Postmark Cancellation Stamp -->
              <svg viewBox="0 0 140 80" style="width:100%; max-width:130px; height:64px; opacity:0.65;">
                <circle cx="42" cy="40" r="28" fill="none" stroke="${stampFg}" stroke-width="2.5"/>
                <circle cx="42" cy="40" r="20" fill="none" stroke="${stampFg}" stroke-width="1.2"/>
                <path d="M 74 24 Q 90 16 106 24 T 136 24 M 74 40 Q 90 32 106 40 T 136 40 M 74 56 Q 90 48 106 56 T 136 56" fill="none" stroke="${stampFg}" stroke-width="2.2"/>
              </svg>

              <div style="background:${pal.accent1}; color:${pal.onAccent1}; border:3px solid ${stampFg}; padding:14px 10px; width:100%;">
                <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.88;">${renderBigNumHtml(copy.bigNum)}</div>
              </div>

              <span class="mono" style="font-size:13px; font-weight:900; color:${pal.surfaceMutedInk};">${escapeHtml(copy.tag)}</span>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 84. accordion-spine-stripes — 5 Pleated Paper-Fold Vertical Panels */
  {
    id: 'accordion-spine-stripes',
    name: '手风琴折页竖栏 · 私藏',
    family: 'signature-curated',
    grammar: 'G3',
    topology: 'side-split',
    traits: { minimalism: 0.55, warmth: 0.2, saturation: 0.55, darkness: -0.3, retro: 0.45, tech: 0.1, organic: 0.05, symmetry: 0.35, drama: 0.72, eastern: 0.15, tactile: 0.94, geometric: 0.9 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.52 - 22, compact ? 52 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, spec.isWide ? 190 : 240, compact ? 108 : 96, 56);
      const hCls = typoTreat?.heroClass || '';
      const creaseL = 'linear-gradient(90deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 22%, rgba(255,255,255,0.16) 100%)';
      const creaseR = 'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.16) 100%)';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; border:3.5px solid ${pal.ink}; box-shadow:8px 8px 0 ${pal.ink}; display:grid; grid-template-columns:11% 11% 24% 54%; overflow:hidden;">
          <!-- Pleat 1 -->
          <div style="background:${pal.accent3}; background-image:${creaseL}; border-right:2px solid ${pal.ink}; display:flex; align-items:center; justify-content:center;">
            <span class="mono" style="writing-mode:vertical-rl; font-size:15px; font-weight:900; color:${pal.onAccent3}; letter-spacing:0.14em;">${escapeHtml(copy.tag)}</span>
          </div>
          <!-- Pleat 2 -->
          <div style="background:${pal.accent2}; background-image:${creaseR}; border-right:2px solid ${pal.ink}; display:flex; align-items:center; justify-content:center;">
            <span class="mono" style="writing-mode:vertical-rl; font-size:15px; font-weight:900; color:${pal.onAccent2}; letter-spacing:0.12em;">${escapeHtml(copy.brand)}</span>
          </div>
          <!-- Pleat 3: Bright Fold Panel Popping Monumental 46% -->
          <div style="background:${pal.accent1}; background-image:${creaseL}; color:${pal.onAccent1}; border-right:3px solid ${pal.ink}; display:flex; align-items:center; justify-content:center; overflow:hidden;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; transform:rotate(-90deg); white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <!-- Pleat 4-5 Unfolded Wide Reading Surface -->
          <div style="background:${pal.surface}; background-image:${creaseR}; color:${pal.surfaceInk}; padding:24px ${footRightPad(grid, 20)}px 24px 20px; display:flex; flex-direction:column; justify-content:space-between;">
            <span class="mono" style="font-size:13px; font-weight:900; color:${pal.surfaceMutedInk};">FOLDING FOLIO // 05</span>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>
            <span style="align-self:flex-start; background:${pal.ink}; color:${pal.bg}; padding:6px 14px; font-size:${compact ? 17 : 15}px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 85. window-blinds-slice — Architectural Louver Slats Slicing Behind Diagonal Cutout Blocks */
  {
    id: 'window-blinds-slice',
    name: '百叶窗光条斜切屏 · 私藏',
    family: 'signature-curated',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.48, warmth: 0.15, saturation: 0.6, darkness: 0.25, retro: 0.4, tech: 0.45, organic: -0.8, symmetry: 0.2, drama: 0.88, eastern: -0.1, tactile: 0.55, geometric: 0.98 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.78, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 132 : 108, 64);
      const hCls = typoTreat?.heroClass || '';
      const slats = Array.from({ length: 14 }, (_, i) =>
        `<div style="flex:1; background:${i % 2 === 0 ? pal.ink : pal.accent1}; opacity:${i % 2 === 0 ? 0.92 : 0.34};"></div>`
      ).join('');

      return `<div style="position:absolute; inset:0; display:flex; flex-direction:column; gap:5px; background:${pal.bg}; z-index:0;">${slats}</div>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <!-- Top-Left Solid Louver Cutout Metric Window -->
        <div class="cl-card" style="align-self:flex-start; background:${pal.accent1}; color:${pal.onAccent1}; border:4px solid ${pal.surface}; box-shadow:9px 9px 0 ${pal.accent2}; padding:16px 26px;">
          <div class="mono" style="font-size:14px; font-weight:900; letter-spacing:0.12em;">${escapeHtml(copy.brand)}</div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; margin-top:4px;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom-Right Diagonal Cutout Headline Window -->
        <div class="cl-card" style="align-self:flex-end; max-width:${spec.isWide ? '64%' : '86%'}; margin-right:${footRightPad(grid, 0)}px; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; box-shadow:9px 9px 0 ${pal.accent1}; padding:22px 24px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 86. seismograph-pulse-split — Dark Oscilloscope High-Energy Seismic Spike + Bright Paper Band */
  {
    id: 'seismograph-pulse-split',
    name: '地震仪脉冲峰顶双屏 · 私藏',
    family: 'signature-curated',
    grammar: 'G1',
    topology: 'top-num',
    traits: { minimalism: 0.35, warmth: -0.25, saturation: 0.65, darkness: 0.55, retro: 0.25, tech: 0.9, organic: -0.35, symmetry: 0.35, drama: 0.96, eastern: -0.25, tactile: 0.35, geometric: 0.9 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const scopeBg = '#0D1018';
      const pulseCol = ensureReadable(pal.accent1, scopeBg, { minLc: 62, minWcag: 5 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.58, compact ? 142 : 114, 66);
      const hCls = typoTreat?.heroClass || '';

      // Deterministic sharp seismic pulse waveform spiking under the peak readout
      const rng = createMulberry32((genome.seed || 77) + 909);
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const x = (i / 40) * 500;
        const dist = Math.abs(i - 22);
        const env = Math.exp(-(dist * dist) / 36);
        const y = 110 + (i % 2 === 0 ? -1 : 1) * (6 + env * 86 + rng() * 14 * env);
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      const topPad = spec.id === '9:16' ? '140px' : '24px';
      const botPad = spec.id === '9:16' ? '166px' : '24px';

      return `<div style="position:relative; z-index:10; width:100%; height:100%; display:flex; flex-direction:column;">
        <!-- Upper 54% Dark Oscilloscope Peak Chamber -->
        <div style="flex:1.12; background:${scopeBg}; color:#FAF8F2; padding:${topPad} 26px 14px; display:flex; flex-direction:column; justify-content:space-between; border-bottom:5px solid ${pulseCol}; position:relative; overflow:hidden;">
          <div class="mono" style="display:flex; justify-content:space-between; font-size:${compact ? 17 : 14}px; font-weight:900; color:${pulseCol}; z-index:4;">
            <span>SEISMO // ${escapeHtml(copy.brand)}</span>
            <span>ALERT</span>
          </div>
          <svg viewBox="0 0 500 220" preserveAspectRatio="none" style="position:absolute; inset:28px 0 0 0; width:100%; height:calc(100% - 28px); pointer-events:none; opacity:0.52;">
            <line x1="0" y1="110" x2="500" y2="110" stroke="${pulseCol}" stroke-width="1" stroke-dasharray="5 6" stroke-opacity="0.45"/>
            <polyline points="${pts.join(' ')}" fill="none" stroke="${pulseCol}" stroke-width="4" stroke-linejoin="round"/>
          </svg>
          <div style="position:relative; z-index:5; text-align:center; margin:auto 0;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${pulseCol}; text-shadow:0 6px 24px rgba(0,0,0,0.85); line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Lower 46% High-Contrast Bright Paper Band Carrying Crisp Headline -->
        <div style="flex:0.88; background:${pal.surface}; color:${pal.surfaceInk}; padding:22px ${footRightPad(grid, 26)}px ${botPad} 26px; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>
          <div class="mono" style="display:flex; justify-content:space-between; align-items:center; font-size:15px; font-weight:900; color:${pal.surfaceMutedInk}; border-top:2px solid ${hexWithAlpha(pal.ink, 0.2)}; padding-top:8px;">
            <span>${escapeHtml(copy.tag)}</span>
            <span style="color:${pal.surfaceInk};">▶ ${escapeHtml(copy.ctaPrimary)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 87. bookmark-ribbon-spine — Luxury Hardcover Cloth Spine (vertical-rl) + Notched Silk Bookmark Ribbon */
  {
    id: 'bookmark-ribbon-spine',
    name: '精装书脊丝带书签 · 私藏',
    family: 'signature-curated',
    grammar: 'G4',
    topology: 'vertical-spine',
    traits: { minimalism: 0.88, warmth: 0.45, saturation: 0.25, darkness: -0.25, retro: 0.72, tech: -0.82, organic: 0.45, symmetry: 0.35, drama: 0.6, eastern: 0.88, tactile: 0.98, geometric: 0.55 },
    render({ grid, pal, copy }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const serif = '"Source Han Serif CN", "Noto Serif SC", serif';
      const vSize = Math.round(Math.max(42, Math.min(62, (innerH * 0.72) / Math.max(6, copy.title.length * 0.64))));
      const ribW = compact ? 156 : 164;
      const numSize = fitFontPx(copy.bigNum, ribW - 24, compact ? 74 : 72, 46);

      return `<div style="${safeWrapStyle(grid, 'padding-top:0;')} flex-direction:row; justify-content:space-between; align-items:stretch; gap:18px;">
        <!-- Left Open Hardcover Face w/ Hanging Notched Silk Bookmark Ribbon Bearing 46% -->
        <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; padding-bottom:6px;">
          <!-- Swallowing-Tail Silk Bookmark Hanging Flush from Top Canvas Edge -->
          <div class="cl-card" style="width:${ribW}px; background:${pal.accent1}; color:${pal.onAccent1}; padding:${spec.id === '9:16' ? '156px 14px 48px' : '42px 14px 48px'}; clip-path:polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 28px), 0 100%); box-shadow:0 14px 28px ${pal.shadowKey}; display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px;">
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.16em; opacity:0.84;">BOOKMARK</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.88;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px;">
            <span style="font-size:${compact ? 22 : 17}px; font-weight:900; font-family:${serif}; color:${pal.ink}; letter-spacing:0.12em;">${escapeHtml(copy.brand)}</span>
            <span class="mono" style="font-size:13px; font-weight:800; color:${pal.mutedInk};">${escapeHtml(copy.tag)} · ${escapeHtml(copy.ctaPrimary)}</span>
          </div>
        </div>

        <!-- Right Stitched Hardcover Cloth Spine Holding Vertical-RL Headline -->
        <div class="cl-card" style="margin-top:${grid.pad.top}px; background:${pal.surface}; color:${pal.surfaceInk}; border-left:4px dashed ${hexWithAlpha(pal.ink, 0.35)}; border-top:3px solid ${pal.ink}; border-right:3px solid ${pal.ink}; border-bottom:3px solid ${pal.ink}; padding:22px 18px; box-shadow:6px 6px 0 ${pal.ink}; display:flex; align-items:flex-start;">
          <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; color:${pal.surfaceInk}; font-family:${serif}; max-height:${Math.round(innerH * 0.88)}px;">${renderVerticalSpineHtml(copy.title)}</div>
        </div>
      </div>`;
    },
  },
];
