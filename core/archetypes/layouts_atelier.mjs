/**
 * ChooseLove v1.3 Archetypes · Group F: 18 Atelier Editorial & Contemporary Gallery Layouts
 * (core/archetypes/layouts_atelier.mjs)
 *
 * Handcrafted pure HTML/CSS/SVG high-contrast spatial compositions (0 deps, 0 Emoji, 0 CJK italic):
 *   88. vogue-masthead-bleed   — Giant full-width magazine masthead banner + dramatic lower stage
 *   89. cinema-letterbox-sub   — 2.35:1 black cinema widescreen letterbox bars + luminous center + subtitle
 *   90. swiss-diagonal-slash   — Bold 22deg full-canvas diagonal color razor dividing focal & editorial stack
 *   91. gallery-plinth-offset  — 72% negative-space gallery wall + architectural bottom-right offset plinth
 *   92. polaroid-fan-stack     — Three fanned tilted instant-photo cards cascading with tape & index
 *   93. broadsheet-three-col   — Crisp 3-column Swiss newspaper grid with hairline vertical rules
 *   94. type-interlock-poster  — Oversized backdrop architectural glyph interlocking with offset focal plaque
 *   95. kyoto-book-jacket      — Off-center East-Asian vertical book spine + wrap-around contrasting Obi band
 *   96. duotone-split-curtain  — 50/50 vertical dark/light theatrical split bridged by floating center headline
 *   97. museum-catalog-index   — Numbered exhibition catalog ledger (01/02/03) + giant corner numeral
 *   98. horizon-sun-eclipse    — Monumental rising/setting sun disc sliced by razor horizon headline band
 *   99. sticker-bomb-zine      — Energetic indie-zine tilted die-cut badges, pill stickers & offset hero card
 *  100. architect-elevation    — Precision architectural elevation blueprint with datum lines & scale bar
 *  101. kinetic-marquee-band   — High-impact tilted full-bleed inverted marquee ribbon slicing the canvas
 *  102. split-corner-l-frame   — Bold L-shaped color architecture wrapping two edges around open corner stage
 *  103. vintage-vinyl-gatefold — Record disc peeking out of asymmetric sleeve pocket + crisp side-A metadata
 *  104. bento-metric-triptych  — Asymmetric 3-tile modern Bento grid (tall visual tile + 2 stacked accent tiles)
 *  105. minimal-monolith-strip — Ultra-restrained vertical monochrome accent pillar + huge quiet canvas
 */

import { escapeHtml } from '../typography.mjs';
import { hexWithAlpha, ensureReadable, shiftOklch } from '../color_engine.mjs';
import {
  isCompactAspect,
  fitFontPx,
  fitPunchHeadline,
  renderBigNumHtml,
  renderVerticalSpineHtml,
  safeWrapStyle,
  footRightPad,
} from './shared.mjs';

