/**
 * ChooseLove v2.2 Archetypes · Group B: Design History, Minimal Album, Vertical Book Spine & Cinema Healing (17 Archetypes)
 * (core/archetypes/editorial_art.mjs)
 *
 * v2.2 Spatial Liberation:
 *  - Added explicit `topology` field to all 17 archetypes
 *  - Restructured 10 layouts to eradicate top-title stacking:
 *      swiss-grid (62:38 cross 4-quadrant), art-deco (66% Roman arch portal + pedestal title),
 *      constructivism (16deg diagonal ribbon + upper-right wedge metric), bauhaus-split (left 40% 90deg pillar),
 *      memphis-pop (upper-right sticker + lower-left tilted paper strips), paper-cut (3-layer AO waves w/ mid-right metric),
 *      penguin-classic (cardless full-bleed tri-band), minimal-typo (top 58% bleed num + bottom-left title),
 *      wes-cinema (center circular porthole + widescreen subtitle bar), art-nouveau (top semicircular sun halo + bottom frame)
 */

import { escapeHtml, panguSpacing } from '../typography.mjs';
import { hexWithAlpha, ensureReadable, shiftOklch } from '../color_engine.mjs';
import { renderCurvedStampSvg, paperCutAoFilterCss } from '../rough_riso.mjs';
import {
  isCompactAspect,
  fitFontPx,
  fitBalancedLines,
  fitPunchHeadline,
  renderAnnotatedLine,
  renderBigNumHtml,
  renderVerticalSpineHtml,
  renderAbstractHeroBarsHtml,
  safeWrapStyle,
  footRightPad,
} from './shared.mjs';

