/**
 * ChooseLove v2.2 Archetypes · Group C: Tangible Print Objects, High-CTR Comic, Data, Neon, G7-G10 (23 Archetypes)
 * (core/archetypes/pop_objects.mjs)
 *
 * v2.2 Spatial Liberation:
 *  - Added explicit `topology` field to all 23 archetypes
 *  - Restructured 9 layouts to shatter top-title monotony:
 *      vinyl-sleeve (center 58% LP disc w/ 46% label + bottom album title),
 *      magazine-editorial (220px giant 「 」 corner quotes + staggered title + BR breaking metric),
 *      tarot-arcana (center giant starlight diamond + bottom title),
 *      manga-panel (slanted 3-panel storyboard: TL title / TR speedlines / BR breaking metric),
 *      hazard-tape (top double hazard tape + top giant 46% + bottom black title bar),
 *      data-spark (top 54% sparkline screen + bottom dual-column split),
 *      iso-blocks (top 54% isometric blocks lifting 46% + bottom full-width title),
 *      hk-neon-sign (left vertical-rl cantilevered neon sign + lower-right horizontal mini neon 46%),
 *      star-atlas (upper-center 58% brass astrolabe + bottom arc band title)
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
  renderVerticalSpineHtml,
  renderAbstractHeroBarsHtml,
  safeWrapStyle,
  footRightPad,
} from './shared.mjs';

export const POP_OBJECTS_ARCHETYPES = [
  /* 30. boarding-pass — G9: Perforated Airline Boarding Pass Stub */
  {
    id: 'boarding-pass',
    name: '登机牌撕票存根',
    family: 'print-objects',
    grammar: 'G9',
    topology: 'top-title',
    traits: { minimalism: 0.25, warmth: 0.15, saturation: 0.35, darkness: -0.4, retro: 0.45, tech: 0.35, organic: -0.45, symmetry: 0.45, drama: 0.35, eastern: -0.2, tactile: 0.9, geometric: 0.75 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, spec.isWide ? innerW * 0.58 : innerW - 56, compact ? 62 : 52, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, spec.isWide ? innerW * 0.3 : innerW * 0.52, compact ? 116 : 82, 54);
      const hCls = typoTreat?.heroClass || '';

      const bars = [];
      const rng = createMulberry32(707);
      let bx = 0;
      while (bx < 160) {
        const bw = 2 + Math.floor(rng() * 4);
        bars.push(`<rect x="${bx}" y="0" width="${bw}" height="32" fill="${pal.surfaceInk}"/>`);
        bx += bw + 2 + Math.floor(rng() * 3);
      }

      return `<div style="${safeWrapStyle(grid)} justify-content:center;">
        <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${pal.ink}; border-radius:20px; box-shadow:8px 8px 0 ${pal.ink}; overflow:hidden; display:grid; grid-template-columns:${spec.isWide ? '1.65fr 0.75fr' : '1fr'};">
          <div style="padding:${spec.isWide ? '22px 26px' : '24px 22px'}; border-right:${spec.isWide ? `3px dashed ${hexWithAlpha(pal.ink, 0.38)}` : 'none'}; border-bottom:${spec.isWide ? 'none' : `3px dashed ${hexWithAlpha(pal.ink, 0.38)}`}; display:flex; flex-direction:column; justify-content:space-between; gap:18px;">
            <div style="background:${pal.accent1}; color:${pal.onAccent1}; padding:8px 14px; border-radius:10px; border:2px solid ${pal.ink}; display:flex; justify-content:space-between; align-items:center; font-weight:900;">
              <span class="mono" style="font-size:${compact ? 20 : 15}px;">${escapeHtml(copy.brand)}</span>
              ${ICONS.plane(22, pal.onAccent1)}
            </div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px;">${heroHtml}</div>
          </div>

          <div style="background:${pal.surfaceAlt}; padding:${spec.isWide ? '22px ' + footRightPad(grid, 20) + 'px 22px 20px' : '22px 20px'}; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; gap:12px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ensureReadable(pal.accent2, pal.surfaceAlt, { minLc: 50, minWcag: 3.5 })};">${renderBigNumHtml(copy.bigNum)}</div>
            <svg width="160" height="32" viewBox="0 0 160 32" style="max-width:100%;">${bars.join('')}</svg>
          </div>
        </div>
      </div>`;
    },
  },

  /* 31. vinyl-sleeve — v2.2 Refactored: Centered Upper 58% Huge Grooved Vinyl Disc (Center Label 46%) + Bottom Minimal Album Title */
  {
    id: 'vinyl-sleeve',
    name: '黑胶大圆盘中心专辑封',
    family: 'print-objects',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.3, warmth: 0.4, saturation: 0.45, darkness: 0.25, retro: 0.96, tech: -0.35, organic: 0.15, symmetry: 0.9, drama: 0.65, eastern: -0.1, tactile: 0.92, geometric: 0.8 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const discD = Math.round(Math.min(innerW * 0.86, innerH * 0.58));
      const labelD = Math.round(discD * 0.54);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, labelD * 0.78, compact ? 84 : 74, 48);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} align-items:center; justify-content:space-between; gap:16px;">
        <div class="mono" style="width:100%; display:flex; justify-content:space-between; font-size:${compact ? 17 : 14}px; font-weight:900; color:${pal.mutedInk}; border-bottom:2px solid ${hexWithAlpha(pal.ink, 0.25)}; padding-bottom:8px;">
          <span>33⅓ RPM · STEREO</span>
          <span>${escapeHtml(copy.brand)}</span>
        </div>

        <!-- Centered 58% 12-inch Grooved Vinyl LP Disc with Center Metric Label -->
        <div class="cl-card" style="width:${discD}px; height:${discD}px; border-radius:50%; background:radial-gradient(circle, #18181C 0%, #141416 42%, #292930 44%, #141416 47%, #25252B 58%, #141416 61%, #2A2A32 72%, #141416 75%, #232329 86%, #111114 100%); box-shadow:0 22px 46px rgba(0,0,0,0.42); border:3px solid #09090B; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <div style="width:${labelD}px; height:${labelD}px; border-radius:50%; background:${pal.accent1}; color:${pal.onAccent1}; border:4px solid #141414; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; position:relative;">
            <span style="width:12px; height:12px; border-radius:50%; background:#141414; position:absolute; top:12px;"></span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; margin-top:8px;">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.12em; margin-top:4px;">SIDE A</span>
          </div>
        </div>

        <!-- Bottom Minimalist Album Headline Strip -->
        <div style="width:100%; border-top:3.5px solid ${pal.ink}; padding-top:14px; padding-right:${footRightPad(grid, 0)}px; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 32. film-contact — G3: 12-Col Darkroom Contact Sheet with Towering Masthead + Vertical Sprocket Rail */
  {
    id: 'film-contact',
    name: '35mm 暗房多栏胶片 · G3',
    family: 'print-objects',
    grammar: 'G3',
    topology: 'top-title',
    traits: { minimalism: 0.25, warmth: 0.45, saturation: 0.15, darkness: 0.85, retro: 0.95, tech: -0.25, organic: 0.3, symmetry: 0.35, drama: 0.65, eastern: 0.1, tactile: 0.85, geometric: 0.7 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const filmBlack = '#141312';
      const amber = '#F4A236';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 88, compact ? 64 : 56, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.50, compact ? 124 : 96, 60);
      const hCls = typoTreat?.heroClass || '';
      const sprockets = Array.from({ length: compact ? 10 : 7 }, () =>
        `<span style="width:16px; height:24px; border-radius:3px; background:#2D2B28; border:1px solid #4A4641;"></span>`
      ).join('');

      return `<div style="position:absolute; inset:0; background:${filmBlack}; z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} flex-direction:row; gap:14px; align-items:stretch;">
        <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; gap:16px;">
          <div class="mono" style="font-size:${compact ? 17 : 14}px; font-weight:900; color:${amber}; letter-spacing:0.06em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">PORTRA 400 // ${escapeHtml(copy.brand)}</div>
          <div class="cl-hero ${hCls}" style="font-size:${size}px; line-height:0.94; color:#FAF7F0;">${heroHtml}</div>
          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; padding:22px 20px; border-radius:6px; border:3px solid #2A2826; margin-top:auto;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <div style="width:42px; display:flex; flex-direction:column; justify-content:space-between; align-items:center; border-left:1.5px solid #2E2C29; padding-left:10px;">
          ${sprockets}
        </div>
      </div>`;
    },
  },

  /* 33. receipt-slip — G9: Full-Bleed Tilted Tall Paper Slip Where TOTAL IS Giant Number */
  {
    id: 'receipt-slip',
    name: '长条出血热敏小票 · G9',
    family: 'print-objects',
    grammar: 'G9',
    topology: 'top-title',
    traits: { minimalism: 0.35, warmth: 0.25, saturation: -0.25, darkness: -0.45, retro: 0.55, tech: 0.25, organic: 0.05, symmetry: 0.45, drama: 0.7, eastern: -0.1, tactile: 0.95, geometric: 0.6 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const paper = '#FAF8F3';
      const ink = '#191918';
      const slipW = spec.isWide ? Math.round(innerW * 0.54) : Math.round(innerW * 0.78);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, slipW - 44, compact ? 58 : 50, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, slipW - 44, compact ? 118 : 92, 60);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid, 'padding-top:0; padding-bottom:0;')} align-items:center; justify-content:center;">
        <div class="cl-card" style="width:${slipW}px; height:106%; background:${paper}; color:${ink}; padding:${spec.id === '9:16' ? '156px 24px 176px' : '42px 24px'}; box-shadow:0 22px 48px rgba(0,0,0,0.28); transform:rotate(-2.2deg); display:flex; flex-direction:column; justify-content:space-between; border-left:2px solid rgba(0,0,0,0.08); border-right:2px solid rgba(0,0,0,0.08);">
          <div class="mono" style="text-align:center; border-bottom:2.5px dashed ${ink}; padding-bottom:12px; font-size:${compact ? 20 : 16}px; font-weight:900;">*** ${escapeHtml(copy.brand)} ***</div>

          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${ink}; margin:auto 0;">${heroHtml}</div>

          <div style="border-top:3px dashed ${ink}; padding-top:16px; text-align:center;">
            <div class="mono" style="font-size:18px; font-weight:900; letter-spacing:0.12em;">TOTAL</div>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; margin-top:6px; color:${ensureReadable(pal.accent1, paper, { minLc: 48, minWcag: 3.4 })};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 34. magazine-editorial — v2.2 Refactored: 220px Giant Chinese Corner Quotes 「 」 Full-Screen Architecture + Staggered Headline + BR Breaking Metric */
  {
    id: 'magazine-editorial',
    name: '巨型引号「 」阶梯杂志封',
    family: 'print-objects',
    grammar: 'G3',
    topology: 'collage-slant',
    traits: { minimalism: 0.4, warmth: 0.4, saturation: 0.25, darkness: -0.45, retro: 0.8, tech: -0.5, organic: 0.15, symmetry: -0.35, drama: 0.85, eastern: 0.35, tactile: 0.65, geometric: 0.6 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { lines, size } = fitBalancedLines(copy.title, innerW * 0.72, compact ? 64 : 58, 42, 7);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 124 : 102, 62);
      const qCol = ensureReadable(pal.accent1, pal.bg, { minLc: 46, minWcag: 3.2 });
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; left:${grid.pad.left - 24}px; top:${grid.pad.top - 34}px; font-size:${compact ? 220 : 185}px; font-weight:900; line-height:0.85; color:${qCol}; opacity:0.56; pointer-events:none; z-index:2; font-family:'Source Han Serif CN', 'Noto Serif SC', serif;">「</div>
      <div style="position:absolute; right:${grid.pad.right - 24}px; bottom:${grid.pad.bottom - 24}px; font-size:${compact ? 220 : 185}px; font-weight:900; line-height:0.85; color:${qCol}; opacity:0.56; pointer-events:none; z-index:2; font-family:'Source Han Serif CN', 'Noto Serif SC', serif;">」</div>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid ${pal.ink}; padding-bottom:8px;">
          <span class="mono" style="font-size:${compact ? 19 : 15}px; font-weight:900; color:${pal.ink}; letter-spacing:0.08em;">${escapeHtml(copy.brand)}</span>
          <span class="mono" style="font-size:14px; font-weight:800; color:${pal.mutedInk};">ISSUE 02 · ${escapeHtml(copy.tag)}</span>
        </div>

        <!-- Staggered Stepped Headline Anchored Upper-Left -->
        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; line-height:1.06; display:flex; flex-direction:column; align-items:flex-start; gap:8px; padding-left:18px; margin:auto 0; max-width:82%;">
          ${copy._ctx?.abstractHero
            ? renderAbstractHeroBarsHtml(copy._ctx)
            : lines.map((l, idx) => `<span style="display:block; margin-left:${idx * (compact ? 32 : 42)}px;">${escapeHtml(panguSpacing(l))}</span>`).join('')}
        </div>

        <!-- Bottom-Right Frame-Breaking Metric Box -->
        <div style="display:flex; justify-content:flex-end; align-items:flex-end; padding-right:${footRightPad(grid, 0)}px;">
          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:4px solid ${pal.ink}; box-shadow:8px 8px 0 ${pal.ink}; padding:14px 26px; transform:rotate(-2deg);">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 35. polaroid-pin — G5: Oversized Central Polaroid Totem + Corner Micro Typography */
  {
    id: 'polaroid-pin',
    name: '拍立得中心图腾 · G5',
    family: 'print-objects',
    grammar: 'G5',
    topology: 'top-num',
    traits: { minimalism: 0.3, warmth: 0.55, saturation: 0.35, darkness: -0.5, retro: 0.7, tech: -0.55, organic: 0.7, symmetry: -0.25, drama: 0.4, eastern: 0.2, tactile: 0.9, geometric: 0.3 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 44, compact ? 58 : 50, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.54, compact ? 132 : 96, 64);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; font-size:${compact ? 20 : 15}px; font-weight:900; color:${pal.ink};">
          <span>${escapeHtml(copy.brand)}</span>
          <span class="mono">${escapeHtml(copy.tag)}</span>
        </div>

        <div class="cl-card" style="position:relative; align-self:center; width:${spec.isWide ? '72%' : '88%'}; background:#FFFFFF; color:#181818; padding:18px 18px 26px; border:2px solid rgba(20,20,20,0.14); box-shadow:0 22px 48px ${pal.shadowKey}; transform:rotate(-1.8deg);">
          <div style="position:absolute; top:-14px; left:50%; transform:translateX(-50%) rotate(2.4deg); width:116px; height:28px; background:${hexWithAlpha(pal.accent2, 0.82)}; border-left:2px dashed rgba(0,0,0,0.18); border-right:2px dashed rgba(0,0,0,0.18);"></div>
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; padding:${spec.isWide ? '26px 24px' : '44px 20px'}; text-align:center;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div class="cl-hero ${hCls}" style="margin-top:16px; font-size:${size}px; color:#181818; text-align:center;">${heroHtml}</div>
        </div>

        <div style="height:6px;"></div>
      </div>`;
    },
  },

  /* 36. tarot-arcana — v2.2 Refactored: Top Roman Index + Center Giant Golden Diamond Starburst 46% + Card-Bottom Headline */
  {
    id: 'tarot-arcana',
    name: '塔罗菱形星芒秘境卡',
    family: 'print-objects',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.15, warmth: 0.35, saturation: 0.25, darkness: 0.78, retro: 0.92, tech: -0.75, organic: 0.45, symmetry: 1.0, drama: 0.85, eastern: 0.1, tactile: 0.78, geometric: 0.8 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const cardBg = pal.isDark ? pal.surface : '#171426';
      const gold = ensureReadable(pal.accent1, cardBg, { minLc: 58, minWcag: 4.5 });
      const cream = '#FAF4E6';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 68, compact ? 58 : 52, 38, copy.keyword);
      const diaSize = Math.round(Math.min(innerW * 0.58, innerH * 0.42));
      const numSize = fitFontPx(copy.bigNum, diaSize * 0.76, compact ? 92 : 82, 50);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; background:${cardBg}; color:${cream}; border:3px solid ${gold}; border-radius:16px; padding:10px; display:flex;">
          <div style="flex:1; border:1.5px solid ${hexWithAlpha(gold, 0.78)}; border-radius:10px; padding:${compact ? '20px 18px' : '16px 26px'}; display:flex; flex-direction:column; justify-content:space-between; align-items:center; text-align:center;">
            <div style="display:flex; align-items:center; gap:10px; color:${gold};">
              ${ICONS.spark(20, gold, cardBg)}
              <span class="mono" style="font-size:${compact ? 19 : 15}px; font-weight:900; letter-spacing:0.22em;">XXI · ${escapeHtml(copy.brand)}</span>
              ${ICONS.spark(20, gold, cardBg)}
            </div>

            <!-- Centered Giant Diamond Starlight Portal Framing 46% -->
            <div style="position:relative; width:${diaSize}px; height:${diaSize}px; display:flex; align-items:center; justify-content:center; margin:8px 0;">
              <div style="position:absolute; inset:14%; border:3px solid ${gold}; background:${hexWithAlpha(gold, 0.14)}; transform:rotate(45deg); box-shadow:0 0 0 6px ${cardBg}, 0 0 0 8px ${hexWithAlpha(gold, 0.55)};"></div>
              <div class="cl-big-num mono" style="position:relative; z-index:4; font-size:${numSize}px; font-weight:900; color:${gold};">${renderBigNumHtml(copy.bigNum)}</div>
            </div>

            <!-- Card-Bottom Centered Ceremonial Headline -->
            <div style="width:100%; border-top:1.5px solid ${hexWithAlpha(gold, 0.55)}; padding-top:14px;">
              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${cream};">${heroHtml}</div>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 37. periodic-tile — G5: Monumental Periodic Table Scientific Tile */
  {
    id: 'periodic-tile',
    name: '元素周期表科学巨卡',
    family: 'print-objects',
    grammar: 'G5',
    topology: 'top-num',
    traits: { minimalism: 0.65, warmth: -0.1, saturation: 0.4, darkness: -0.15, retro: 0.25, tech: 0.75, organic: -0.65, symmetry: 0.75, drama: 0.55, eastern: -0.35, tactile: 0.35, geometric: 0.95 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 60, compact ? 62 : 54, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.54, compact ? 132 : 108, 66);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; box-shadow:10px 10px 0 ${pal.accent1}; padding:${spec.isWide ? '22px 28px' : '28px 24px'}; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="mono" style="display:flex; justify-content:space-between; align-items:baseline;">
            <span style="font-size:32px; font-weight:900; color:${ensureReadable(pal.accent1, pal.surface, { minLc: 46, minWcag: 3.3 })};">46</span>
            <span style="font-size:${compact ? 20 : 15}px; font-weight:900; color:${pal.surfaceMutedInk};">${escapeHtml(copy.brand)}</span>
          </div>

          <div style="display:grid; grid-template-columns:${spec.isWide ? '0.78fr 1.22fr' : '1fr'}; gap:20px; align-items:center; margin:auto 0;">
            <div style="background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; padding:20px; text-align:center;">
              <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900;">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px;">${heroHtml}</div>
          </div>

          ${compact ? '' : `<div class="mono" style="border-top:2.5px solid ${pal.ink}; padding-top:10px; padding-right:${footRightPad(grid, 0)}px; display:flex; justify-content:space-between; font-size:14px; font-weight:900;">
            <span>${escapeHtml(copy.footerLeft)}</span>
            <span>${escapeHtml(copy.footerRight)}</span>
          </div>`}
        </div>
      </div>`;
    },
  },

  /* 38. candy-tilt — G2: Diagonal Hard-Split + 2 Bold Tilted Cards */
  {
    id: 'candy-tilt',
    name: '糖果马卡龙斜切漫画卡 · 方案A',
    family: 'pop-comic',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: -0.25, warmth: 0.4, saturation: 1.0, darkness: -0.65, retro: 0.15, tech: 0.25, organic: 0.1, symmetry: -0.55, drama: 0.95, eastern: -0.25, tactile: 0.6, geometric: 0.7 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const ink = '#141414';
      const sw = Math.max(3.0, Math.min(4.2, genome.strokeWidth || 3.4));
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, spec.isWide ? innerW * 0.56 : innerW - 50, compact ? 68 : 60, 44, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, spec.isWide ? innerW * 0.40 : innerW * 0.60, compact ? 142 : 112, 70);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${pal.bg}; z-index:0;"></div>
      <div style="position:absolute; inset:0; background:${pal.accent3}; clip-path:polygon(0 60%, 100% 38%, 100% 100%, 0 100%); z-index:1; opacity:0.86;"></div>
      <div style="${safeWrapStyle(grid)} gap:18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <span class="cl-pill" style="background:${pal.surface}; color:${pal.surfaceInk}; border:${sw}px solid ${ink}; border-radius:999px; box-shadow:4px 4px 0 ${ink}; padding:7px 18px; font-size:${compact ? 24 : 20}px; font-weight:900; white-space:nowrap;">${escapeHtml(copy.brand)}</span>
          <span class="cl-pill" style="background:${pal.accent2}; color:${pal.onAccent2}; border:${sw}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink}; padding:7px 14px; font-size:${compact ? 20 : 16}px; font-weight:900; transform:rotate(3deg); white-space:nowrap;">${ICONS.star(18, pal.accent1, ink)} ${escapeHtml(copy.tag)}</span>
        </div>

        <div style="flex:1; display:grid; grid-template-columns:${spec.isWide ? '1.22fr 0.78fr' : '1fr'}; gap:20px; align-items:center;">
          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:${sw + 0.4}px solid ${ink}; border-radius:20px; box-shadow:8px 8px 0 ${ink}; padding:${spec.isWide ? '26px 26px' : '28px 22px'}; transform:rotate(-2.2deg);">
            <div class="cl-hero ${hCls}" style="font-size:${size}px;">${heroHtml}</div>
          </div>

          <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:${sw + 0.2}px solid ${ink}; border-radius:20px; box-shadow:8px 8px 0 ${ink}; padding:22px 22px; transform:rotate(1.8deg); display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:10px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ink};">${renderBigNumHtml(copy.bigNum)}</div>
            ${compact ? '' : `<div style="font-size:20px; font-weight:900; color:${pal.surfaceMutedInk};">${escapeHtml(panguSpacing(copy.subline))}</div>`}
          </div>
        </div>

        ${compact ? '' : `<div style="background:${pal.accent3}; color:${pal.onAccent3}; border:${sw}px solid ${ink}; border-radius:14px; box-shadow:4px 4px 0 ${ink}; padding:9px ${footRightPad(grid, 16)}px 9px 16px; display:flex; justify-content:space-between; align-items:center; font-size:16px; font-weight:900;">
          <span>${escapeHtml(copy.footerLeft)}</span>
          <span class="mono">${escapeHtml(copy.footerRight)}</span>
        </div>`}
      </div>`;
    },
  },

  /* 39. manga-panel — v2.2 Refactored: Asymmetric Slanted 3-Panel Manga Storyboard (TL Slant Headline / TR Speedlines / Bottom-Right Frame-Breaking Metric) */
  {
    id: 'manga-panel',
    name: '日漫不等分斜切三格分镜',
    family: 'pop-comic',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: -0.4, warmth: 0.1, saturation: 0.4, darkness: -0.45, retro: 0.45, tech: -0.1, organic: 0.35, symmetry: -0.8, drama: 1.0, eastern: 0.72, tactile: 0.5, geometric: 0.65 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const ink = '#141414';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.62 - 22, compact ? 54 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.46, compact ? 124 : 98, 62);
      const hCls = typoTreat?.heroClass || '';
      const speedLines = `repeating-linear-gradient(-28deg, ${ink} 0px, ${ink} 3px, transparent 3px, transparent 13px)`;

      return `<div style="${safeWrapStyle(grid)} gap:12px;">
        <!-- Top Row: Left 68% Slanted Title Panel + Right 32% Narrow Action Panel -->
        <div style="flex:1.15; display:grid; grid-template-columns:68% 32%; gap:10px;">
          <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${ink}; box-shadow:6px 6px 0 ${ink}; padding:18px 18px 24px; clip-path:polygon(0 0, 100% 0, 93% 100%, 0 92%); display:flex; flex-direction:column; justify-content:space-between;">
            <span style="align-self:flex-start; background:${ink}; color:#FFFFFF; padding:4px 12px; font-size:${compact ? 17 : 14}px; font-weight:900;">${escapeHtml(copy.brand)}</span>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>
          </div>

          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:4px solid ${ink}; box-shadow:5px 5px 0 ${ink}; clip-path:polygon(12% 0, 100% 0, 100% 100%, 0 94%); position:relative; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:12px;">
            <div style="position:absolute; inset:0; background:${speedLines}; opacity:0.16;"></div>
            <span style="position:relative; z-index:2; background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${ink}; padding:6px 10px; font-size:${compact ? 19 : 16}px; font-weight:900; transform:rotate(-8deg); text-align:center;">${escapeHtml(copy.tag)}</span>
          </div>
        </div>

        <!-- Bottom Wide Panel with Frame-Breaking Right-Anchored Metric -->
        <div class="cl-card" style="flex:0.85; background:${pal.accent2}; color:${pal.onAccent2}; border:4px solid ${ink}; box-shadow:7px 7px 0 ${ink}; padding:16px ${footRightPad(grid, 20)}px 16px 20px; display:flex; justify-content:space-between; align-items:center; position:relative; overflow:visible;">
          <div style="background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${ink}; border-radius:999px; padding:8px 18px; font-size:${compact ? 22 : 18}px; font-weight:900; box-shadow:4px 4px 0 ${ink};">${escapeHtml(copy.ctaPrimary)}</div>
          <div style="background:${ink}; color:${pal.accent1}; border:4px solid ${pal.surface}; padding:10px 22px; transform:rotate(-4deg) translateY(-10px); box-shadow:6px 6px 0 ${ink};">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 40. hazard-tape — v2.2 Refactored: Top Double Hazard Tape + Top Giant 46% Industrial Screen + Flush Bottom Black Headline Strip */
  {
    id: 'hazard-tape',
    name: '工业斜纹顶置巨数警戒牌',
    family: 'pop-comic',
    grammar: 'G1',
    topology: 'top-num',
    traits: { minimalism: -0.1, warmth: 0.35, saturation: 0.85, darkness: 0.35, retro: 0.2, tech: 0.55, organic: -0.85, symmetry: 0.5, drama: 1.0, eastern: -0.5, tactile: 0.55, geometric: 0.92 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const warnYellow = pal.accent1;
      const warnInk = ensureReadable('#141414', warnYellow, { minLc: 60, minWcag: 5 });
      const stripe = `repeating-linear-gradient(-45deg, ${warnYellow} 0px, ${warnYellow} 16px, #141414 16px, #141414 32px)`;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 44, compact ? 62 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.72, compact ? 168 : 132, 82);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} gap:12px;">
        <!-- Top Double Diagonal Hazard Barricade Strips -->
        <div style="display:flex; flex-direction:column; gap:6px;">
          <div style="height:22px; background:${stripe}; border:3px solid #141414;"></div>
          <div style="height:14px; background:${stripe}; border:2.5px solid #141414; transform:scaleX(-1);"></div>
        </div>

        <!-- Upper 55% Oversized High-Alert Metric Chamber -->
        <div class="cl-card" style="flex:1.15; background:${warnYellow}; color:${warnInk}; border:4px solid #141414; box-shadow:8px 8px 0 #141414; display:flex; flex-direction:column; justify-content:space-between; padding:16px 22px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-weight:900;">
            <span style="display:inline-flex; align-items:center; gap:8px; font-size:${compact ? 20 : 16}px;">${ICONS.warn(22, warnYellow, '#141414')} ${escapeHtml(copy.brand)}</span>
            <span class="mono" style="background:#141414; color:${warnYellow}; padding:4px 10px; font-size:14px;">CAUTION</span>
          </div>
          <div style="text-align:center; margin:auto 0;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${warnInk};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Bottom Flush Solid Black Headline Placard Bar -->
        <div class="cl-card" style="background:#141414; color:#FFFFFF; border:4px solid #141414; box-shadow:8px 8px 0 ${pal.accent2}; padding:${compact ? '22px 20px' : '18px ' + footRightPad(grid, 24) + 'px 18px 24px'};">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:#FFFFFF;">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 41. data-spark — v2.2 Refactored: Top 56% Big Sparkline Screen + Bottom 44% Left Headline / Right Metric Dual Columns */
  {
    id: 'data-spark',
    name: '新粗野走势大屏双栏实证',
    family: 'data-science',
    grammar: 'G3',
    topology: 'side-split',
    traits: { minimalism: 0.35, warmth: 0.05, saturation: 0.55, darkness: -0.35, retro: -0.25, tech: 0.78, organic: -0.25, symmetry: 0.4, drama: 0.68, eastern: -0.35, tactile: 0.35, geometric: 0.88 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.56 - 24, compact ? 54 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.36, compact ? 98 : 96, 54);
      const rng = createMulberry32(genome.seed + 55);
      const pts = [
        [14, 152], [68, 138 - rng() * 18], [126, 118 - rng() * 20],
        [184, 88 - rng() * 22], [244, 52 - rng() * 18], [304, 20],
      ];
      const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1].toFixed(1)}`).join(' ');
      const areaD = `${lineD} L 304 166 L 14 166 Z`;
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} gap:14px;">
        <!-- Top 54% Full-Width Real-Data Sparkline Monitor -->
        <div class="cl-card" style="flex:1.15; background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:16px; box-shadow:7px 7px 0 ${pal.ink}; padding:16px 18px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="mono" style="font-size:${compact ? 19 : 16}px; font-weight:900;">${escapeHtml(copy.brand)}</span>
            <span class="mono" style="background:${pal.accent3}; color:${pal.onAccent3}; border:2px solid ${pal.ink}; border-radius:999px; padding:3px 12px; font-size:14px; font-weight:900;">LIVE · ${escapeHtml(copy.tag)}</span>
          </div>
          <svg viewBox="0 0 320 174" preserveAspectRatio="none" style="width:100%; flex:1; margin-top:8px; display:block;">
            <line x1="10" y1="42" x2="310" y2="42" stroke="${hexWithAlpha(pal.ink, 0.14)}" stroke-dasharray="5 5"/>
            <line x1="10" y1="88" x2="310" y2="88" stroke="${hexWithAlpha(pal.ink, 0.14)}" stroke-dasharray="5 5"/>
            <line x1="10" y1="134" x2="310" y2="134" stroke="${hexWithAlpha(pal.ink, 0.14)}" stroke-dasharray="5 5"/>
            <path d="${areaD}" fill="${pal.accent1}" fill-opacity="0.34"/>
            <path d="${lineD}" stroke="${pal.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            ${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1].toFixed(1)}" r="6.5" fill="${pal.accent2}" stroke="${pal.ink}" stroke-width="2.8"/>`).join('')}
          </svg>
        </div>

        <!-- Bottom 46% Left Headline / Right Metric Dual Columns -->
        <div style="flex:0.85; display:grid; grid-template-columns:1.3fr 0.7fr; gap:12px;">
          <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:16px; box-shadow:6px 6px 0 ${pal.ink}; padding:18px; display:flex; align-items:center;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>
          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; border-radius:16px; box-shadow:6px 6px 0 ${pal.ink}; padding:14px ${footRightPad(grid, 12)}px 14px 12px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;">
            <span class="mono" style="font-size:13px; font-weight:900; opacity:0.8;">PEAK</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.88;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 42. iso-blocks — v2.2 Refactored: Top 55% Floating 2.5D Isometric Cubes Lifting 46% + Bottom Full-Width Headline */
  {
    id: 'iso-blocks',
    name: '2.5D 等距积木悬浮巨数',
    family: 'data-science',
    grammar: 'G6',
    topology: 'top-num',
    traits: { minimalism: 0.3, warmth: 0.1, saturation: 0.68, darkness: -0.25, retro: 0.1, tech: 0.65, organic: -0.55, symmetry: 0.65, drama: 0.6, eastern: -0.15, tactile: 0.82, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 44, compact ? 62 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.56, compact ? 142 : 112, 68);
      const hCls = typoTreat?.heroClass || '';

      const cube = (cx, cy, s, cTop, cLeft, cRight) => `
        <polygon points="${cx},${cy - s} ${cx + s * 0.866},${cy - s * 0.5} ${cx},${cy} ${cx - s * 0.866},${cy - s * 0.5}" fill="${cTop}" stroke="${pal.ink}" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="${cx - s * 0.866},${cy - s * 0.5} ${cx},${cy} ${cx},${cy + s} ${cx - s * 0.866},${cy + s * 0.5}" fill="${cLeft}" stroke="${pal.ink}" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="${cx + s * 0.866},${cy - s * 0.5} ${cx},${cy} ${cx},${cy + s} ${cx + s * 0.866},${cy + s * 0.5}" fill="${cRight}" stroke="${pal.ink}" stroke-width="2.6" stroke-linejoin="round"/>
      `;

      return `<div style="${safeWrapStyle(grid)} justify-content:space-between; gap:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="cl-pill" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${pal.ink}; box-shadow:4px 4px 0 ${pal.ink}; border-radius:10px; padding:6px 15px; font-size:${compact ? 20 : 17}px; font-weight:900;">${escapeHtml(copy.brand)}</span>
          <span class="mono" style="font-size:14px; font-weight:900; color:${pal.mutedInk};">ISO // 30°</span>
        </div>

        <!-- Upper 55% Isometric Cube Pedestal Floating 46% -->
        <div style="flex:1.15; position:relative; display:flex; align-items:center; justify-content:center;">
          <svg viewBox="0 0 460 300" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
            ${cube(112, 198, 56, pal.accent3, pal.accent2, pal.accent1)}
            ${cube(348, 198, 56, pal.accent2, pal.accent3, pal.accent1)}
            ${cube(230, 152, 74, pal.accent1, pal.accent2, pal.accent3)}
          </svg>
          <div class="cl-card" style="position:relative; z-index:4; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; border-radius:18px; box-shadow:8px 8px 0 ${pal.ink}; padding:14px 32px; transform:translateY(-24px);">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Bottom Full-Width Grounded Headline Bar -->
        <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; border-radius:18px; box-shadow:8px 8px 0 ${pal.ink}; padding:${compact ? '20px 22px' : '18px ' + footRightPad(grid, 24) + 'px 18px 24px'}; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 43. hk-neon-sign — v2.2 Refactored: Left Vertical-RL Cantilevered Hong Kong Neon Signboard + Lower-Right Horizontal Mini Neon 46% */
  {
    id: 'hk-neon-sign',
    name: '港风竖牌霓虹悬挑招牌',
    family: 'data-science',
    grammar: 'G8',
    topology: 'vertical-spine',
    traits: { minimalism: -0.1, warmth: 0.15, saturation: 0.95, darkness: 1.0, retro: 0.8, tech: 0.45, organic: -0.2, symmetry: 0.2, drama: 1.0, eastern: 0.82, tactile: 0.5, geometric: 0.65 },
    render({ grid, pal, copy }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const night = '#0B0818';
      const n1 = ensureReadable(pal.accent1, night, { minLc: 62, minWcag: 5 });
      const n2 = ensureReadable(pal.accent2, night, { minLc: 58, minWcag: 4.5 });
      const vSize = Math.round(Math.max(42, Math.min(62, (innerH * 0.72) / Math.max(6, copy.title.length * 0.66))));
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 116 : 98, 60);

      return `<div style="position:absolute; inset:0; background:radial-gradient(circle at 35% 40%, #201540 0%, ${night} 76%); z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} flex-direction:row; justify-content:space-between; align-items:stretch; gap:18px;">
        <!-- Left Cantilevered Vertical Neon Street Sign (vertical-rl Chinese Headline!) -->
        <div style="display:flex; align-items:stretch; position:relative;">
          <div style="width:16px; display:flex; flex-direction:column; justify-content:space-around; padding:48px 0;">
            <span style="height:6px; background:#3A3454; border-radius:2px;"></span>
            <span style="height:6px; background:#3A3454; border-radius:2px;"></span>
          </div>
          <div class="cl-card" style="border:4px solid ${n1}; border-radius:16px; box-shadow:0 0 20px ${hexWithAlpha(n1, 0.7)}, inset 0 0 16px ${hexWithAlpha(n1, 0.42)}; padding:14px 16px; background:${hexWithAlpha('#120C28', 0.84)}; display:flex; align-items:center; justify-content:center;">
            <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; color:#FFFFFF; text-shadow:0 0 14px ${hexWithAlpha(n1, 0.9)}; max-height:${Math.round(innerH * 0.88)}px;">${renderVerticalSpineHtml(copy.title)}</div>
          </div>
        </div>

        <!-- Right Open Night Sky + Lower-Right Protruding Horizontal Mini Neon Sign Holding 46% -->
        <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-end; padding-right:${footRightPad(grid, 0)}px;">
          <div class="mono" style="border:2.5px solid ${n2}; border-radius:10px; padding:8px 14px; font-size:${compact ? 18 : 15}px; font-weight:900; color:${n2}; text-shadow:0 0 10px ${hexWithAlpha(n2, 0.78)}; box-shadow:0 0 12px ${hexWithAlpha(n2, 0.45)};">★ ${escapeHtml(copy.brand)}</div>

          <div class="cl-card" style="border:4px solid ${n2}; border-radius:16px; box-shadow:0 0 22px ${hexWithAlpha(n2, 0.68)}, inset 0 0 16px ${hexWithAlpha(n2, 0.4)}; padding:18px 22px; background:${hexWithAlpha('#140D2B', 0.88)}; text-align:center;">
            <div class="mono" style="font-size:13px; font-weight:900; color:#FFFFFF; letter-spacing:0.16em; opacity:0.8; margin-bottom:4px;">24H OPEN</div>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${n1}; text-shadow:0 0 16px ${hexWithAlpha(n1, 0.9)}; line-height:0.88;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 44. star-atlas — v2.2 Refactored: Upper-Center 58% Brass Astrolabe Disc Framing 46% + Bottom Curved Arc Placard Headline */
  {
    id: 'star-atlas',
    name: '复古浑天仪星盘拱带图',
    family: 'data-science',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.45, warmth: 0.18, saturation: 0.15, darkness: 0.85, retro: 0.85, tech: 0.45, organic: 0.2, symmetry: 1.0, drama: 0.6, eastern: 0.15, tactile: 0.58, geometric: 0.92 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const sky = pal.isDark ? pal.bg : '#0F1626';
      const starGold = ensureReadable(pal.accent1, sky, { minLc: 60, minWcag: 4.5 });
      const textCol = '#F5F0E1';
      const astroD = Math.round(Math.min(innerW * 0.82, innerH * 0.56));
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 40, compact ? 58 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, astroD * 0.62, compact ? 114 : 96, 56);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:radial-gradient(circle at 50% 38%, #1C2742 0%, ${sky} 72%); z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} color:${textCol}; align-items:center; justify-content:space-between; gap:14px;">
        <div class="mono" style="width:100%; display:flex; justify-content:space-between; font-size:${compact ? 17 : 14}px; font-weight:800; letter-spacing:0.14em; color:${starGold};">
          <span>${escapeHtml(copy.brand)}</span>
          <span>RA 14h · DEC +22°</span>
        </div>

        <!-- Upper-Center 58% Celestial Brass Astrolabe Dial -->
        <div style="position:relative; width:${astroD}px; height:${astroD}px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <svg viewBox="0 0 320 320" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none;">
            <circle cx="160" cy="160" r="150" stroke="${starGold}" stroke-width="2.5" fill="${hexWithAlpha(sky, 0.55)}"/>
            <circle cx="160" cy="160" r="126" stroke="${starGold}" stroke-width="1.4" stroke-dasharray="5 6" fill="none"/>
            <ellipse cx="160" cy="160" rx="146" ry="62" transform="rotate(-24 160 160)" stroke="${starGold}" stroke-width="1.5" stroke-opacity="0.7" fill="none"/>
            <ellipse cx="160" cy="160" rx="146" ry="62" transform="rotate(24 160 160)" stroke="${starGold}" stroke-width="1.2" stroke-opacity="0.45" fill="none"/>
            <line x1="160" y1="8" x2="160" y2="312" stroke="${starGold}" stroke-width="1" stroke-opacity="0.45"/>
            <line x1="8" y1="160" x2="312" y2="160" stroke="${starGold}" stroke-width="1" stroke-opacity="0.45"/>
          </svg>
          <div class="cl-big-num mono" style="position:relative; z-index:4; font-size:${numSize}px; font-weight:900; color:${starGold}; text-shadow:0 4px 18px rgba(0,0,0,0.65);">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom Curved Arc Celestial Placard Holding Headline -->
        <div class="cl-card" style="width:100%; background:${hexWithAlpha('#090E1A', 0.86)}; border:2px solid ${starGold}; border-radius:42px 42px 12px 12px; padding:16px ${footRightPad(grid, 18)}px 16px 18px; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${textCol};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 45. glyph-window — G7 Monumental Art-Clipped Glyph Window */
  {
    id: 'glyph-window',
    name: '字形艺术镂空视窗 · G7',
    family: 'data-science',
    grammar: 'G7',
    topology: 'top-title',
    traits: { minimalism: 0.45, warmth: 0.1, saturation: 0.7, darkness: 0.1, retro: -0.25, tech: 0.65, organic: 0.25, symmetry: 0.55, drama: 0.95, eastern: 0.0, tactile: 0.45, geometric: 0.8 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 64 : 58, 42, copy.keyword);
      const fz = Math.round(Math.min(w * 0.52, h * 0.38));
      const hCls = typoTreat?.heroClass || '';
      const uid = `gw_${genome.seed}`;

      const stripes = [];
      const cols = [pal.accent1, pal.accent2, pal.accent3, pal.ink];
      for (let i = -4; i < 16; i++) {
        stripes.push(`<rect x="${i * 42}" y="0" width="24" height="${h}" fill="${cols[((i % 4) + 4) % 4]}" transform="rotate(-18 ${w / 2} ${h / 2})"/>`);
      }

      return `<div style="${safeWrapStyle(grid)} align-items:center; text-align:center;">
        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; margin-top:4px;">${heroHtml}</div>

        <div class="cl-big-num" style="flex:1; width:100%; display:flex; align-items:center; justify-content:center; font-size:${Math.round(fz * 0.62)}px; color:${pal.ink};">
          ${copy._ctx && copy._ctx.focalMode !== 'metric'
            ? renderBigNumHtml(copy.bigNum)
            : `<svg viewBox="0 0 ${w} ${Math.round(h * 0.52)}" style="width:100%; height:100%; overflow:visible;">
                <defs>
                  <clipPath id="${uid}">
                    <text x="${w * 0.5}" y="${Math.round(h * 0.36)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-8">${escapeHtml(copy.bigNum)}</text>
                  </clipPath>
                </defs>
                <g clip-path="url(#${uid})">
                  <rect width="${w}" height="${h}" fill="${pal.accent1}"/>
                  ${stripes.join('')}
                </g>
                <text x="${w * 0.5}" y="${Math.round(h * 0.36)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-8" fill="none" stroke="${pal.ink}" stroke-width="4">${escapeHtml(copy.bigNum)}</text>
              </svg>`}
        </div>

        <div class="mono" style="font-size:${compact ? 22 : 16}px; font-weight:900; color:${pal.ink};">${escapeHtml(copy.brand)}</div>
      </div>`;
    },
  },

  /* 46. before-after-split — G10 Dramatic Tear Comparison */
  {
    id: 'before-after-split',
    name: '前后反差撕裂分屏 · G10',
    family: 'pop-comic',
    grammar: 'G10',
    topology: 'top-title',
    traits: { minimalism: 0.1, warmth: 0.2, saturation: 0.8, darkness: -0.1, retro: 0.1, tech: 0.5, organic: -0.3, symmetry: 0.6, drama: 1.0, eastern: -0.2, tactile: 0.55, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 64 : 56, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 118 : 96, 62);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} gap:14px;">
        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; text-align:center;">${heroHtml}</div>

        <div style="flex:1; display:grid; grid-template-columns:1fr 1fr; gap:0; border:4px solid ${pal.ink}; border-radius:18px; overflow:hidden; box-shadow:8px 8px 0 ${pal.ink}; position:relative;">
          <div style="background:${pal.accent2}; color:${pal.onAccent2}; padding:24px 12px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; border-right:4px dashed ${pal.ink};">
            <span class="mono" style="font-size:20px; font-weight:900;">${copy._ctx && copy._ctx.focalMode !== 'metric' ? 'PART I' : 'BEFORE'}</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; margin-top:12px;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div style="background:${pal.accent3}; color:${pal.onAccent3}; padding:24px 12px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
            <span class="mono" style="font-size:20px; font-weight:900;">${copy._ctx && copy._ctx.focalMode !== 'metric' ? 'PART II' : 'AFTER'}</span>
            <div class="mono" style="font-size:${numSize}px; font-weight:900; line-height:0.82; margin-top:12px;">${copy._ctx && copy._ctx.focalMode !== 'metric' ? '✦' : '0%'}</div>
          </div>
          <div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:54px; height:54px; border-radius:50%; background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; display:flex; align-items:center; justify-content:center;">${ICONS.arrowRight(26, pal.onAccent1)}</div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 4)}px; font-size:${compact ? 22 : 16}px; font-weight:900; color:${pal.ink};">
          <span>${escapeHtml(copy.brand)}</span>
          <span class="mono">${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 47. stencil-zine — G7 Independent Zine Halftone Wave Stencil Window */
  {
    id: 'stencil-zine',
    name: '独立刊物网点镂空字窗 · G7',
    family: 'pop-comic',
    grammar: 'G7',
    topology: 'top-title',
    traits: { minimalism: 0.25, warmth: 0.25, saturation: 0.72, darkness: -0.25, retro: 0.45, tech: 0.15, organic: 0.35, symmetry: 0.4, drama: 0.92, eastern: 0.0, tactile: 0.78, geometric: 0.7 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 64 : 56, 42, copy.keyword);
      const fz = Math.round(Math.min(w * 0.54, h * 0.40));
      const hCls = typoTreat?.heroClass || '';
      const uid = `sz_${genome.seed}`;
      const viewH = Math.round(h * 0.50);

      const dots = [];
      for (let y = 12; y < viewH; y += 22) {
        for (let x = 12; x < w; x += 22) {
          const r = 4.2 + 3.4 * Math.sin((x + y) * 0.045);
          dots.push(`<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${(x + y) % 44 === 0 ? pal.accent2 : pal.ink}" fill-opacity="0.88"/>`);
        }
      }

      return `<div style="${safeWrapStyle(grid)} gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:3.5px solid ${pal.ink}; padding-bottom:10px;">
          <span class="mono" style="font-size:${compact ? 22 : 16}px; font-weight:900; color:${pal.ink};">${escapeHtml(copy.brand)}</span>
          <span class="mono" style="background:${pal.ink}; color:${pal.bg}; padding:4px 12px; font-size:${compact ? 18 : 13}px; font-weight:900;">${escapeHtml(copy.tag)}</span>
        </div>

        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; margin-top:4px;">${heroHtml}</div>

        <div class="cl-big-num" style="flex:1; width:100%; display:flex; align-items:center; justify-content:center; border:3.5px solid ${pal.ink}; border-radius:14px; background:${pal.surface}; box-shadow:7px 7px 0 ${pal.ink}; padding:8px; overflow:hidden; font-size:${Math.round(fz * 0.56)}px; color:${pal.surfaceInk};">
          ${copy._ctx && copy._ctx.focalMode !== 'metric'
            ? renderBigNumHtml(copy.bigNum)
            : `<svg viewBox="0 0 ${w} ${viewH}" style="width:100%; height:100%; overflow:visible;">
                <defs>
                  <clipPath id="${uid}">
                    <text x="${w * 0.5}" y="${Math.round(viewH * 0.74)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-10">${escapeHtml(copy.bigNum)}</text>
                  </clipPath>
                </defs>
                <g clip-path="url(#${uid})">
                  <rect width="${w}" height="${viewH}" fill="${pal.accent1}"/>
                  ${dots.join('')}
                </g>
                <text x="${w * 0.5}" y="${Math.round(viewH * 0.74)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-10" fill="none" stroke="${pal.ink}" stroke-width="5">${escapeHtml(copy.bigNum)}</text>
              </svg>`}
        </div>
      </div>`;
    },
  },

  /* 48. prism-num-cut — G7 Dark Studio Prism Cutout Glyph Window */
  {
    id: 'prism-num-cut',
    name: '暗夜棱镜数字视窗 · G7',
    family: 'data-science',
    grammar: 'G7',
    topology: 'top-num',
    traits: { minimalism: 0.65, warmth: -0.2, saturation: 0.75, darkness: 0.9, retro: -0.5, tech: 0.9, organic: -0.2, symmetry: 0.65, drama: 0.96, eastern: -0.1, tactile: 0.25, geometric: 0.95 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const studioDark = '#0F1118';
      const studioInk = '#F6F7FB';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 64 : 56, 42, copy.keyword);
      const fz = Math.round(Math.min(w * 0.55, h * 0.42));
      const hCls = typoTreat?.heroClass || '';
      const uid = `pn_${genome.seed}`;
      const viewH = Math.round(h * 0.52);

      return `<div style="position:absolute; inset:0; background:${studioDark}; z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} align-items:center; text-align:center;">
        <div class="mono" style="font-size:${compact ? 20 : 14}px; font-weight:800; letter-spacing:0.14em; color:${ensureReadable(pal.accent1, studioDark, { minLc: 60, minWcag: 4.5 })};">${escapeHtml(copy.brand)}</div>

        <div class="cl-big-num" style="flex:1; width:100%; display:flex; align-items:center; justify-content:center; font-size:${Math.round(fz * 0.62)}px; color:${ensureReadable(pal.accent1, studioDark, { minLc: 60, minWcag: 4.5 })};">
          ${copy._ctx && copy._ctx.focalMode !== 'metric'
            ? renderBigNumHtml(copy.bigNum)
            : `<svg viewBox="0 0 ${w} ${viewH}" style="width:100%; height:100%; overflow:visible;">
                <defs>
                  <clipPath id="${uid}">
                    <text x="${w * 0.5}" y="${Math.round(viewH * 0.74)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-10">${escapeHtml(copy.bigNum)}</text>
                  </clipPath>
                  <linearGradient id="${uid}_g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${pal.accent1}"/>
                    <stop offset="50%" stop-color="${pal.accent2}"/>
                    <stop offset="100%" stop-color="${pal.accent3}"/>
                  </linearGradient>
                </defs>
                <g clip-path="url(#${uid})">
                  <rect width="${w}" height="${viewH}" fill="url(#${uid}_g)"/>
                  <polygon points="0,${viewH} ${w * 0.45},0 ${w * 0.72},${viewH}" fill="#FFFFFF" fill-opacity="0.34"/>
                  <polygon points="${w * 0.2},0 ${w * 0.55},${viewH} ${w},0" fill="${studioDark}" fill-opacity="0.22"/>
                  <line x1="0" y1="${viewH * 0.35}" x2="${w}" y2="${viewH * 0.65}" stroke="#FFFFFF" stroke-width="10" stroke-opacity="0.45"/>
                </g>
                <text x="${w * 0.5}" y="${Math.round(viewH * 0.74)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-10" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="2.6">${escapeHtml(copy.bigNum)}</text>
              </svg>`}
        </div>

        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${studioInk}; margin-bottom:4px;">${heroHtml}</div>
      </div>`;
    },
  },

  /* 49. ticker-wall — G8 Kinetic Repeating Ticker Wall + Single Illuminated Band */
  {
    id: 'ticker-wall',
    name: '跑马灯满版字墙 · G8',
    family: 'pop-comic',
    grammar: 'G8',
    topology: 'top-num',
    traits: { minimalism: -0.1, warmth: 0.15, saturation: 0.75, darkness: -0.15, retro: 0.25, tech: 0.55, organic: -0.65, symmetry: 0.2, drama: 0.94, eastern: -0.15, tactile: 0.25, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 64 : 56, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.46, compact ? 132 : 100, 64);
      const hCls = typoTreat?.heroClass || '';
      const tickerText = copy._ctx?.abstractHero
        ? '○  ///  △  ///  □  ///  ◇  ///  ✦  ///  '
        : `${copy.title}  ///  ${copy.bigNum}  ///  ${copy.brand}  ///  `;
      const rows = Array.from({ length: 14 }, (_, idx) =>
        `<div style="white-space:nowrap; font-size:28px; font-weight:900; line-height:1.42; color:${pal.ink}; opacity:0.13; transform:translateX(${idx % 2 === 0 ? -18 : -96}px);">${escapeHtml(tickerText.repeat(3))}</div>`
      ).join('');

      return `<div style="position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:0; padding:12px 0;">${rows}</div>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <span class="mono" style="background:${pal.ink}; color:${pal.bg}; padding:6px 14px; font-size:${compact ? 20 : 15}px; font-weight:900;">${escapeHtml(copy.brand)}</span>
          <div class="cl-card" style="background:${pal.accent2}; color:${pal.onAccent2}; border:3.5px solid ${pal.ink}; box-shadow:6px 6px 0 ${pal.ink}; padding:8px 18px; border-radius:10px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border-top:4px solid ${pal.ink}; border-bottom:4px solid ${pal.ink}; box-shadow:0 12px 0 ${pal.ink}; padding:22px 20px; margin:auto -12px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.onAccent1};">${heroHtml}</div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 4)}px;">
          <span style="background:${pal.surface}; color:${pal.surfaceInk}; border:2.5px solid ${pal.ink}; padding:5px 14px; font-size:${compact ? 20 : 15}px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 50. index-broadsheet — G8 Editorial Archive Index Sheet Wall */
  {
    id: 'index-broadsheet',
    name: '档案目录满版字墙 · G8',
    family: 'print-objects',
    grammar: 'G8',
    topology: 'top-num',
    traits: { minimalism: 0.35, warmth: 0.1, saturation: -0.15, darkness: -0.35, retro: 0.6, tech: 0.25, organic: -0.55, symmetry: 0.5, drama: 0.72, eastern: 0.05, tactile: 0.72, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 40, compact ? 64 : 56, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.45, compact ? 128 : 98, 62);
      const hCls = typoTreat?.heroClass || '';
      const indexRows = Array.from({ length: 16 }, (_, i) => {
        const n = String(i + 1).padStart(2, '0');
        return `<div class="mono" style="display:flex; justify-content:space-between; border-bottom:1px solid ${hexWithAlpha(pal.ink, 0.14)}; padding:6px 26px; font-size:15px; font-weight:700; color:${pal.ink}; opacity:0.16;">
          <span>IDX-${n} // ${escapeHtml(copy.brand)}</span>
          <span>${escapeHtml(copy.bigNum)} · ${escapeHtml(copy.tag)}</span>
        </div>`;
      }).join('');

      return `<div style="position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:0; padding-top:16px;">${indexRows}</div>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:3px solid ${pal.ink}; padding-bottom:10px; background:${hexWithAlpha(pal.bg, 0.88)};">
          <div>
            <div class="mono" style="font-size:${compact ? 18 : 14}px; font-weight:900; color:${pal.mutedInk}; letter-spacing:0.1em;">ARCHIVE INDEX</div>
            <div style="font-size:${compact ? 22 : 16}px; font-weight:900; color:${pal.ink};">${escapeHtml(copy.brand)}</div>
          </div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ensureReadable(pal.accent1, pal.bg, { minLc: 50, minWcag: 3.6 })};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <div class="cl-card" style="background:${pal.ink}; color:${pal.bg}; padding:24px 22px; margin:auto 0; border-left:8px solid ${pal.accent1}; box-shadow:0 16px 36px ${pal.shadowKey};">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.bg};">${heroHtml}</div>
        </div>

        <div class="mono" style="display:flex; justify-content:space-between; font-size:${compact ? 19 : 14}px; font-weight:900; color:${pal.ink}; background:${hexWithAlpha(pal.bg, 0.9)}; padding:6px 0; padding-right:${footRightPad(grid, 4)}px;">
          <span>${escapeHtml(copy.tag)}</span>
          <span>${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 51. boarding-slip — G9 Full-Bleed Vertical Luggage / Boarding Tall Slip */
  {
    id: 'boarding-slip',
    name: '登机行李长条竖签 · G9',
    family: 'print-objects',
    grammar: 'G9',
    topology: 'top-title',
    traits: { minimalism: 0.4, warmth: 0.05, saturation: 0.45, darkness: -0.25, retro: 0.35, tech: 0.45, organic: -0.5, symmetry: 0.5, drama: 0.78, eastern: -0.2, tactile: 0.85, geometric: 0.8 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const slipW = spec.isWide ? Math.round(innerW * 0.56) : Math.round(innerW * 0.76);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, slipW - 44, compact ? 58 : 50, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, slipW - 44, compact ? 122 : 94, 62);
      const hCls = typoTreat?.heroClass || '';
      const bars = [4, 2, 6, 3, 2, 7, 2, 4, 3, 6, 2, 5, 3, 2, 6, 4, 2, 5];
      let bx = 0;
      const barcodeSvg = bars.map((bw) => {
        const rect = `<rect x="${bx}" y="0" width="${bw}" height="28" fill="${pal.surfaceInk}"/>`;
        bx += bw + 3;
        return rect;
      }).join('');

      return `<div style="${safeWrapStyle(grid, 'padding-top:0; padding-bottom:0;')} align-items:center; justify-content:center;">
        <div class="cl-card" style="width:${slipW}px; height:106%; background:${pal.surface}; color:${pal.surfaceInk}; box-shadow:0 24px 50px ${pal.shadowKey}; transform:rotate(2.0deg); display:flex; flex-direction:column; justify-content:space-between; border:3px solid ${pal.ink}; overflow:hidden;">
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; padding:${spec.id === '9:16' ? '148px 20px 16px' : '34px 20px 16px'}; border-bottom:3px solid ${pal.ink}; display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <span class="mono" style="font-size:${compact ? 17 : 14}px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(copy.brand)}</span>
            <span class="mono" style="font-size:${compact ? 14 : 12}px; font-weight:900; letter-spacing:0.08em; flex-shrink:0;">PRIORITY</span>
          </div>

          <div style="padding:20px 22px; margin:auto 0;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>

          <div style="border-top:3px dashed ${pal.ink}; padding:${spec.id === '9:16' ? '18px 22px 168px' : '18px 22px 34px'}; display:flex; flex-direction:column; align-items:center; gap:10px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ensureReadable(pal.accent1, pal.surface, { minLc: 48, minWcag: 3.4 })};">${renderBigNumHtml(copy.bigNum)}</div>
            <svg viewBox="0 0 ${bx} 28" style="width:76%; height:26px; display:block; opacity:0.85;">${barcodeSvg}</svg>
          </div>
        </div>
      </div>`;
    },
  },

  /* 52. apothecary-slip — G9 Vintage Eastern Tall Apothecary / Book Slip */
  {
    id: 'apothecary-slip',
    name: '古风藏书长条药签 · G9',
    family: 'minimal-eastern',
    grammar: 'G9',
    topology: 'top-title',
    traits: { minimalism: 0.65, warmth: 0.35, saturation: -0.3, darkness: -0.45, retro: 0.85, tech: -0.8, organic: 0.45, symmetry: 0.85, drama: 0.62, eastern: 0.95, tactile: 0.92, geometric: 0.45 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const paper = pal.isDark ? '#1D1B18' : pal.surface;
      const ink = ensureReadable(pal.ink, paper, { minLc: 68, minWcag: 5.5 });
      const seal = ensureReadable(pal.accent1, paper, { minLc: 48, minWcag: 3.4 });
      const slipW = spec.isWide ? Math.round(innerW * 0.50) : Math.round(innerW * 0.72);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, slipW - 52, compact ? 56 : 48, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, slipW - 56, compact ? 116 : 88, 58);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid, 'padding-top:0; padding-bottom:0;')} align-items:center; justify-content:center;">
        <div class="cl-card" style="width:${slipW}px; height:106%; background:${paper}; color:${ink}; padding:${spec.id === '9:16' ? '152px 16px 172px' : '34px 16px'}; box-shadow:0 22px 46px ${pal.shadowKey}; transform:rotate(-1.4deg); display:flex; flex-direction:column;">
          <div style="flex:1; border:2.5px solid ${ink}; padding:5px; display:flex; flex-direction:column;">
            <div style="flex:1; border:1px solid ${hexWithAlpha(ink, 0.55)}; padding:20px 18px; display:flex; flex-direction:column; justify-content:space-between; text-align:center;">
              <div style="font-size:${compact ? 20 : 15}px; font-weight:800; letter-spacing:0.18em; color:${seal}; border-bottom:1.5px solid ${hexWithAlpha(ink, 0.25)}; padding-bottom:10px;">${escapeHtml(copy.brand)}</div>

              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${ink}; margin:auto 0;">${heroHtml}</div>

              <div style="border-top:1.5px solid ${hexWithAlpha(ink, 0.25)}; padding-top:14px; display:flex; flex-direction:column; align-items:center; gap:6px;">
                <div style="display:inline-block; border:3px solid ${seal}; padding:6px 18px; border-radius:4px;">
                  <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${seal};">${renderBigNumHtml(copy.bigNum)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    },
  },
];