export const LAYOUTS_ATELIER_ARCHETYPES = [
  /* 88. vogue-masthead-bleed — Giant Full-Width Editorial Magazine Masthead */
  {
    id: 'vogue-masthead-bleed',
    name: '杂志顶天报头',
    family: 'atelier-editorial',
    grammar: 'G4',
    topology: 'top-title',
    traits: { minimalism: 0.45, warmth: 0.15, saturation: 0.35, darkness: -0.15, retro: 0.25, tech: -0.20, organic: -0.10, symmetry: 0.72, drama: 0.88, eastern: -0.10, tactile: 0.55, geometric: 0.55 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 28, compact ? 58 : 52, 36, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, wide ? innerW * 0.36 : innerW * 0.62, compact ? 124 : 96, 54);
      const barInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });

      return `<div style="${safeWrapStyle(grid)}; gap:0;">
        <div style="width:100%; border-top:4px solid ${pal.ink}; border-bottom:2px solid ${pal.ink}; padding:8px 4px; display:flex; justify-content:space-between; align-items:baseline;">
          <span class="mono" style="font-size:${compact ? 15 : 13}px; font-weight:900; letter-spacing:0.22em; color:${pal.ink}; text-transform:uppercase;">${escapeHtml(copy.brand || 'ATELIER')}</span>
          <span class="mono" style="font-size:12px; font-weight:800; letter-spacing:0.14em; color:${pal.ink}; opacity:0.7;">ISSUE · ${escapeHtml(copy.tag || 'VOL.01')}</span>
        </div>
        <div style="padding:${wide ? '10px 4px 10px' : '16px 4px 14px'}; border-bottom:1.5px solid ${hexWithAlpha(pal.ink, 0.3)};">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; text-align:center;">${heroHtml}</div>
        </div>
        <div style="flex:1; display:flex; flex-direction:${wide ? 'row' : 'column'}; gap:14px; padding-top:14px; min-height:0;">
          <div class="cl-card" style="flex:1.35; background:${pal.accent1}; color:${barInk}; border:2.5px solid ${pal.ink}; border-radius:4px; display:flex; align-items:center; justify-content:center; padding:16px; position:relative;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${barInk};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div style="flex:0.65; display:flex; flex-direction:column; justify-content:space-between; border-top:${wide ? 'none' : `2px solid ${pal.ink}`}; border-left:${wide ? `2px solid ${pal.ink}` : 'none'}; padding:${wide ? '4px 0 4px 14px' : '10px 4px 0'}; padding-right:${footRightPad(grid, 4)}px;">
            <span style="font-size:14px; font-weight:700; color:${pal.ink}; opacity:0.86; line-height:1.45;">${escapeHtml(copy.subline || copy.metaLine || 'EDITORIAL ARCHIVE')}</span>
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.12em; color:${pal.ink}; opacity:0.65;">${escapeHtml(copy.footerLeft || 'SPECIAL EDITION')}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 89. cinema-letterbox-sub — 2.35:1 Widescreen Cinema Letterbox & Subtitle */
  {
    id: 'cinema-letterbox-sub',
    name: '宽银幕电影字幕',
    family: 'atelier-editorial',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.78, warmth: 0.10, saturation: -0.10, darkness: 0.72, retro: 0.45, tech: -0.15, organic: 0.20, symmetry: 0.92, drama: 0.85, eastern: 0.25, tactile: 0.45, geometric: 0.40 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const hCls = typoTreat?.heroClass || '';
      const barH = Math.round(h * (wide ? 0.14 : 0.13));
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 36, compact ? 46 : 42, 30, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.62, compact ? 116 : 92, 52);
      const stageBg = shiftOklch(pal.accent1, pal.isDark ? -0.06 : -0.12, -0.02, 0);
      const stageInk = ensureReadable(pal.onAccent1, stageBg, { minLc: 62, minWcag: 4.5 });
      const filmBlack = '#101216';
      const subYellow = ensureReadable('#F7DC6F', filmBlack, { minLc: 75, minWcag: 7.0 });

      return `<div style="position:absolute; inset:0; background:${filmBlack}; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="height:${barH}px; padding:0 ${grid.pad.left}px; display:flex; align-items:flex-end; justify-content:space-between; padding-bottom:10px; color:rgba(255,255,255,0.62);">
          <span class="mono" style="font-size:11px; font-weight:800; letter-spacing:0.22em;">2.35 : 1 ANAMORPHIC</span>
          <span class="mono" style="font-size:11px; font-weight:800; letter-spacing:0.18em;">${escapeHtml(copy.brand || 'CINEMA')}</span>
        </div>
        <div style="flex:1; margin:0 ${wide ? '0' : '18px'}; background:radial-gradient(circle at 50% 42%, ${pal.accent2}, ${stageBg} 72%); position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:24px; overflow:hidden; border-top:1.5px solid rgba(255,255,255,0.22); border-bottom:1.5px solid rgba(255,255,255,0.22);">
          <div style="position:absolute; inset:0; background:radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.42) 100%); pointer-events:none;"></div>
          <div class="cl-big-num mono" style="position:relative; z-index:2; font-size:${numSize}px; font-weight:900; line-height:0.86; color:${stageInk};">${renderBigNumHtml(copy.bigNum)}</div>
          <div class="cl-hero ${hCls}" style="position:relative; z-index:3; margin-top:18px; font-size:${size}px; color:${subYellow}; text-align:center; text-shadow:0 3px 16px rgba(0,0,0,0.85); max-width:92%;">${heroHtml}</div>
        </div>
        <div style="height:${barH}px; padding:10px ${footRightPad(grid, grid.pad.right)}px 0 ${grid.pad.left}px; display:flex; align-items:flex-start; justify-content:space-between; color:rgba(255,255,255,0.58);">
          <span class="mono" style="font-size:11px; letter-spacing:0.18em;">REEL 01 · 24FPS</span>
          <span class="mono" style="font-size:11px; letter-spacing:0.14em;">${escapeHtml(copy.tag || 'STILL')}</span>
        </div>
      </div>`;
    },
  },

  /* 90. swiss-diagonal-slash — Bold 22deg Full-Canvas Diagonal Color Razor */
  {
    id: 'swiss-diagonal-slash',
    name: '瑞士对角巨斜切',
    family: 'atelier-editorial',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.42, warmth: -0.10, saturation: 0.72, darkness: -0.10, retro: 0.10, tech: 0.35, organic: -0.65, symmetry: -0.82, drama: 0.96, eastern: -0.35, tactile: 0.25, geometric: 0.96 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.78, compact ? 56 : 50, 36, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.56, compact ? 118 : 96, 52);
      const topInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });
      const botBg = pal.surface;
      const botInk = ensureReadable(pal.surfaceInk, botBg, { minLc: 68, minWcag: 5.5 });

      return `<div style="position:absolute; inset:0; background:${botBg}; overflow:hidden;">
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
          <polygon points="0,0 ${w},0 ${w},${Math.round(h * 0.36)} 0,${Math.round(h * 0.62)}" fill="${pal.accent1}"/>
          <polygon points="0,${Math.round(h * 0.62)} ${w},${Math.round(h * 0.36)} ${w},${Math.round(h * 0.41)} 0,${Math.round(h * 0.67)}" fill="${pal.accent2}"/>
          <line x1="0" y1="${Math.round(h * 0.62)}" x2="${w}" y2="${Math.round(h * 0.36)}" stroke="${pal.ink}" stroke-width="3.5"/>
        </svg>
        <div style="${safeWrapStyle(grid)}; position:relative; z-index:5; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${topInk};">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.14em; color:${topInk}; padding:5px 10px; border:2px solid ${topInk};">${escapeHtml(copy.tag || 'SLASH')}</span>
          </div>
          <div style="align-self:flex-end; width:86%; text-align:right; padding-right:${footRightPad(grid, 0)}px;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${botInk};">${heroHtml}</div>
            <div class="mono" style="margin-top:10px; font-size:12px; font-weight:800; letter-spacing:0.12em; color:${botInk}; opacity:0.72;">${escapeHtml(copy.brand || 'SWISS DIAGONAL')}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 91. gallery-plinth-offset — 72% Negative-Space Gallery Wall + Offset Plinth */
  {
    id: 'gallery-plinth-offset',
    name: '画廊非对称基座',
    family: 'atelier-editorial',
    grammar: 'G1',
    topology: 'side-split',
    traits: { minimalism: 0.94, warmth: 0.20, saturation: -0.20, darkness: -0.35, retro: 0.05, tech: -0.10, organic: -0.15, symmetry: -0.58, drama: 0.56, eastern: 0.35, tactile: 0.50, geometric: 0.78 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (wide ? 0.52 : 0.72), compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.42, compact ? 92 : 78, 46);
      const plinthInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });

      return `<div style="${safeWrapStyle(grid)}; justify-content:space-between;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1.5px solid ${hexWithAlpha(pal.ink, 0.35)}; padding-top:8px;">
          <span class="mono" style="font-size:11px; font-weight:800; letter-spacing:0.20em; color:${pal.ink}; opacity:0.62;">EXHIBITION ROOM 04</span>
          <span class="mono" style="font-size:11px; font-weight:800; letter-spacing:0.16em; color:${pal.ink}; opacity:0.62;">${escapeHtml(copy.brand || 'GALLERY')}</span>
        </div>
        <div style="flex:1; display:flex; flex-direction:${wide ? 'row' : 'column'}; justify-content:flex-end; align-items:${wide ? 'flex-end' : 'stretch'}; gap:18px; padding-bottom:4px;">
          <div style="flex:1; display:flex; flex-direction:column; justify-content:flex-end; align-items:flex-start;">
            <div style="width:42px; height:3px; background:${pal.accent1}; margin-bottom:14px;"></div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          </div>
          <div class="cl-card" style="width:${wide ? '38%' : '58%'}; align-self:flex-end; background:${pal.accent1}; color:${plinthInk}; padding:18px 20px; border:2px solid ${pal.ink}; box-shadow:10px 10px 0 ${hexWithAlpha(pal.ink, 0.14)}; margin-right:${footRightPad(grid, 0)}px; display:flex; flex-direction:column; gap:8px;">
            <span class="mono" style="font-size:10px; font-weight:900; letter-spacing:0.18em; opacity:0.75;">PLINTH · ${escapeHtml(copy.tag || 'NO.04')}</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${plinthInk};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 92. polaroid-fan-stack — Three Fanned Tilted Instant-Photo Cards */
  {
    id: 'polaroid-fan-stack',
    name: '错落三联拍立得',
    family: 'atelier-editorial',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: 0.15, warmth: 0.58, saturation: 0.45, darkness: -0.25, retro: 0.72, tech: -0.45, organic: 0.55, symmetry: -0.75, drama: 0.78, eastern: 0.10, tactile: 0.88, geometric: 0.20 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (wide ? 0.46 : 0.80), compact ? 52 : 46, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 96 : 82, 48);
      const photoBg = pal.accent1;
      const photoInk = ensureReadable(pal.onAccent1, photoBg, { minLc: 58, minWcag: 4.5 });
      const cardPaper = '#FCFBF7';
      const cardInk = '#181A1F';

      return `<div style="${safeWrapStyle(grid)}; flex-direction:${wide ? 'row' : 'column'}; justify-content:space-between; align-items:center; gap:16px;">
        <div style="position:relative; flex:${wide ? '1.05' : '1.15'}; width:${wide ? 'auto' : '100%'}; min-height:${wide ? '100%' : '260px'}; display:flex; align-items:center; justify-content:center;">
          <!-- Back-Left Tilted Instant Card -->
          <div style="position:absolute; width:${wide ? '68%' : '62%'}; height:${wide ? '76%' : '82%'}; left:4%; top:10%; background:${cardPaper}; border:2px solid ${pal.ink}; padding:10px 10px 26px; transform:rotate(-8deg); box-shadow:0 12px 26px rgba(0,0,0,0.18);">
            <div style="width:100%; height:100%; background:${pal.accent3}; border:1.5px solid ${hexWithAlpha(cardInk, 0.2)};"></div>
          </div>
          <!-- Back-Right Tilted Instant Card -->
          <div style="position:absolute; width:${wide ? '68%' : '62%'}; height:${wide ? '76%' : '82%'}; right:4%; top:8%; background:${cardPaper}; border:2px solid ${pal.ink}; padding:10px 10px 26px; transform:rotate(7deg); box-shadow:0 12px 26px rgba(0,0,0,0.18);">
            <div style="width:100%; height:100%; background:${pal.accent2}; border:1.5px solid ${hexWithAlpha(cardInk, 0.2)};"></div>
          </div>
          <!-- Center Hero Instant Polaroid -->
          <div class="cl-card" style="position:relative; z-index:4; width:${wide ? '74%' : '68%'}; height:${wide ? '84%' : '88%'}; background:${cardPaper}; border:2.5px solid ${pal.ink}; padding:12px 12px 32px; transform:rotate(-2deg); box-shadow:0 18px 36px rgba(0,0,0,0.24); display:flex; flex-direction:column;">
            <div style="position:absolute; top:-10px; left:50%; transform:translateX(-50%) rotate(-3deg); width:68px; height:18px; background:${hexWithAlpha(pal.accent2, 0.85)}; border-left:1.5px dashed ${hexWithAlpha(cardInk, 0.35)}; border-right:1.5px dashed ${hexWithAlpha(cardInk, 0.35)};"></div>
            <div style="flex:1; background:${photoBg}; color:${photoInk}; display:flex; align-items:center; justify-content:center; padding:10px; border:1.5px solid ${hexWithAlpha(cardInk, 0.25)};">
              <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${photoInk};">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
            <div class="mono" style="position:absolute; bottom:8px; left:14px; right:14px; display:flex; justify-content:space-between; font-size:11px; font-weight:900; color:${cardInk}; opacity:0.7;">
              <span>#01 · INSTANT</span>
              <span>${escapeHtml(copy.tag || 'SNAP')}</span>
            </div>
          </div>
        </div>
        <div style="flex:0.85; width:100%; display:flex; flex-direction:column; justify-content:center; align-items:${wide ? 'flex-start' : 'center'}; text-align:${wide ? 'left' : 'center'}; padding-right:${footRightPad(grid, 0)}px;">
          <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.16em; color:${pal.ink}; opacity:0.65; margin-bottom:6px;">${escapeHtml(copy.brand || 'MEMORY STACK')}</span>
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 93. broadsheet-three-col — Crisp 3-Column Swiss Newspaper Grid */
  {
    id: 'broadsheet-three-col',
    name: '三栏先锋大报',
    family: 'atelier-editorial',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.48, warmth: 0.18, saturation: -0.10, darkness: -0.30, retro: 0.45, tech: 0.15, organic: -0.35, symmetry: 0.45, drama: 0.68, eastern: -0.10, tactile: 0.60, geometric: 0.92 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 54 : 50, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 104 : 84, 48);
      const rule = hexWithAlpha(pal.ink, 0.32);

      return `<div style="${safeWrapStyle(grid)}; gap:0;">
        <div style="display:grid; grid-template-columns:1fr auto 1fr; align-items:center; border-top:4px solid ${pal.ink}; border-bottom:1.5px solid ${pal.ink}; padding:6px 0; font-size:11px; font-weight:900; color:${pal.ink};">
          <span class="mono">NO. 093</span>
          <span class="mono" style="letter-spacing:0.22em;">${escapeHtml(copy.brand || 'BROADSHEET')}</span>
          <span class="mono" style="text-align:right;">${escapeHtml(copy.tag || 'EDITION')}</span>
        </div>
        <div style="padding:14px 2px; border-bottom:2.5px solid ${pal.ink};">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
        </div>
        <div style="flex:1; display:grid; grid-template-columns:1.15fr 1fr 0.85fr; border-bottom:3px solid ${pal.ink}; min-height:0;">
          <div style="border-right:1.5px solid ${rule}; padding:14px 12px 14px 0; display:flex; align-items:center; justify-content:center; background:${hexWithAlpha(pal.accent1, 0.14)};">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${pal.ink};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div style="border-right:1.5px solid ${rule}; padding:14px 12px; display:flex; flex-direction:column; justify-content:space-between;">
            <span class="mono" style="font-size:10px; font-weight:900; letter-spacing:0.14em; color:${pal.accent1};">COL · 02</span>
            <span style="font-size:13px; font-weight:700; line-height:1.48; color:${pal.ink}; opacity:0.84;">${escapeHtml(copy.subline || copy.metaLine || 'SWISS THREE COLUMN ARCHIVE')}</span>
            <div style="height:4px; width:60%; background:${pal.ink}; opacity:0.25;"></div>
          </div>
          <div style="padding:14px ${footRightPad(grid, 4)}px 14px 12px; display:flex; flex-direction:column; justify-content:space-between; background:${pal.accent2}; color:${pal.onAccent2};">
            <span class="mono" style="font-size:10px; font-weight:900; letter-spacing:0.14em;">COL · 03</span>
            <span style="font-size:14px; font-weight:900; line-height:1.25;">${escapeHtml(copy.ctaPrimary || 'INDEX')}</span>
            <span class="mono" style="font-size:10px; font-weight:800; opacity:0.75;">§ 01—03</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 94. type-interlock-poster — Oversized Backdrop Architectural Glyph Interlocking Plaque */
  {
    id: 'type-interlock-poster',
    name: '巨字穿插叠压海报',
    family: 'atelier-editorial',
    grammar: 'G7',
    topology: 'top-num',
    traits: { minimalism: 0.35, warmth: -0.05, saturation: 0.55, darkness: 0.10, retro: -0.10, tech: 0.30, organic: -0.45, symmetry: -0.35, drama: 0.95, eastern: 0.05, tactile: 0.30, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.78, compact ? 54 : 50, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.72, compact ? 156 : 128, 72);
      const bgGlyph = String(copy.bigNum || '01').slice(0, 4);
      const cardInk = ensureReadable(pal.surfaceInk, pal.surface, { minLc: 68, minWcag: 5.5 });

      return `<div style="position:absolute; inset:0; background:${pal.bg}; overflow:hidden;">
        <div aria-hidden="true" class="mono" style="position:absolute; left:-6%; top:-4%; font-size:${Math.round(Math.min(w, h) * 0.56)}px; font-weight:900; line-height:0.82; letter-spacing:-0.08em; color:${pal.accent1}; opacity:0.22; pointer-events:none; user-select:none; white-space:nowrap;">${escapeHtml(bgGlyph)}</div>
        <div style="${safeWrapStyle(grid)}; position:relative; z-index:4; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${pal.ink};">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="font-size:12px; font-weight:900; background:${pal.ink}; color:${pal.bg}; padding:5px 10px;">${escapeHtml(copy.tag || 'TYPE')}</span>
          </div>
          <div class="cl-card" style="width:84%; align-self:flex-end; background:${pal.surface}; color:${cardInk}; border:3px solid ${pal.ink}; border-left:10px solid ${pal.accent1}; padding:18px 20px; margin-right:${footRightPad(grid, 0)}px; box-shadow:10px 10px 0 ${hexWithAlpha(pal.ink, 0.22)};">
            <div class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.16em; color:${pal.accent1}; margin-bottom:8px;">${escapeHtml(copy.brand || 'INTERLOCK')}</div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${cardInk};">${heroHtml}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 95. kyoto-book-jacket — Off-Center East-Asian Vertical Spine + Contrasting Obi Band */
  {
    id: 'kyoto-book-jacket',
    name: '京都特装书腰封',
    family: 'atelier-editorial',
    grammar: 'G8',
    topology: 'vertical-spine',
    traits: { minimalism: 0.84, warmth: 0.35, saturation: -0.15, darkness: -0.25, retro: 0.55, tech: -0.75, organic: 0.45, symmetry: 0.25, drama: 0.58, eastern: 0.96, tactile: 0.82, geometric: 0.25 },
    render({ grid, pal, copy, typoTreat }) {
      const { h, innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const obiInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });
      const titleLen = Math.max(5, String(copy.title || '').replace(/\|/g, '').length);
      const vertPx = Math.round(Math.max(32, Math.min(compact ? 54 : 46, (innerH * 0.62) / (titleLen * 0.78))));
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 92 : 76, 44);

      return `<div style="position:absolute; inset:0; background:${pal.surface}; overflow:hidden;">
        <!-- Subtle stitched book hinge line on left -->
        <div style="position:absolute; left:26px; top:0; bottom:0; width:1.5px; background:${hexWithAlpha(pal.ink, 0.22)};"></div>
        <!-- Lower Wrap-Around Contrasting Paper Obi Belly Band -->
        <div style="position:absolute; left:0; right:0; bottom:${Math.round(h * 0.08)}px; height:${Math.round(h * 0.26)}px; background:${pal.accent1}; color:${obiInk}; border-top:2px solid ${pal.ink}; border-bottom:2px solid ${pal.ink}; padding:16px ${footRightPad(grid, grid.pad.right)}px 16px ${grid.pad.left + 16}px; display:flex; align-items:center; justify-content:space-between; z-index:4;">
          <div style="display:flex; flex-direction:column; gap:6px; max-width:62%;">
            <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.20em; opacity:0.8;">特装本 · ${escapeHtml(copy.tag || '初版')}</span>
            <span style="font-size:14px; font-weight:800; line-height:1.4;">${escapeHtml(copy.subline || copy.brand || 'KYOTO EDITION')}</span>
          </div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${obiInk};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>
        <!-- Upper Vertical Calligraphy Column + Red Hanko Seal -->
        <div style="${safeWrapStyle(grid)}; position:relative; z-index:5; flex-direction:row; justify-content:flex-end; align-items:flex-start; gap:18px; padding-left:${grid.pad.left + 18}px;">
          <div style="margin-top:8px; width:34px; height:34px; border:2.5px solid ${pal.accent2}; color:${pal.accent2}; display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:900; border-radius:4px;">印</div>
          <div class="cl-hero cl-tate ${hCls}" style="font-size:${vertPx}px; font-weight:900; color:${pal.surfaceInk}; max-height:${Math.round(h * 0.56)}px;">${renderVerticalSpineHtml(copy.title)}</div>
        </div>
      </div>`;
    },
  },

  /* 96. duotone-split-curtain — 50/50 Vertical Theatrical Curtain Bridged by Center Headline */
  {
    id: 'duotone-split-curtain',
    name: '剧场双幕对开',
    family: 'atelier-editorial',
    grammar: 'G2',
    topology: 'side-split',
    traits: { minimalism: 0.62, warmth: 0.00, saturation: 0.50, darkness: 0.25, retro: 0.15, tech: 0.15, organic: -0.45, symmetry: 0.88, drama: 0.92, eastern: 0.00, tactile: 0.35, geometric: 0.86 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.78, compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.42, compact ? 104 : 88, 48);
      const leftBg = pal.ink;
      const leftInk = ensureReadable(pal.bg, leftBg, { minLc: 72, minWcag: 6.5 });
      const rightBg = pal.accent1;
      const rightInk = ensureReadable(pal.onAccent1, rightBg, { minLc: 60, minWcag: 4.5 });
      const plaqueBg = pal.surface;
      const plaqueInk = ensureReadable(pal.surfaceInk, plaqueBg, { minLc: 70, minWcag: 6.0 });

      return `<div style="position:absolute; inset:0; display:flex;">
        <div style="flex:1; background:${leftBg}; color:${leftInk}; padding:${grid.pad.top}px 18px ${grid.pad.bottom}px ${grid.pad.left}px; display:flex; flex-direction:column; justify-content:space-between;">
          <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.18em; opacity:0.75;">ACT I · DARK</span>
          <span class="mono" style="font-size:11px; font-weight:800; opacity:0.65;">${escapeHtml(copy.brand || 'DUOTONE')}</span>
        </div>
        <div style="flex:1; background:${rightBg}; color:${rightInk}; padding:${grid.pad.top}px ${footRightPad(grid, grid.pad.right)}px ${grid.pad.bottom}px 18px; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-end;">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${rightInk};">${renderBigNumHtml(copy.bigNum)}</div>
          <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.16em;">${escapeHtml(copy.tag || 'ACT II')}</span>
        </div>
        <div class="cl-card" style="position:absolute; left:50%; top:56%; transform:translate(-50%, -50%); width:82%; background:${plaqueBg}; color:${plaqueInk}; border:3px solid ${pal.ink}; padding:20px 22px; text-align:center; box-shadow:0 18px 42px rgba(0,0,0,0.28); z-index:8;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${plaqueInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 97. museum-catalog-index — Numbered Exhibition Catalog Ledger */
  {
    id: 'museum-catalog-index',
    name: '美术馆索引目录卡',
    family: 'atelier-editorial',
    grammar: 'G9',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.76, warmth: 0.10, saturation: -0.05, darkness: -0.35, retro: 0.25, tech: 0.45, organic: -0.55, symmetry: 0.35, drama: 0.58, eastern: 0.15, tactile: 0.55, geometric: 0.94 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.46, compact ? 104 : 84, 48);
      const rule = hexWithAlpha(pal.ink, 0.28);

      return `<div style="${safeWrapStyle(grid)}; justify-content:space-between; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:3px solid ${pal.ink}; padding-bottom:10px;">
          <div>
            <div class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.18em; color:${pal.accent1};">CATALOG INDEX</div>
            <div class="mono" style="font-size:13px; font-weight:800; color:${pal.ink}; margin-top:2px;">${escapeHtml(copy.brand || 'MUSEUM')}</div>
          </div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${pal.ink};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>
        <div style="padding:8px 0;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
        </div>
        <div style="display:flex; flex-direction:column; border-top:1.5px solid ${pal.ink};">
          ${[
            ['01', copy.tag || 'ARCHIVE', 'SEC-A'],
            ['02', copy.subline || copy.metaLeft || 'PROPORTION', 'SEC-B'],
            ['03', copy.ctaPrimary || 'EDITION', 'SEC-C'],
          ]
            .map(
              ([idx, lbl, code]) => `<div style="display:grid; grid-template-columns:36px 1fr auto; align-items:center; padding:8px ${footRightPad(grid, 0)}px 8px 0; border-bottom:1px solid ${rule}; font-size:12px; color:${pal.ink};">
                <span class="mono" style="font-weight:900; color:${pal.accent1};">${idx}</span>
                <span style="font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(lbl)}</span>
                <span class="mono" style="font-size:10px; opacity:0.6;">${code}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>`;
    },
  },

  /* 98. horizon-sun-eclipse — Monumental Sun Disc Sliced by Razor Horizon Band */
  {
    id: 'horizon-sun-eclipse',
    name: '地平线日蚀构图',
    family: 'atelier-editorial',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.80, warmth: 0.62, saturation: 0.45, darkness: 0.15, retro: 0.35, tech: -0.35, organic: 0.42, symmetry: 0.90, drama: 0.84, eastern: 0.65, tactile: 0.40, geometric: 0.75 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.50, compact ? 96 : 82, 46);
      const horizonY = Math.round(h * 0.56);
      const sunR = Math.round(Math.min(w, h) * 0.30);
      const sunInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 58, minWcag: 4.5 });
      const groundBg = pal.ink;
      const groundInk = ensureReadable(pal.bg, groundBg, { minLc: 72, minWcag: 6.5 });

      return `<div style="position:absolute; inset:0; background:${pal.bg}; overflow:hidden;">
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
          <circle cx="${Math.round(w * 0.5)}" cy="${horizonY}" r="${sunR}" fill="${pal.accent1}"/>
          <circle cx="${Math.round(w * 0.5)}" cy="${horizonY}" r="${Math.round(sunR * 1.18)}" fill="none" stroke="${pal.accent2}" stroke-width="2" stroke-dasharray="6 6" opacity="0.65"/>
          <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="${groundBg}"/>
          <line x1="0" y1="${horizonY}" x2="${w}" y2="${horizonY}" stroke="${pal.accent2}" stroke-width="3.5"/>
        </svg>
        <div style="${safeWrapStyle(grid)}; position:relative; z-index:5; justify-content:space-between; align-items:center; text-align:center;">
          <div style="width:100%; display:flex; justify-content:space-between; font-size:11px; font-weight:900; color:${pal.ink}; opacity:0.7;">
            <span class="mono">${escapeHtml(copy.brand || 'SOLSTICE')}</span>
            <span class="mono">${escapeHtml(copy.tag || 'ECLIPSE')}</span>
          </div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${sunInk}; margin-top:${Math.round(h * 0.04)}px;">${renderBigNumHtml(copy.bigNum)}</div>
          <div style="width:100%; padding-top:${Math.round(h * 0.06)}px; padding-right:${footRightPad(grid, 0)}px;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${groundInk};">${heroHtml}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 99. sticker-bomb-zine — Playful Indie-Zine Tilted Die-Cut Badges & Stickers */
  {
    id: 'sticker-bomb-zine',
    name: '贴纸拼贴独立志',
    family: 'atelier-editorial',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: -0.45, warmth: 0.45, saturation: 0.85, darkness: -0.20, retro: 0.30, tech: -0.10, organic: 0.40, symmetry: -0.82, drama: 0.90, eastern: 0.05, tactile: 0.72, geometric: 0.35 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.80, compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.46, compact ? 92 : 78, 46);

      return `<div style="${safeWrapStyle(grid)}; justify-content:space-between; position:relative;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="background:${pal.accent2}; color:${pal.onAccent2}; border:3px solid ${pal.ink}; border-radius:999px; padding:7px 16px; transform:rotate(-5deg); box-shadow:4px 4px 0 ${pal.ink}; font-size:13px; font-weight:900;">★ ${escapeHtml(copy.tag || 'ZINE')}</div>
          <div class="cl-card" style="background:${pal.accent1}; color:${pal.onAccent1}; border:3px solid ${pal.ink}; border-radius:16px; padding:12px 18px; transform:rotate(6deg); box-shadow:6px 6px 0 ${pal.ink};">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
        <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:18px; padding:20px 22px; transform:rotate(-2deg); box-shadow:8px 8px 0 ${pal.ink};">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 0)}px;">
          <span class="mono" style="background:${pal.accent3}; color:${pal.onAccent3}; border:2.5px solid ${pal.ink}; border-radius:8px; padding:5px 12px; transform:rotate(3deg); font-size:12px; font-weight:900;">${escapeHtml(copy.brand || 'INDIE ISSUE')}</span>
          <span class="mono" style="background:${pal.ink}; color:${pal.bg}; border-radius:999px; padding:5px 12px; transform:rotate(-3deg); font-size:12px; font-weight:900;">${escapeHtml(copy.ctaPrimary || 'OPEN →')}</span>
        </div>
      </div>`;
    },
  },

  /* 100. architect-elevation — Precision Architectural Elevation Blueprint */
  {
    id: 'architect-elevation',
    name: '建筑立面蓝图',
    family: 'atelier-editorial',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.65, warmth: -0.45, saturation: 0.15, darkness: 0.25, retro: 0.10, tech: 0.82, organic: -0.82, symmetry: 0.42, drama: 0.65, eastern: -0.15, tactile: 0.25, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.80, compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 102 : 84, 48);
      const lineCol = hexWithAlpha(pal.ink, 0.36);

      return `<div style="position:absolute; inset:0; background:${pal.bg}; overflow:hidden;">
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
          <line x1="${Math.round(w * 0.12)}" y1="0" x2="${Math.round(w * 0.12)}" y2="${h}" stroke="${lineCol}" stroke-width="1.2"/>
          <line x1="${Math.round(w * 0.88)}" y1="0" x2="${Math.round(w * 0.88)}" y2="${h}" stroke="${lineCol}" stroke-width="1.2"/>
          <line x1="0" y1="${Math.round(h * 0.28)}" x2="${w}" y2="${Math.round(h * 0.28)}" stroke="${lineCol}" stroke-width="1.2" stroke-dasharray="6 4"/>
          <line x1="0" y1="${Math.round(h * 0.72)}" x2="${w}" y2="${Math.round(h * 0.72)}" stroke="${pal.ink}" stroke-width="1.8"/>
          <rect x="${Math.round(w * 0.12)}" y="${Math.round(h * 0.28)}" width="${Math.round(w * 0.76)}" height="${Math.round(h * 0.44)}" fill="${hexWithAlpha(pal.accent1, 0.14)}" stroke="${pal.ink}" stroke-width="2"/>
          <circle cx="${Math.round(w * 0.12)}" cy="${Math.round(h * 0.28)}" r="5" fill="${pal.accent2}" stroke="${pal.ink}" stroke-width="1.5"/>
          <circle cx="${Math.round(w * 0.88)}" cy="${Math.round(h * 0.72)}" r="5" fill="${pal.accent2}" stroke="${pal.ink}" stroke-width="1.5"/>
        </svg>
        <div style="${safeWrapStyle(grid)}; position:relative; z-index:5; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:900; color:${pal.ink};">
            <span class="mono">ELEV. +12.40M</span>
            <span class="mono">SCALE 1:50 · ${escapeHtml(copy.tag || 'PLAN')}</span>
          </div>
          <div style="padding:12px 18px; display:flex; flex-direction:column; gap:14px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${pal.accent1};">${renderBigNumHtml(copy.bigNum)}</div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 0)}px; font-size:11px; font-weight:900; color:${pal.ink}; opacity:0.75;">
            <span class="mono">DWG · ${escapeHtml(copy.brand || 'ATELIER ARCH')}</span>
            <span class="mono">A-100</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 101. kinetic-marquee-band — High-Impact Tilted Full-Bleed Inverted Marquee Ribbon */
  {
    id: 'kinetic-marquee-band',
    name: '贯穿反白跑马灯',
    family: 'atelier-editorial',
    grammar: 'G10',
    topology: 'collage-slant',
    traits: { minimalism: 0.25, warmth: 0.05, saturation: 0.75, darkness: 0.15, retro: 0.15, tech: 0.55, organic: -0.60, symmetry: -0.70, drama: 0.96, eastern: -0.20, tactile: 0.30, geometric: 0.88 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 28, compact ? 54 : 50, 36, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.62, compact ? 124 : 96, 52);
      const tapeBg = pal.ink;
      const tapeInk = ensureReadable(pal.accent2, tapeBg, { minLc: 68, minWcag: 5.5 });
      const unit = `${escapeHtml(copy.tag || 'LIVE')} ✦ ${escapeHtml(copy.brand || 'KINETIC')} ✦ `;

      return `<div style="position:absolute; inset:0; background:${pal.bg}; overflow:hidden;">
        <div style="${safeWrapStyle(grid)}; position:relative; z-index:4; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${pal.accent1};">${renderBigNumHtml(copy.bigNum)}</div>
            <span class="mono" style="font-size:12px; font-weight:900; color:${pal.ink}; opacity:0.65;">NO.101</span>
          </div>
          <div style="height:54px;"></div>
          <div style="padding-right:${footRightPad(grid, 0)}px;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          </div>
        </div>
        <div style="position:absolute; left:-14%; right:-14%; top:47%; transform:rotate(-6deg); background:${tapeBg}; color:${tapeInk}; border-top:2.5px solid ${pal.accent1}; border-bottom:2.5px solid ${pal.accent1}; padding:10px 0; z-index:6; white-space:nowrap; overflow:hidden; text-align:center; box-shadow:0 10px 24px rgba(0,0,0,0.22);">
          <span class="mono" style="font-size:14px; font-weight:900; letter-spacing:0.18em;">${unit}${unit}${unit}</span>
        </div>
      </div>`;
    },
  },

  /* 102. split-corner-l-frame — Bold L-Shaped Color Architecture Wrapping Two Edges */
  {
    id: 'split-corner-l-frame',
    name: '建筑 L 型拐角框',
    family: 'atelier-editorial',
    grammar: 'G4',
    topology: 'side-split',
    traits: { minimalism: 0.68, warmth: 0.10, saturation: 0.55, darkness: -0.15, retro: 0.05, tech: 0.35, organic: -0.65, symmetry: -0.62, drama: 0.78, eastern: 0.00, tactile: 0.35, geometric: 0.96 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const armW = Math.round(w * 0.22);
      const armH = Math.round(h * 0.22);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.72, compact ? 52 : 48, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.52, compact ? 108 : 88, 48);
      const armInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });

      return `<div style="position:absolute; inset:0; background:${pal.surface}; overflow:hidden;">
        <!-- Architectural L-Beam along Left & Bottom edges -->
        <div style="position:absolute; left:0; top:0; bottom:0; width:${armW}px; background:${pal.accent1}; border-right:3px solid ${pal.ink}; z-index:2; display:flex; flex-direction:column; justify-content:space-between; align-items:center; padding:${grid.pad.top}px 6px ${armH + 14}px;">
          <span class="mono" style="writing-mode:vertical-rl; font-size:12px; font-weight:900; letter-spacing:0.20em; color:${armInk};">${escapeHtml(copy.brand || 'L-FRAME')}</span>
          <span class="mono" style="font-size:12px; font-weight:900; color:${armInk};">L·02</span>
        </div>
        <div style="position:absolute; left:0; right:0; bottom:0; height:${armH}px; background:${pal.accent1}; border-top:3px solid ${pal.ink}; z-index:3; display:flex; align-items:center; justify-content:space-between; padding:0 ${footRightPad(grid, grid.pad.right)}px 0 ${armW + 18}px; color:${armInk};">
          <span style="font-size:14px; font-weight:800;">${escapeHtml(copy.subline || copy.ctaPrimary || 'ARCHITECTURAL CORNER')}</span>
          <span class="mono" style="font-size:12px; font-weight:900; border:2px solid ${armInk}; padding:4px 10px;">${escapeHtml(copy.tag || 'CORNER')}</span>
        </div>
        <!-- Open White/Paper Corner Gallery Stage -->
        <div style="position:absolute; left:${armW + 22}px; right:${grid.pad.right}px; top:${grid.pad.top}px; bottom:${armH + 20}px; z-index:5; display:flex; flex-direction:column; justify-content:space-between;">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${pal.surfaceInk};">${renderBigNumHtml(copy.bigNum)}</div>
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 103. vintage-vinyl-gatefold — Record Disc Peeking Out of Asymmetric Sleeve Pocket */
  {
    id: 'vintage-vinyl-gatefold',
    name: '黑胶双折内页',
    family: 'atelier-editorial',
    grammar: 'G8',
    topology: 'side-split',
    traits: { minimalism: 0.42, warmth: 0.40, saturation: 0.35, darkness: 0.30, retro: 0.85, tech: -0.35, organic: 0.15, symmetry: -0.38, drama: 0.78, eastern: 0.05, tactile: 0.88, geometric: 0.65 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (wide ? 0.56 : 0.70), compact ? 50 : 46, 32, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.42, compact ? 92 : 76, 44);
      const discR = Math.round(Math.min(w, h) * 0.36);
      const discCx = Math.round(w * 0.82);
      const discCy = Math.round(h * 0.46);
      const sleeveW = Math.round(w * 0.72);
      const sleeveInk = ensureReadable(pal.surfaceInk, pal.surface, { minLc: 68, minWcag: 5.5 });

      return `<div style="position:absolute; inset:0; background:${pal.bg}; overflow:hidden;">
        <!-- Peeking Vinyl Disc with Grooves & Colored Center Label -->
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
          <circle cx="${discCx}" cy="${discCy}" r="${discR}" fill="#17191E" stroke="${pal.ink}" stroke-width="2"/>
          <circle cx="${discCx}" cy="${discCy}" r="${Math.round(discR * 0.84)}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.4"/>
          <circle cx="${discCx}" cy="${discCy}" r="${Math.round(discR * 0.68)}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="1.4"/>
          <circle cx="${discCx}" cy="${discCy}" r="${Math.round(discR * 0.36)}" fill="${pal.accent1}"/>
          <circle cx="${discCx}" cy="${discCy}" r="9" fill="${pal.bg}"/>
        </svg>
        <!-- Left Asymmetric Gatefold Sleeve Pocket -->
        <div class="cl-card" style="position:absolute; left:0; top:0; bottom:0; width:${sleeveW}px; background:${pal.surface}; color:${sleeveInk}; border-right:3.5px solid ${pal.ink}; box-shadow:14px 0 32px rgba(0,0,0,0.22); z-index:5; padding:${grid.pad.top}px 22px ${grid.pad.bottom}px ${grid.pad.left}px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid ${hexWithAlpha(sleeveInk, 0.25)}; padding-bottom:8px;">
            <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.18em;">SIDE A · 33 RPM</span>
            <span class="mono" style="font-size:11px; font-weight:900; color:${pal.accent1};">${escapeHtml(copy.tag || 'LP')}</span>
          </div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${pal.accent1};">${renderBigNumHtml(copy.bigNum)}</div>
          <div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${sleeveInk};">${heroHtml}</div>
            <div class="mono" style="margin-top:10px; font-size:11px; font-weight:800; opacity:0.62;">${escapeHtml(copy.brand || 'STEREO GATEFOLD')}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 104. bento-metric-triptych — Asymmetric 3-Tile Modern Bento Grid */
  {
    id: 'bento-metric-triptych',
    name: '三格便当视觉锤',
    family: 'atelier-editorial',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.58, warmth: 0.05, saturation: 0.45, darkness: -0.10, retro: -0.35, tech: 0.72, organic: -0.45, symmetry: 0.15, drama: 0.74, eastern: 0.00, tactile: 0.45, geometric: 0.92 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.isWide;
      const hCls = typoTreat?.heroClass || '';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (wide ? 0.46 : 0.82), compact ? 48 : 44, 32, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 104 : 86, 48);
      const t1Ink = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });
      const t2Ink = ensureReadable(pal.surfaceInk, pal.surface, { minLc: 68, minWcag: 5.5 });
      const t3Ink = ensureReadable(pal.onAccent2, pal.accent2, { minLc: 58, minWcag: 4.5 });

      return `<div style="${safeWrapStyle(grid)}; display:grid; grid-template-columns:${wide ? '1.1fr 1fr' : '1fr 0.72fr'}; grid-template-rows:${wide ? '1.25fr 0.75fr' : '1.15fr 1fr'}; gap:12px;">
        <!-- Tile 1: Tall or Wide Primary Visual Hammer -->
        <div class="cl-card" style="grid-column:1 / 2; grid-row:${wide ? '1 / 3' : '1 / 2'}; background:${pal.accent1}; color:${t1Ink}; border:2.5px solid ${pal.ink}; border-radius:18px; padding:18px; display:flex; flex-direction:column; justify-content:space-between;">
          <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.16em; opacity:0.82;">${escapeHtml(copy.brand || 'BENTO 01')}</span>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${t1Ink};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>
        <!-- Tile 2: Accent Badge / Sub-Story Tile -->
        <div class="cl-card" style="grid-column:${wide ? '2 / 3' : '2 / 3'}; grid-row:${wide ? '2 / 3' : '1 / 2'}; background:${pal.accent2}; color:${t3Ink}; border:2.5px solid ${pal.ink}; border-radius:18px; padding:16px ${footRightPad(grid, 16)}px 16px 16px; display:flex; flex-direction:column; justify-content:space-between;">
          <span class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.14em;">${escapeHtml(copy.tag || 'FOCUS')}</span>
          <span style="font-size:14px; font-weight:900; line-height:1.3;">${escapeHtml(copy.ctaPrimary || copy.subline || 'TRIPTYCH')}</span>
        </div>
        <!-- Tile 3: Crisp Editorial Headline Tile -->
        <div class="cl-card" style="grid-column:${wide ? '2 / 3' : '1 / 3'}; grid-row:${wide ? '1 / 2' : '2 / 3'}; background:${pal.surface}; color:${t2Ink}; border:2.5px solid ${pal.ink}; border-radius:18px; padding:18px 20px; display:flex; align-items:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${t2Ink};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 105. minimal-monolith-strip — Ultra-Restrained Vertical Monochrome Pillar + Huge Quiet Canvas */
  {
    id: 'minimal-monolith-strip',
    name: '极简纪念碑竖带',
    family: 'atelier-editorial',
    grammar: 'G1',
    topology: 'vertical-spine',
    traits: { minimalism: 0.96, warmth: -0.05, saturation: -0.25, darkness: 0.05, retro: 0.00, tech: 0.25, organic: -0.35, symmetry: -0.42, drama: 0.64, eastern: 0.55, tactile: 0.35, geometric: 0.88 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const hCls = typoTreat?.heroClass || '';
      const stripW = Math.round(w * 0.14);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.76, compact ? 54 : 50, 34, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 96 : 80, 44);
      const stripBg = pal.ink;
      const stripInk = ensureReadable(pal.accent1, stripBg, { minLc: 58, minWcag: 4.5 });

      return `<div style="position:absolute; inset:0; background:${pal.bg}; overflow:hidden;">
        <div style="position:absolute; left:${grid.pad.left}px; top:0; bottom:0; width:${stripW}px; background:${stripBg}; color:${stripInk}; display:flex; flex-direction:column; justify-content:space-between; align-items:center; padding:${grid.pad.top}px 4px ${grid.pad.bottom}px; z-index:3;">
          <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.12em;">105</span>
          <span class="mono" style="writing-mode:vertical-rl; font-size:11px; font-weight:800; letter-spacing:0.24em; color:${pal.bg}; opacity:0.82;">${escapeHtml(copy.brand || 'MONOLITH')}</span>
          <span style="width:14px; height:14px; border-radius:50%; background:${pal.accent1};"></span>
        </div>
        <div style="position:absolute; left:${grid.pad.left + stripW + 24}px; right:${footRightPad(grid, grid.pad.right)}px; top:${grid.pad.top}px; bottom:${grid.pad.bottom}px; display:flex; flex-direction:column; justify-content:space-between; z-index:4;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <span class="mono" style="font-size:11px; font-weight:800; letter-spacing:0.18em; color:${pal.ink}; opacity:0.55;">${escapeHtml(copy.tag || 'STILLNESS')}</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86; color:${pal.accent1};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div>
            <div style="width:36px; height:2px; background:${pal.ink}; opacity:0.45; margin-bottom:14px;"></div>
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          </div>
        </div>
      </div>`;
    },
  },
];