export const EDITORIAL_ART_ARCHETYPES = [
  /* 16. swiss-grid — v2.2 Refactored: 62:38 Swiss Cross 4-Quadrant (TL Metric / TR Ruler / BL Color Block / BR Headline) */
  {
    id: 'swiss-grid',
    name: '瑞士 62:38 十字四象限',
    family: 'design-history',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.78, warmth: -0.05, saturation: 0.35, darkness: -0.3, retro: 0.55, tech: 0.3, organic: -0.85, symmetry: 0.45, drama: 0.65, eastern: -0.25, tactile: 0.15, geometric: 0.98 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.56 - 20, compact ? 54 : 52, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.54, compact ? 124 : 106, 62);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; border:4px solid ${pal.ink}; display:grid; grid-template-columns:62% 38%; grid-template-rows:46% 54%; background:${pal.surface}; overflow:hidden;">
          <!-- Q1 Top-Left (62%): Monumental Swiss Metric -->
          <div style="border-right:4px solid ${pal.ink}; border-bottom:4px solid ${pal.ink}; padding:18px 20px; display:flex; flex-direction:column; justify-content:space-between; background:${pal.accent1}; color:${pal.onAccent1};">
            <span class="mono" style="font-size:${compact ? 16 : 14}px; font-weight:900; letter-spacing:0.12em;">FIG. 01 / RATIO</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>

          <!-- Q2 Top-Right (38%): Swiss Modular Ruler & Brand -->
          <div style="border-bottom:4px solid ${pal.ink}; padding:16px 14px; display:flex; flex-direction:column; justify-content:space-between; background:${pal.surface}; color:${pal.surfaceInk};">
            <div class="mono" style="font-size:${compact ? 17 : 15}px; font-weight:900; line-height:1.25;">${escapeHtml(copy.brand)}</div>
            <div style="display:flex; flex-direction:column; gap:5px;">
              <div style="display:flex; justify-content:space-between; align-items:flex-end; height:22px; border-bottom:2px solid ${pal.ink};">
                ${Array.from({ length: 9 }, (_, i) => `<span style="width:2px; height:${i % 4 === 0 ? 18 : 9}px; background:${pal.ink};"></span>`).join('')}
              </div>
              <span class="mono" style="font-size:12px; font-weight:800; color:${pal.surfaceMutedInk};">PHI 1.618 · ${escapeHtml(copy.tag)}</span>
            </div>
          </div>

          <!-- Q3 Bottom-Left (38% width swap via nested flex? Keep crisp 62/38 cross: BL graphic + BR headline, wait BR is 38% -> flip columns in bottom or use 38% BL / 62% BR!) -->
          <div style="grid-column:1 / 3; display:grid; grid-template-columns:38% 62%;">
            <div style="border-right:4px solid ${pal.ink}; background:${pal.accent2}; color:${pal.onAccent2}; padding:18px 14px; display:flex; flex-direction:column; justify-content:space-between;">
              <div style="width:44px; height:44px; border-radius:50%; background:${pal.ink};"></div>
              <div style="font-size:${compact ? 22 : 18}px; font-weight:900; line-height:1.2;">${escapeHtml(copy.ctaPrimary)}</div>
            </div>
            <div style="padding:${compact ? '20px 18px' : '22px ' + footRightPad(grid, 22) + 'px 22px 22px'}; background:${pal.surface}; color:${pal.surfaceInk}; display:flex; flex-direction:column; justify-content:center;">
              <div class="cl-hero ${hCls}" style="font-size:${size}px; line-height:0.98; letter-spacing:-0.03em; color:${pal.surfaceInk};">${heroHtml}</div>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 17. art-deco — v2.2 Refactored: Centered 66% Roman Gold Arch Framing 46% + Architectural Pedestal Headline */
  {
    id: 'art-deco',
    name: 'Art Deco 罗马鎏金拱门',
    family: 'design-history',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.2, warmth: 0.55, saturation: 0.25, darkness: 0.68, retro: 0.92, tech: -0.45, organic: -0.35, symmetry: 1.0, drama: 0.8, eastern: -0.1, tactile: 0.78, geometric: 0.96 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const decoBg = pal.isDark ? pal.bg : '#141826';
      const gold = ensureReadable(pal.accent1, decoBg, { minLc: 58, minWcag: 4.5 });
      const cream = ensureReadable('#FAF3E0', decoBg, { minLc: 75, minWcag: 7 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 56, compact ? 58 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.52, compact ? 132 : 102, 64);
      const hCls = typoTreat?.heroClass || '';

      const rays = [];
      for (let i = -8; i <= 8; i++) {
        const a = Math.PI * 0.5 + i * 0.13;
        rays.push(`<line x1="${w / 2}" y1="${h * 0.34}" x2="${(w / 2 + Math.cos(a) * w * 0.9).toFixed(1)}" y2="${(h * 0.34 - Math.sin(a) * h * 0.7).toFixed(1)}" stroke="${gold}" stroke-width="1.2" stroke-opacity="0.22"/>`);
      }

      return `<div style="position:absolute; inset:0; background:${decoBg}; z-index:0;"></div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">${rays.join('')}</svg>
      <div style="${safeWrapStyle(grid)} color:${cream}; align-items:center; justify-content:space-between; gap:14px;">
        <!-- Centered 64% Roman Gold Arch Portal Holding Monumental Metric -->
        <div class="cl-card" style="width:${spec.isWide ? '56%' : '82%'}; flex:1.35; border:3px solid ${gold}; border-radius:260px 260px 8px 8px; padding:10px; display:flex; background:${hexWithAlpha(decoBg, 0.85)};">
          <div style="flex:1; border:1.5px solid ${hexWithAlpha(gold, 0.78)}; border-radius:250px 250px 4px 4px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px 16px 14px; gap:10px;">
            <span class="mono" style="font-size:${compact ? 17 : 14}px; font-weight:900; letter-spacing:0.22em; color:${gold};">◆ ${escapeHtml(copy.brand)} ◆</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${gold}; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
            <div style="width:76px; height:2px; background:${gold};"></div>
          </div>
        </div>

        <!-- Architectural Arch Pedestal Base Carrying Bold Headline -->
        <div style="width:100%; border-top:3px solid ${gold}; border-bottom:1.5px solid ${hexWithAlpha(gold, 0.6)}; padding:16px ${footRightPad(grid, 14)}px 16px 14px; text-align:center; background:${hexWithAlpha('#0A0D16', 0.72)};">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${cream};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 18. constructivism — v2.2 Refactored: 16deg Full-Bleed Diagonal Color Ribbon & Giant Wedge Arrow (TR Metric / BL Headline) */
  {
    id: 'constructivism',
    name: '构成主义 16° 对角楔形海报',
    family: 'design-history',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.12, warmth: 0.45, saturation: 0.72, darkness: -0.05, retro: 0.88, tech: -0.1, organic: -0.88, symmetry: -0.8, drama: 1.0, eastern: -0.4, tactile: 0.4, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (spec.isWide ? 0.62 : 0.78), compact ? 60 : 56, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 128 : 106, 64);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${pal.bg}; z-index:0;"></div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
        <!-- 16-deg full-bleed diagonal ribbon & constructive triangle arrow -->
        <polygon points="0,${h * 0.56} ${w},${h * 0.24} ${w},${h * 0.46} 0,${h * 0.78}" fill="${pal.ink}"/>
        <polygon points="${w * 0.34},0 ${w},0 ${w},${h * 0.46}" fill="${pal.accent1}"/>
        <polygon points="0,${h * 0.68} ${w * 0.74},${h} 0,${h}" fill="${pal.accent2}" fill-opacity="0.88"/>
      </svg>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <!-- Top-Right Wedge Metric + Top-Left Brand Stamp -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <span style="background:${pal.ink}; color:${pal.bg}; padding:7px 14px; font-size:${compact ? 20 : 16}px; font-weight:900; transform:rotate(-14deg); margin-top:12px;">${escapeHtml(copy.brand)}</span>
          <div style="text-align:right; transform:rotate(7deg); padding:6px 10px; margin-top:10px; margin-right:6px;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${pal.onAccent1}; line-height:0.84;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Bottom-Left Counter-Angled Headline Block -->
        <div class="cl-card" style="align-self:flex-start; width:${spec.isWide ? '64%' : '86%'}; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.ink}; box-shadow:9px 9px 0 ${pal.ink}; padding:${compact ? '22px 20px' : '18px 24px'}; transform:rotate(-6deg); margin-bottom:8px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 19. bauhaus-split — v2.2 Refactored: Left 40% Vertical Pillar w/ 90deg Clockwise Metric + Right 60% Bauhaus Shapes & Headline */
  {
    id: 'bauhaus-split',
    name: '包豪斯 90° 侧柱几何分栏',
    family: 'design-history',
    grammar: 'G10',
    topology: 'side-split',
    traits: { minimalism: 0.45, warmth: 0.25, saturation: 0.72, darkness: -0.35, retro: 0.68, tech: -0.05, organic: -0.85, symmetry: 0.35, drama: 0.72, eastern: -0.35, tactile: 0.25, geometric: 1.0 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const rightW = innerW * 0.60 - 34;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, rightW, compact ? 56 : 56, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, spec.isWide ? 240 : 320, compact ? 136 : 112, 68);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; border:4px solid ${pal.ink}; display:grid; grid-template-columns:38% 62%; background:${pal.surface}; overflow:hidden;">
          <!-- Left 38% Vertical Pillar with 90deg Clockwise Monumental Metric -->
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; border-right:4px solid ${pal.ink}; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden;">
            <span class="mono" style="position:absolute; top:14px; left:12px; font-size:13px; font-weight:900; letter-spacing:0.12em;">1919</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.85; transform:rotate(90deg); white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>

          <!-- Right 62% Bauhaus Circle/Triangle Geometry + Bold Headline -->
          <div style="display:flex; flex-direction:column; justify-content:space-between; padding:${compact ? '22px 18px' : '24px ' + footRightPad(grid, 24) + 'px 24px 24px'}; position:relative;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="mono" style="font-size:${compact ? 18 : 16}px; font-weight:900; color:${pal.surfaceInk};">${escapeHtml(copy.brand)}</span>
              <svg width="68" height="34" viewBox="0 0 68 34">
                <circle cx="17" cy="17" r="14" fill="${pal.accent2}" stroke="${pal.ink}" stroke-width="2.5"/>
                <polygon points="36,31 51,4 66,31" fill="${pal.accent3}" stroke="${pal.ink}" stroke-width="2.5"/>
              </svg>
            </div>

            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>

            <div style="display:flex; align-items:center; justify-content:space-between; border-top:3.5px solid ${pal.ink}; padding-top:12px;">
              <span style="font-size:${compact ? 20 : 17}px; font-weight:900; color:${pal.surfaceInk};">${escapeHtml(copy.ctaPrimary)}</span>
              <span style="width:20px; height:20px; background:${pal.ink};"></span>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 20. memphis-pop — v2.2 Refactored: Upper-Right Round Sticker Metric + Lower-Left Multi-Strip Tilted Paper Collage Headline */
  {
    id: 'memphis-pop',
    name: '孟菲斯贴纸拼贴纸片 · G6',
    family: 'design-history',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: -0.45, warmth: 0.3, saturation: 0.85, darkness: -0.5, retro: 0.82, tech: -0.15, organic: 0.35, symmetry: -0.65, drama: 0.82, eastern: -0.35, tactile: 0.5, geometric: 0.8 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { lines, size } = fitBalancedLines(copy.title, innerW * 0.76, compact ? 58 : 54, 38, 7);
      const stickerD = compact ? 186 : 164;
      const numSize = fitFontPx(copy.bigNum, stickerD * 0.74, compact ? 78 : 70, 46);
      const stripColors = [
        { bg: pal.accent1, fg: pal.onAccent1, rot: -3.2 },
        { bg: pal.surface, fg: pal.surfaceInk, rot: 2.1 },
        { bg: pal.accent3, fg: pal.onAccent3, rot: -1.8 },
      ];
      const hCls = typoTreat?.heroClass || '';

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
        <path d="M 24 ${h * 0.24} Q 42 ${h * 0.19} 60 ${h * 0.24} T 96 ${h * 0.24} T 132 ${h * 0.24}" stroke="${pal.accent2}" stroke-width="7" stroke-linecap="round" fill="none"/>
        <polygon points="${w * 0.12},${h * 0.38} ${w * 0.24},${h * 0.34} ${w * 0.20},${h * 0.44}" fill="${pal.accent3}" stroke="${pal.ink}" stroke-width="3"/>
        <circle cx="${w * 0.84}" cy="${h * 0.84}" r="26" fill="${pal.accent1}" stroke="${pal.ink}" stroke-width="3"/>
      </svg>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <!-- Top Row: Brand Pill Left + Oversized Round Sticker Metric Top-Right -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <span class="cl-pill" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${pal.ink}; box-shadow:5px 5px 0 ${pal.ink}; padding:8px 16px; font-size:${compact ? 21 : 17}px; font-weight:900; transform:rotate(-2.5deg);">${escapeHtml(copy.brand)}</span>
          <div class="cl-card" style="width:${stickerD}px; height:${stickerD}px; border-radius:50%; background:${pal.accent2}; color:${pal.onAccent2}; border:4px solid ${pal.ink}; box-shadow:7px 7px 0 ${pal.ink}; transform:rotate(8deg); display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0;">
            <span class="mono" style="font-size:13px; font-weight:900;">POP!</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.88;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Lower-Left Multi-Piece Tilted Contrasting Paper-Strip Headline Collage -->
        <div class="cl-hero ${hCls}" style="font-size:${size}px; display:flex; flex-direction:column; align-items:flex-start; gap:10px; margin-bottom:8px;">
          ${copy._ctx?.abstractHero
            ? stripColors.slice(0, 2).map((st, i) => `<span style="display:inline-block; width:${i === 0 ? 290 : 210}px; height:42px; background:${st.bg}; border:3.5px solid ${pal.ink}; box-shadow:7px 7px 0 ${pal.ink}; transform:rotate(${st.rot}deg);"></span>`).join('')
            : lines.map((line, i) => {
                const st = stripColors[i % stripColors.length];
                return `<span style="display:inline-block; background:${st.bg}; color:${st.fg}; border:3.5px solid ${pal.ink}; box-shadow:7px 7px 0 ${pal.ink}; padding:8px 18px; transform:rotate(${st.rot}deg); line-height:1.08;">${escapeHtml(panguSpacing(line))}</span>`;
              }).join('')}
        </div>
      </div>`;
    },
  },

  /* 21. paper-peel — G2: 2.2x Giant Secret Metric Filling Cobalt Triangle + 3-Layer AO */
  {
    id: 'paper-peel',
    name: '卷纸掀角暗面极简 · 原创1',
    family: 'minimal-eastern',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.9, warmth: 0.5, saturation: 0.35, darkness: -0.2, retro: 0.2, tech: -0.1, organic: 0.4, symmetry: -0.25, drama: 0.72, eastern: 0.35, tactile: 0.92, geometric: 0.6 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { w, h, spec } = grid;
      const compact = isCompactAspect(spec);
      const cx = spec.id === '9:16' ? 38 : spec.id === '16:9' ? 44 : 32;
      const cy = spec.id === '9:16' ? 148 : spec.id === '3:4' ? 36 : 32;
      const cw = w - cx * 2;
      const ch = spec.id === '9:16' ? 632 : spec.id === '3:4' ? 644 : h - 78;
      const r = 28;
      const xR = cx + cw;
      const yB = cy + ch;

      const peelRightY = Math.round(cy + ch * (spec.isWide ? 0.22 : 0.38));
      const peelBotX = Math.round(cx + cw * (spec.isWide ? 0.44 : 0.16));
      const flapTipX = Math.round(peelBotX + (xR - peelBotX) * 0.22);
      const flapTipY = Math.round(peelRightY + (yB - peelRightY) * 0.28);

      const topSheet = pal.accent1;
      const topInk = ensureReadable(pal.ink, topSheet, { minLc: 62, minWcag: 4.8 });
      const underSheet = pal.isDark ? pal.surface : ensureReadable(pal.accent2, topSheet, { minLc: 42, minWcag: 3.0 }) === pal.accent2 ? pal.accent2 : '#22459C';
      const underDark = shiftOklch(underSheet, -0.12, 0.01, 0);
      const underHi = ensureReadable(topSheet, underSheet, { minLc: 58, minWcag: 4.2 });

      const yellowPath = `M ${cx + r} ${cy} L ${xR - r} ${cy} Q ${xR} ${cy} ${xR} ${cy + r} L ${xR} ${peelRightY} L ${peelBotX} ${yB} L ${cx + r} ${yB} Q ${cx} ${yB} ${cx} ${yB - r} L ${cx} ${cy + r} Q ${cx} ${cy} ${cx + r} ${cy} Z`;
      const c1x = Math.round(xR - (xR - flapTipX) * 0.32);
      const c1y = Math.round(peelRightY + (flapTipY - peelRightY) * 0.44);
      const c2x = Math.round(flapTipX + (xR - flapTipX) * 0.3);
      const c2y = Math.round(flapTipY - (flapTipY - peelRightY) * 0.24);
      const c3x = Math.round(flapTipX - (flapTipX - peelBotX) * 0.2);
      const c3y = Math.round(flapTipY + (yB - flapTipY) * 0.36);
      const c4x = Math.round(peelBotX + (flapTipX - peelBotX) * 0.44);
      const c4y = Math.round(yB - (yB - flapTipY) * 0.24);
      const flapPath = `M ${xR} ${peelRightY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${flapTipX} ${flapTipY} C ${c3x} ${c3y}, ${c4x} ${c4y}, ${peelBotX} ${yB} L ${xR} ${peelRightY} Z`;
      const shOff = 38;
      const shadowPath = `M ${xR} ${peelRightY} L ${peelBotX} ${yB} L ${Math.min(xR, peelBotX + shOff)} ${yB} L ${xR} ${Math.min(yB, peelRightY + shOff)} Z`;

      const { lines, size } = fitBalancedLines(copy.title, cw * (spec.isWide ? 0.56 : 0.80), spec.id === '16:9' ? 76 : 70, 44, 7);
      const numSize = fitFontPx(copy.bigNum, cw * (spec.isWide ? 0.46 : 0.62), spec.id === '16:9' ? 148 : 146, 84);
      const hidRight = w - xR + (spec.isWide ? 30 : 24);
      const hidBottom = h - yB + (spec.isWide ? 24 : 34);
      const sigRight = w - xR + (spec.id === '16:9' ? 112 : 6);
      const sigBottom = Math.max(14, h - yB - 28);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:relative; width:${w}px; height:${h}px; z-index:10;">
        <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" style="position:absolute; inset:0; z-index:1; filter:${paperCutAoFilterCss(pal)};">
          <defs>
            <linearGradient id="pp-sh-${genome.seed}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${underDark}" stop-opacity="0.62"/>
              <stop offset="100%" stop-color="${underSheet}" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="pp-curl-${genome.seed}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFFDF4"/>
              <stop offset="55%" stop-color="${shiftOklch(topSheet, 0.08, -0.04, 0)}"/>
              <stop offset="100%" stop-color="${shiftOklch(topSheet, -0.06, 0.01, 0)}"/>
            </linearGradient>
          </defs>
          <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${r}" fill="${underSheet}"/>
          <path d="${yellowPath}" fill="${topSheet}"/>
          <path d="${shadowPath}" fill="url(#pp-sh-${genome.seed})"/>
          <path d="${flapPath}" fill="url(#pp-curl-${genome.seed})"/>
        </svg>

        <div style="position:absolute; left:${cx + 30}px; top:${cy + (spec.isWide ? 44 : 46)}px; z-index:12; max-width:${Math.round(cw * (spec.isWide ? 0.56 : 0.84))}px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; font-weight:900; line-height:1.10; letter-spacing:-0.02em; color:${topInk};">
            ${copy._ctx?.abstractHero
              ? renderAbstractHeroBarsHtml(copy._ctx)
              : lines.map((l, idx) => idx === 1 ? renderAnnotatedLine(l, copy.keyword, 'pill-hard', { color: underSheet, ink: underHi }) : escapeHtml(l)).join('<br/>')}
          </div>
        </div>

        <div style="position:absolute; right:${hidRight}px; bottom:${hidBottom}px; z-index:12; text-align:right;">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${underHi};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        ${compact ? '' : `<div class="mono" style="position:absolute; right:${sigRight}px; bottom:${sigBottom}px; z-index:14; font-size:15px; font-weight:800; color:${pal.mutedInk}; letter-spacing:0.04em; white-space:nowrap;">${escapeHtml(copy.brand)} · ${escapeHtml(copy.tag)}</div>`}
      </div>`;
    },
  },

  /* 22. wabi-sabi — G4: Eastern Wabi-Sabi Vertical Book Spine + Negative Space + Vermilion Seal */
  {
    id: 'wabi-sabi',
    name: '东方侘寂竖排朱印 · G4',
    family: 'minimal-eastern',
    grammar: 'G4',
    topology: 'vertical-spine',
    traits: { minimalism: 0.95, warmth: 0.35, saturation: -0.45, darkness: -0.35, retro: 0.45, tech: -0.85, organic: 0.8, symmetry: 0.25, drama: 0.2, eastern: 1.0, tactile: 0.85, geometric: -0.4 },
    render({ grid, pal, copy, genome }) {
      const { innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const sealRed = '#B6292B';
      const vSize = Math.round(Math.max(40, Math.min(64, (innerH * 0.72) / Math.max(6, copy.title.length * 0.65))));

      return `<div style="${safeWrapStyle(grid)} flex-direction:row; justify-content:space-between; align-items:stretch;">
        <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; padding-right:16px;">
          <div style="opacity:0.84;">${renderCurvedStampSvg({ id: `ws-${genome.seed}`, size: compact ? 74 : 68, topText: 'CHOOSELOVE', bottomText: 'ORIGINAL', centerText: copy.tag.slice(0, 2), color: sealRed, rotate: -6 })}</div>

          <div style="display:flex; flex-direction:column; align-items:flex-start; gap:12px;">
            <div class="cl-big-num mono" style="background:${sealRed}; color:#FBF7EE; padding:14px 18px; border-radius:6px; font-size:${compact ? 64 : 58}px; font-weight:900; box-shadow:4px 4px 0 ${hexWithAlpha(sealRed, 0.25)};">${renderBigNumHtml(copy.bigNum)}</div>
            <div style="font-size:${compact ? 22 : 16}px; font-weight:800; color:${pal.mutedInk}; letter-spacing:0.12em;">${escapeHtml(copy.brand)}</div>
          </div>
        </div>

        <div style="display:flex; align-items:flex-start; gap:14px; border-left:1.5px solid ${hexWithAlpha(pal.ink, 0.22)}; padding-left:18px;">
          <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; color:${pal.ink}; max-height:${Math.round(innerH * 0.94)}px; font-family:'Source Han Serif CN', 'Noto Serif SC', serif;">${renderVerticalSpineHtml(copy.title)}</div>
        </div>
      </div>`;
    },
  },

  /* 23. paper-cut — v2.2 Refactored: Cardless 3-Layer Rising Paper-Cut Waves (46% Nestled Inside Mid-Right Wave Crease, Headline Top-Left) */
  {
    id: 'paper-cut',
    name: '多层波浪剪纸藏缝灯箱',
    family: 'minimal-eastern',
    grammar: 'G5',
    topology: 'collage-slant',
    traits: { minimalism: 0.5, warmth: 0.42, saturation: 0.35, darkness: -0.15, retro: 0.25, tech: -0.55, organic: 0.85, symmetry: 0.25, drama: 0.55, eastern: 0.65, tactile: 1.0, geometric: 0.25 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const l1 = shiftOklch(pal.accent1, 0.14, -0.02, 0);
      const l2 = pal.accent1;
      const l3 = pal.accent2;
      const aoCss = paperCutAoFilterCss(pal);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (spec.isWide ? 0.58 : 0.78), compact ? 64 : 56, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 136 : 112, 68);
      const hCls = typoTreat?.heroClass || '';

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <!-- Wave Layer 1 (Back Crease) -->
        <path d="M 0 ${h * 0.52} Q ${w * 0.26} ${h * 0.40} ${w * 0.54} ${h * 0.52} T ${w} ${h * 0.44} L ${w} ${h} L 0 ${h} Z" fill="${l1}" style="filter:${aoCss};"/>
      </svg>
      <!-- Metric Tucked Dramatically Inside the Paper Wave Crease (Right-Aligned Diagonal Counterweight!) -->
      <div style="position:absolute; right:${grid.pad.right + 8}px; top:${Math.round(h * (spec.isWide ? 0.34 : 0.45))}px; z-index:4; text-align:right; pointer-events:none;">
        <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.84; color:${ensureReadable(pal.ink, l1, { minLc: 60, minWcag: 4.5 })}; filter:${aoCss};">${renderBigNumHtml(copy.bigNum)}</div>
      </div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:6;">
        <!-- Wave Layers 2 & 3 Overlapping Base of Metric -->
        <path d="M 0 ${h * 0.68} Q ${w * 0.30} ${h * 0.56} ${w * 0.62} ${h * 0.72} T ${w} ${h * 0.64} L ${w} ${h} L 0 ${h} Z" fill="${l2}" style="filter:${aoCss};"/>
        <path d="M 0 ${h * 0.83} Q ${w * 0.36} ${h * 0.75} ${w * 0.72} ${h * 0.87} T ${w} ${h * 0.80} L ${w} ${h} L 0 ${h} Z" fill="${l3}" style="filter:${aoCss};"/>
      </svg>
      <div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <div style="max-width:${spec.isWide ? '58%' : '80%'};">
          <span style="display:inline-block; background:${pal.surface}; color:${pal.surfaceInk}; padding:6px 14px; border-radius:999px; font-size:${compact ? 19 : 15}px; font-weight:900; filter:${aoCss}; margin-bottom:14px;">${escapeHtml(copy.brand)}</span>
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
        </div>

        <div style="padding-right:${footRightPad(grid, 6)}px; display:flex; justify-content:space-between; font-size:${compact ? 19 : 15}px; font-weight:900; color:${ensureReadable(pal.ink, l3, { minLc: 58, minWcag: 4.5 })};">
          <span>${escapeHtml(copy.tag)}</span>
          <span class="mono">${escapeHtml(copy.ctaPrimary)}</span>
        </div>
      </div>`;
    },
  },

  /* 24. penguin-classic — v2.2 Refactored: Cardless Full-Bleed Penguin Tri-Band (Top 22% / Mid 50% Ivory / Bottom 28% Medallion) */
  {
    id: 'penguin-classic',
    name: '企鹅经典无卡三段横带',
    family: 'minimal-eastern',
    grammar: 'G5',
    topology: 'top-title',
    traits: { minimalism: 0.8, warmth: 0.55, saturation: 0.45, darkness: -0.4, retro: 0.92, tech: -0.7, organic: 0.05, symmetry: 0.95, drama: 0.3, eastern: 0.05, tactile: 0.65, geometric: 0.75 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const bandColor = pal.accent1;
      const bandInk = ensureReadable('#141414', bandColor, { minLc: 60, minWcag: 4.5 });
      const midBg = pal.colorMode === 'print' ? pal.surface : '#FAF6EE';
      const midInk = ensureReadable('#161616', midBg, { minLc: 70, minWcag: 6 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 28, compact ? 68 : 60, 44, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, compact ? 150 : 120, compact ? 76 : 64, 46);
      const hCls = typoTreat?.heroClass || '';
      const topPad = spec.id === '9:16' ? '136px' : '0px';
      const botPad = spec.id === '9:16' ? '160px' : '0px';

      return `<div style="position:relative; z-index:10; width:100%; height:100%; display:flex; flex-direction:column;">
        <!-- Top 22% Full-Bleed Color Band -->
        <div style="flex:0.22; min-height:${spec.id === '9:16' ? '220px' : '120px'}; background:${bandColor}; color:${bandInk}; padding:${topPad} 28px 16px; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; border-bottom:4px solid ${midInk};">
          <div class="mono" style="font-size:${compact ? 22 : 18}px; font-weight:900; letter-spacing:0.14em; border-top:2px solid ${bandInk}; padding-top:8px;">${escapeHtml(copy.brand)}</div>
        </div>

        <!-- Middle 50% Pure Ivory Editorial Band -->
        <div style="flex:0.50; background:${midBg}; color:${midInk}; padding:24px 32px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${midInk};">${heroHtml}</div>
        </div>

        <!-- Bottom 28% Color Band w/ Iconic Oval/Round Penguin Medallion Metric -->
        <div style="flex:0.28; min-height:${spec.id === '9:16' ? '240px' : '148px'}; background:${bandColor}; color:${bandInk}; border-top:4px solid ${midInk}; padding:14px ${footRightPad(grid, 28)}px ${botPad} 28px; display:flex; justify-content:center; align-items:${spec.id === '9:16' ? 'flex-start' : 'center'};">
          <div style="background:${midBg}; color:${midInk}; border:3.5px solid ${midInk}; border-radius:999px; padding:12px 34px; box-shadow:0 6px 0 ${hexWithAlpha(midInk, 0.22)};">
            <span class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${midInk};">${renderBigNumHtml(copy.bigNum)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 25. minimal-typo — v2.2 Refactored: Top 58% Monumental Full-Bleed Horizontal 46% + Bottom-Left Compact Editorial Headline */
  {
    id: 'minimal-typo',
    name: '极致留白顶置巨数出血 · G1',
    family: 'minimal-eastern',
    grammar: 'G1',
    topology: 'top-num',
    traits: { minimalism: 1.0, warmth: 0.05, saturation: -0.3, darkness: -0.25, retro: -0.1, tech: 0.15, organic: -0.2, symmetry: 0.2, drama: 0.9, eastern: 0.25, tactile: 0.1, geometric: 0.5 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (spec.isWide ? 0.62 : 0.84), compact ? 64 : 58, 42, copy.keyword);
      const bleedSize = Math.round(Math.min(w * 0.62, h * 0.44));
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <!-- Top 58% Monumental Horizontal Bleed Number -->
        <div style="margin-left:-26px; margin-top:-8px;">
          <div class="cl-big-num mono" style="font-size:${bleedSize}px; font-weight:900; line-height:0.78; color:${ensureReadable(pal.accent1, pal.bg, { minLc: 45, minWcag: 3.1 })}; white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
          <div style="margin-left:26px; margin-top:16px; width:72px; height:5px; background:${pal.ink};"></div>
        </div>

        <!-- Bottom-Left Refined Compact Editorial Headline -->
        <div style="max-width:${spec.isWide ? '64%' : '86%'}; display:flex; flex-direction:column; gap:12px;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink};">${heroHtml}</div>
          <div class="mono" style="display:flex; gap:16px; font-size:${compact ? 18 : 15}px; font-weight:800; color:${pal.mutedInk};">
            <span>${escapeHtml(copy.brand)}</span>
            <span>/</span>
            <span>${escapeHtml(copy.tag)}</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 26. ghibli-sky — G5: Open Sunlit Sky + Solar 46% Emblem + Meadow Hill */
  {
    id: 'ghibli-sky',
    name: '吉卜力夏日晴空无卡画卷',
    family: 'cinema-healing',
    grammar: 'G5',
    topology: 'top-title',
    traits: { minimalism: 0.45, warmth: 0.55, saturation: 0.45, darkness: -0.7, retro: 0.35, tech: -0.85, organic: 1.0, symmetry: 0.3, drama: 0.4, eastern: 0.75, tactile: 0.65, geometric: -0.75 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const skyTop = pal.isDark ? '#1B3355' : '#4C9BE0';
      const skyMid = pal.isDark ? '#32567A' : '#9DD3F4';
      const skyBot = pal.isDark ? '#4E7290' : '#F3F0DF';
      const meadow = '#669E56';
      const meadowDeep = '#45773E';
      const skyInk = pal.isDark ? '#F7F9FC' : '#132840';
      const sunGold = '#FFE066';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 24, compact ? 70 : 62, 46, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.50, compact ? 124 : 96, 66);
      const hCls = typoTreat?.heroClass || '';
      const unifiedFont = '"LXGW WenKai", "Source Han Sans CN", "Noto Sans SC", sans-serif';

      return `<div style="position:absolute; inset:0; background:linear-gradient(180deg, ${skyTop} 0%, ${skyMid} 52%, ${skyBot} 80%, ${meadow} 100%); z-index:0;"></div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <circle cx="${w * 0.50}" cy="${h * 0.54}" r="${Math.min(w, h) * 0.28}" fill="${sunGold}" fill-opacity="0.34"/>
        <circle cx="${w * 0.50}" cy="${h * 0.54}" r="${Math.min(w, h) * 0.21}" fill="#FFFDF4" fill-opacity="0.92"/>
        <g fill="#FFFDF8" fill-opacity="0.95">
          <circle cx="${w * 0.14}" cy="${h * 0.68}" r="${w * 0.18}"/>
          <circle cx="${w * 0.30}" cy="${h * 0.63}" r="${w * 0.20}"/>
          <circle cx="${w * 0.48}" cy="${h * 0.69}" r="${w * 0.17}"/>
          <circle cx="${w * 0.78}" cy="${h * 0.60}" r="${w * 0.22}"/>
          <circle cx="${w * 0.94}" cy="${h * 0.67}" r="${w * 0.17}"/>
        </g>
        <ellipse cx="${w * 0.28}" cy="${h * 0.74}" rx="${w * 0.30}" ry="${h * 0.045}" fill="#A9C1DB" fill-opacity="0.48"/>
        <ellipse cx="${w * 0.80}" cy="${h * 0.73}" rx="${w * 0.28}" ry="${h * 0.045}" fill="#A9C1DB" fill-opacity="0.48"/>
        <path d="M 0 ${h * 0.81} Q ${w * 0.30} ${h * 0.73} ${w * 0.62} ${h * 0.82} T ${w} ${h * 0.78} L ${w} ${h} L 0 ${h} Z" fill="${meadow}"/>
        <path d="M 0 ${h * 0.89} Q ${w * 0.42} ${h * 0.81} ${w} ${h * 0.88} L ${w} ${h} L 0 ${h} Z" fill="${meadowDeep}"/>
      </svg>
      <div style="${safeWrapStyle(grid)} font-family:${unifiedFont}; align-items:center; text-align:center;">
        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${skyInk}; font-family:${unifiedFont}; text-shadow:0 2px 14px rgba(255,253,245,0.65); margin-top:${compact ? 18 : 6}px;">${heroHtml}</div>

        <div style="margin:auto 0; display:flex; align-items:center; justify-content:center; transform:translateY(${compact ? '-12px' : '-6px'});">
          <div class="cl-big-num" style="font-size:${numSize}px; font-weight:900; color:#18324E; font-family:${unifiedFont};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <div style="width:100%; padding-right:${footRightPad(grid, 6)}px; display:flex; justify-content:${compact ? 'center' : 'space-between'}; font-size:${compact ? 22 : 16}px; font-weight:900; color:#FFFDF6; text-shadow:0 1px 6px rgba(20,42,24,0.45);">
          <span>${escapeHtml(copy.brand)}</span>
          ${compact ? '' : `<span class="mono">${escapeHtml(copy.footerRight)}</span>`}
        </div>
      </div>`;
    },
  },

  /* 27. wes-cinema — v2.2 Refactored: Symmetrical Top Credits + Dead-Center Circular Porthole 46% + Bottom Widescreen Subtitle Strip */
  {
    id: 'wes-cinema',
    name: '韦斯·安德森正圆舷窗电影帧',
    family: 'cinema-healing',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: 0.35, warmth: 0.65, saturation: 0.48, darkness: -0.35, retro: 0.88, tech: -0.75, organic: 0.25, symmetry: 1.0, drama: 0.55, eastern: -0.1, tactile: 0.6, geometric: 0.78 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 56, compact ? 58 : 54, 38, copy.keyword);
      const portD = Math.round(Math.min(innerW * 0.66, innerH * 0.48));
      const numSize = fitFontPx(copy.bigNum, portD * 0.74, compact ? 116 : 98, 56);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} align-items:center; justify-content:space-between; gap:14px;">
        <!-- Symmetrical Top Film Credits -->
        <div style="text-align:center;">
          <div class="mono" style="font-size:13px; font-weight:800; letter-spacing:0.26em; color:${pal.mutedInk};">A SYMMETRICAL FILM BY</div>
          <span style="display:inline-block; margin-top:6px; background:${pal.accent2}; color:${pal.onAccent2}; padding:4px 18px; border-radius:4px; font-size:${compact ? 19 : 16}px; font-weight:900; letter-spacing:0.1em;">${escapeHtml(copy.brand)}</span>
        </div>

        <!-- Dead-Center Circular Porthole Window Holding 46% -->
        <div class="cl-card" style="width:${portD}px; height:${portD}px; border-radius:50%; background:${pal.accent1}; color:${pal.onAccent1}; border:8px solid ${pal.surface}; outline:3.5px solid ${pal.ink}; box-shadow:0 18px 40px ${pal.shadowKey}; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;">
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          <span class="mono" style="margin-top:8px; font-size:14px; font-weight:900; letter-spacing:0.16em; opacity:0.84;">CHAPTER I</span>
        </div>

        <!-- Bottom Widescreen Letterbox Cinema Subtitle Bar -->
        <div style="width:100%; background:${pal.ink}; color:${pal.bg}; border:3px solid ${pal.accent1}; padding:${compact ? '16px 18px' : '14px ' + footRightPad(grid, 22) + 'px 14px 22px'}; text-align:center;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.bg}; letter-spacing:0.04em;">${heroHtml}</div>
        </div>
      </div>`;
    },
  },

  /* 28. shan-shui — G4: True Vertical-RL Book Spine + Vermilion Seal 46% */
  {
    id: 'shan-shui',
    name: '中国烟雨竖排书脊水墨 · G4',
    family: 'cinema-healing',
    grammar: 'G4',
    topology: 'vertical-spine',
    traits: { minimalism: 0.9, warmth: 0.15, saturation: -0.5, darkness: -0.2, retro: 0.65, tech: -0.95, organic: 1.0, symmetry: 0.1, drama: 0.45, eastern: 1.0, tactile: 0.9, geometric: -0.75 },
    render({ grid, pal, copy, genome }) {
      const { w, h, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const paper = pal.isDark ? pal.bg : '#F3EDE0';
      const ink = ensureReadable('#1A2128', paper, { minLc: 75, minWcag: 7 });
      const seal = '#B6292B';
      const serifFont = '"Source Han Serif CN", "Noto Serif SC", serif';
      const vSize = Math.round(Math.max(42, Math.min(64, (innerH * 0.72) / Math.max(6, copy.title.length * 0.62))));

      const buildPeak = (baseY, amp, freq, phase) => {
        let d = `M 0 ${h} L 0 ${baseY}`;
        for (let x = 0; x <= w; x += 12) {
          const y = baseY - Math.abs(Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 2.1 - phase) * amp * 0.45);
          d += ` L ${x} ${y.toFixed(1)}`;
        }
        return `${d} L ${w} ${h} Z`;
      };

      return `<div style="position:absolute; inset:0; background:${paper}; z-index:0;"></div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <defs>
          <linearGradient id="ss-mist-${genome.seed}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${paper}" stop-opacity="0"/>
            <stop offset="72%" stop-color="${paper}" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="${paper}" stop-opacity="0.92"/>
          </linearGradient>
        </defs>
        <path d="${buildPeak(h * 0.60, h * 0.14, 0.006, 0.8)}" fill="${ink}" fill-opacity="0.11"/>
        <path d="${buildPeak(h * 0.72, h * 0.12, 0.0085, 2.3)}" fill="${ink}" fill-opacity="0.22"/>
        <path d="${buildPeak(h * 0.83, h * 0.09, 0.011, 4.1)}" fill="${ink}" fill-opacity="0.38"/>
        <rect x="0" y="${h * 0.68}" width="${w}" height="${h * 0.32}" fill="url(#ss-mist-${genome.seed})"/>
      </svg>

      <div style="${safeWrapStyle(grid)} color:${ink}; flex-direction:row; justify-content:space-between; align-items:stretch;">
        <div style="flex:1; display:flex; flex-direction:column; justify-content:flex-end; align-items:flex-start; gap:18px; padding-bottom:${compact ? 14 : 6}px;">
          <div style="background:${seal}; color:#FBF6EC; border:3px solid ${seal}; outline:2px solid #FBF6EC; outline-offset:-6px; border-radius:6px; padding:16px 18px; display:inline-flex; flex-direction:column; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(182,41,43,0.22);">
            <div class="cl-big-num cl-tate" style="font-size:${compact ? 58 : 52}px; font-weight:900; color:#FBF6EC; line-height:1; letter-spacing:0; font-family:${serifFont};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div style="font-size:${compact ? 22 : 16}px; font-weight:900; letter-spacing:0.14em; color:${ink}; font-family:${serifFont};">${escapeHtml(copy.brand)}</div>
        </div>

        <div style="display:flex; align-items:flex-start; gap:12px; padding-top:8px;">
          <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; color:${ink}; font-family:${serifFont}; max-height:${Math.round(innerH * 0.92)}px;">${renderVerticalSpineHtml(copy.title)}</div>
        </div>
      </div>`;
    },
  },

  /* 29. art-nouveau — v2.2 Refactored: Top Semicircular Sun-Halo Arch Wrapping 46% + Bottom Botanical Thin Frame Holding Headline */
  {
    id: 'art-nouveau',
    name: '穆夏半圆日轮蔓藤画框',
    family: 'cinema-healing',
    grammar: 'G5',
    topology: 'portal-orbit',
    traits: { minimalism: -0.05, warmth: 0.62, saturation: 0.3, darkness: -0.35, retro: 0.92, tech: -0.9, organic: 1.0, symmetry: 0.95, drama: 0.55, eastern: 0.2, tactile: 0.78, geometric: 0.15 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 64, compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.50, compact ? 124 : 96, 60);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} align-items:center; justify-content:space-between; gap:16px;">
        <!-- Top Semicircular Sun-Wheel Halo Arch Framing 46% -->
        <div class="cl-card" style="width:${spec.isWide ? '58%' : '90%'}; flex:1.1; background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; border-radius:280px 280px 14px 14px; box-shadow:inset 0 0 0 7px ${pal.surface}, inset 0 0 0 9.5px ${pal.ink}; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:26px 20px 14px; text-align:center; position:relative;">
          <div style="font-size:${compact ? 17 : 15}px; font-weight:900; letter-spacing:0.16em; opacity:0.86;">❀ ${escapeHtml(copy.brand)} ❀</div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; margin-top:8px; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>

        <!-- Bottom Botanical Double-Line Plaque Holding Headline -->
        <div style="width:100%; flex:0.95; background:${hexWithAlpha(pal.surface, 0.95)}; color:${pal.surfaceInk}; border:2.5px solid ${pal.ink}; border-radius:16px; padding:8px; display:flex;">
          <div style="flex:1; border:1.5px solid ${pal.accent2}; border-radius:10px; padding:${compact ? '20px 18px' : '16px ' + footRightPad(grid, 24) + 'px 16px 24px'}; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 30-B: song-edition — G4 Song Dynasty Woodblock Book Frame */
  {
    id: 'song-edition',
    name: '宋版刻书竖排乌丝栏 · G4',
    family: 'minimal-eastern',
    grammar: 'G4',
    topology: 'vertical-spine',
    traits: { minimalism: 0.85, warmth: 0.4, saturation: -0.45, darkness: -0.35, retro: 0.95, tech: -0.9, organic: 0.45, symmetry: 0.85, drama: 0.35, eastern: 1.0, tactile: 0.9, geometric: 0.35 },
    render({ grid, pal, copy }) {
      const { innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const serif = '"Source Han Serif CN", "Noto Serif SC", serif';
      const seal = '#B6292B';
      const vSize = Math.round(Math.max(42, Math.min(62, (innerH * 0.68) / Math.max(6, copy.title.length * 0.65))));

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; background:${pal.surface}; color:${pal.surfaceInk}; border:4px solid ${pal.surfaceInk}; outline:1.5px solid ${pal.surfaceInk}; outline-offset:-9px; padding:24px 22px; display:flex; flex-direction:row; justify-content:space-between; align-items:stretch;">
          <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; padding-right:14px;">
            <div class="cl-tate" style="font-size:${compact ? 22 : 16}px; font-weight:800; color:${pal.surfaceMutedInk}; font-family:${serif};">${escapeHtml(copy.brand)}</div>
            <div style="border:3px solid ${seal}; padding:10px 14px; color:${seal};">
              <div class="cl-big-num mono" style="font-size:${compact ? 64 : 56}px; font-weight:900; color:${seal};">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
          </div>
          <div style="width:14px; border-left:1.5px solid ${pal.surfaceInk}; border-right:1.5px solid ${pal.surfaceInk}; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:8px;">
            <span style="width:10px; height:16px; background:${pal.surfaceInk}; clip-path:polygon(0 0, 100% 0, 50% 60%, 100% 100%, 0 100%);"></span>
          </div>
          <div style="padding-left:18px; display:flex; align-items:flex-start;">
            <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; color:${pal.surfaceInk}; font-family:${serif}; max-height:${Math.round(innerH * 0.86)}px;">${renderVerticalSpineHtml(copy.title)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 31-B: shodo-scroll — G4 Hanging Calligraphy Scroll */
  {
    id: 'shodo-scroll',
    name: '书道立轴竖排挂卷 · G4',
    family: 'minimal-eastern',
    grammar: 'G4',
    topology: 'vertical-spine',
    traits: { minimalism: 0.95, warmth: 0.3, saturation: -0.55, darkness: -0.3, retro: 0.8, tech: -0.95, organic: 0.95, symmetry: 0.2, drama: 0.55, eastern: 1.0, tactile: 0.95, geometric: -0.6 },
    render({ grid, pal, copy }) {
      const { innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const brushFont = '"LXGW WenKai", "Source Han Serif CN", serif';
      const seal = '#B6292B';
      const vSize = Math.round(Math.max(46, Math.min(70, (innerH * 0.74) / Math.max(6, copy.title.length * 0.6))));

      return `<div style="${safeWrapStyle(grid)} flex-direction:row; justify-content:space-between; align-items:stretch;">
        <div style="flex:1; display:flex; flex-direction:column; justify-content:flex-end; align-items:flex-start; gap:16px; padding-bottom:10px;">
          <div class="cl-big-num mono" style="font-size:${compact ? 88 : 74}px; font-weight:900; color:${seal};">${renderBigNumHtml(copy.bigNum)}</div>
          <div style="width:36px; height:36px; border:2.5px solid ${seal}; color:${seal}; display:flex; align-items:center; justify-content:center; font-family:${brushFont}; font-size:18px; font-weight:900;">印</div>
        </div>
        <div style="display:flex; align-items:flex-start; gap:16px; padding-top:8px;">
          <div class="cl-tate" style="font-size:${compact ? 22 : 16}px; font-weight:700; color:${pal.mutedInk}; font-family:${brushFont}; opacity:0.78;">${escapeHtml(copy.brand)}</div>
          <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; color:${pal.ink}; font-family:${brushFont}; max-height:${Math.round(innerH * 0.92)}px;">${renderVerticalSpineHtml(copy.title)}</div>
        </div>
      </div>`;
    },
  },

  /* 32-B: woodblock-ukiyo — G4 Ukiyo-e Vertical Cartouche Print */
  {
    id: 'woodblock-ukiyo',
    name: '浮世绘竖栏版画 · G4',
    family: 'cinema-healing',
    grammar: 'G4',
    topology: 'vertical-spine',
    traits: { minimalism: 0.35, warmth: 0.45, saturation: 0.4, darkness: -0.1, retro: 0.9, tech: -0.85, organic: 0.85, symmetry: 0.25, drama: 0.7, eastern: 1.0, tactile: 0.9, geometric: -0.2 },
    render({ grid, pal, copy }) {
      const { w, h, innerH, spec } = grid;
      const compact = isCompactAspect(spec);
      const serif = '"Source Han Serif CN", "Noto Serif SC", serif';
      const wave1 = pal.accent2;
      const wave2 = pal.accent1;
      const vSize = Math.round(Math.max(40, Math.min(58, (innerH * 0.66) / Math.max(6, copy.title.length * 0.64))));

      return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
        <path d="M 0 ${h * 0.56} Q ${w * 0.25} ${h * 0.40} ${w * 0.48} ${h * 0.60} T ${w} ${h * 0.52} L ${w} ${h} L 0 ${h} Z" fill="${wave1}" fill-opacity="0.88"/>
        <path d="M 0 ${h * 0.72} Q ${w * 0.35} ${h * 0.58} ${w * 0.66} ${h * 0.74} T ${w} ${h * 0.66} L ${w} ${h} L 0 ${h} Z" fill="${wave2}" fill-opacity="0.92"/>
      </svg>
      <div style="${safeWrapStyle(grid)} flex-direction:row; justify-content:space-between; align-items:stretch;">
        <div style="display:flex; flex-direction:column; justify-content:flex-end; align-items:flex-start; gap:10px; z-index:12;">
          <div style="background:${pal.surface}; color:${pal.surfaceInk}; border:3px solid ${pal.ink}; padding:14px 18px; box-shadow:5px 5px 0 ${pal.ink};">
            <div class="cl-big-num mono" style="font-size:${compact ? 84 : 72}px; font-weight:900;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <span style="background:${pal.ink}; color:${pal.bg}; padding:5px 12px; font-size:${compact ? 20 : 15}px; font-weight:900;">${escapeHtml(copy.brand)}</span>
        </div>

        <div class="cl-card" style="background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; padding:16px 14px; box-shadow:6px 6px 0 ${pal.ink}; align-self:flex-start; z-index:12;">
          <div class="cl-hero cl-tate" style="font-size:${vSize}px; font-weight:900; font-family:${serif}; max-height:${Math.round(innerH * 0.84)}px;">${renderVerticalSpineHtml(copy.title)}</div>
        </div>
      </div>`;
    },
  },
];
