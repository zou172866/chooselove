/**
 * ChooseLove v2.2 Archetypes · Group A: Modern Tech, Retro OS, Silicon Valley & Precision Hardware (15 Archetypes)
 * (core/archetypes/tech_retro.mjs)
 *
 * v2.2 Spatial Liberation:
 *  - Added explicit `topology` field to all 15 archetypes
 *  - Restructured 5 layouts to break top-title monotony:
 *      blueprint-tech (66/34 side-split), cyber-mech (diagonal top-left num / bottom-right title),
 *      shadcn-mono (bottom-heavy dual-column gallery), metro-map (left 36% transit rail + right 64% board),
 *      vhs-sleeve (horizontal obi-band waist + right bottom deck label)
 *  - Upgraded bento-grid with 4 seed-driven asymmetric Bento topologies
 */

import { escapeHtml, panguSpacing } from '../typography.mjs';
import { hexWithAlpha, ensureReadable, mixOklch } from '../color_engine.mjs';
import { doublePressureRect, doublePressureLine, roughHachureLines } from '../rough_riso.mjs';
import {
  ICONS,
  isCompactAspect,
  fitFontPx,
  fitBalancedLines,
  fitPunchHeadline,
  renderAnnotatedLine,
  renderBigNumHtml,
  renderAbstractHeroBarsHtml,
  safeWrapStyle,
  footRightPad,
} from './shared.mjs';

export const TECH_RETRO_ARCHETYPES = [
  /* 1. os-alert — G1: Signature 3-Layer Neo-Brutalist Alert Dialog (side-by-side metric + short title) */
  {
    id: 'os-alert',
    name: '系统弹窗警报 · 方案D',
    family: 'tech-retro',
    grammar: 'G1',
    topology: 'side-split',
    traits: { minimalism: -0.25, warmth: 0.15, saturation: 0.75, darkness: -0.55, retro: 0.55, tech: 0.85, organic: -0.5, symmetry: 0.45, drama: 0.85, eastern: -0.6, tactile: 0.55, geometric: 0.65 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { spec, innerW } = grid;
      const compact = isCompactAspect(spec);
      const wide = spec.id === '16:9';
      const ink = '#141414';
      const winBg = pal.isDark ? pal.surface : '#FFFFFF';
      const winInk = ensureReadable(ink, winBg, { minLc: 65, minWcag: 5 });
      const barBg = pal.accent1;
      const barInk = ensureReadable(ink, barBg, { minLc: 58, minWcag: 4.5 });
      const pinkBg = pal.accent2;
      const pinkInk = ensureReadable(ink, pinkBg, { minLc: 58, minWcag: 4.5 });
      const okBg = pal.accent3;
      const okInk = ensureReadable(ink, okBg, { minLc: 58, minWcag: 4.5 });
      const footBg = pal.isDark ? pal.accent1 : '#141414';
      const footInk = ensureReadable('#FFFFFF', footBg, { minLc: 60, minWcag: 4.5 });

      const bodyAvail = wide ? innerW * 0.52 : innerW - 22;
      const numSize = fitFontPx(copy.bigNum, bodyAvail * 0.62, compact ? 132 : wide ? 112 : 94, 68);
      const titleSize = fitFontPx(copy.titleShort, bodyAvail * 0.62, compact ? 58 : wide ? 48 : 42, 36);
      const subSize = fitFontPx(copy.subline, wide ? innerW * 0.48 : innerW - 36, compact ? 30 : 24, 20);
      const brandSize = fitFontPx(copy.brand, innerW * 0.66, compact ? 28 : 22, 18);
      const strokeW = Math.max(2.6, Math.min(4.4, genome.strokeWidth || 3.4));
      const rad = Math.round(genome.radius ?? 16);
      const hCls = typoTreat?.heroClass || '';
      const shortHeroInner = copy._ctx?.abstractHero
        ? renderAbstractHeroBarsHtml(copy._ctx)
        : escapeHtml(panguSpacing(copy.titleShort));
      const cleanChrome = Boolean(copy._ctx?.hideChrome && copy._ctx?.contentMode !== 'data-promo');
      const ctaBarCompact = cleanChrome
        ? `<div style="height:26px; background:${okBg}; border:${strokeW}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink};"></div>`
        : `<div style="display:grid; grid-template-columns:1fr; position:relative; margin-top:4px;">
            <div style="background:${okBg}; color:${okInk}; border:${strokeW}px solid ${ink}; border-radius:14px; box-shadow:5px 5px 0 ${ink}; padding:16px 14px; font-size:32px; font-weight:900; display:flex; align-items:center; justify-content:center; gap:10px; white-space:nowrap;">${ICONS.shield(30, okBg, ink)}<span>${escapeHtml(copy.ctaPrimary)}</span></div>
            <div style="position:absolute; right:10px; bottom:-24px; z-index:20;">${ICONS.pointer(46, barBg, ink)}</div>
          </div>`;

      const mainBody = wide
        ? `<div style="padding:18px 24px 20px; display:grid; grid-template-columns:1.15fr 0.85fr; gap:20px; align-items:center;">
            <div>
              ${copy.lead ? `<div style="font-size:18px; font-weight:800; color:${pal.surfaceMutedInk}; white-space:nowrap;">${escapeHtml(panguSpacing(copy.lead))}</div>` : ''}
              <div style="display:flex; align-items:center; gap:12px; margin-top:8px;">
                <span class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${winInk};">${renderBigNumHtml(copy.bigNum)}</span>
                <span class="cl-hero ${hCls}" style="font-size:${titleSize}px; font-weight:900; color:${winInk}; white-space:nowrap;">${shortHeroInner}</span>
              </div>
              <div style="margin-top:14px; background:${pinkBg}; color:${pinkInk}; border:${strokeW}px solid ${ink}; border-radius:${Math.max(8, rad - 4)}px; box-shadow:4px 4px 0 ${ink}; padding:9px 14px; font-size:${subSize}px; font-weight:900; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(panguSpacing(copy.subline))}</div>
            </div>
            <div style="display:flex; flex-direction:column; gap:13px;">
              <div style="background:${pal.surfaceAlt}; border:${strokeW - 0.5}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink}; padding:12px 14px; display:flex; flex-direction:column; gap:7px; color:${winInk}; font-size:17px; font-weight:900;">
                <div style="display:flex; justify-content:space-between;"><span>${escapeHtml(copy.metaLeft)}</span><span class="mono">${escapeHtml(copy.metaRight)}</span></div>
                <div style="display:flex; justify-content:space-between; align-items:center;"><span>${cleanChrome ? 'STATUS' : '检测状态'}</span><span class="mono" style="background:${barBg}; color:${barInk}; border:2px solid ${ink}; border-radius:6px; padding:0 7px;">${escapeHtml(copy.badge)}</span></div>
              </div>
              ${cleanChrome
                ? `<div style="height:28px; background:${okBg}; border:${strokeW}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink};"></div>`
                : `<div style="display:grid; grid-template-columns:0.78fr 1.22fr; gap:10px; position:relative;">
                    <div style="background:${pal.surfaceAlt}; border:${strokeW - 0.5}px solid ${ink}; border-radius:12px; box-shadow:3px 3px 0 ${ink}; padding:11px 6px; font-size:17px; font-weight:900; color:${pal.surfaceMutedInk}; text-align:center; white-space:nowrap;">${escapeHtml(copy.ctaCancel)}</div>
                    <div style="background:${okBg}; color:${okInk}; border:${strokeW}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink}; padding:11px 8px; font-size:20px; font-weight:900; display:flex; align-items:center; justify-content:center; gap:6px; white-space:nowrap;">${ICONS.shield(22, okBg, ink)}<span>${escapeHtml(copy.ctaPrimary)}</span></div>
                    <div style="position:absolute; right:-8px; bottom:-22px; z-index:20;">${ICONS.pointer(40, barBg, ink)}</div>
                  </div>`}
            </div>
          </div>`
        : compact
          ? `<div style="padding:26px 20px 28px; text-align:center; display:flex; flex-direction:column; gap:18px; justify-content:space-between; flex:1;">
              <div style="display:flex; align-items:center; justify-content:center; gap:12px; margin-top:4px;">
                <span class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${winInk};">${renderBigNumHtml(copy.bigNum)}</span>
                <span class="cl-hero ${hCls}" style="font-size:${titleSize}px; font-weight:900; color:${winInk}; white-space:nowrap;">${shortHeroInner}</span>
              </div>
              <div style="background:${pinkBg}; color:${pinkInk}; border:${strokeW}px solid ${ink}; border-radius:${Math.max(10, rad - 2)}px; box-shadow:5px 5px 0 ${ink}; padding:13px 14px; font-size:${subSize}px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(panguSpacing(copy.subline))}</div>
              ${ctaBarCompact}
            </div>`
          : `<div style="padding:14px 22px 16px; text-align:center;">
              ${copy.lead ? `<div style="font-size:17px; font-weight:800; color:${pal.surfaceMutedInk}; white-space:nowrap;">${escapeHtml(panguSpacing(copy.lead))}</div>` : ''}
              <div style="display:flex; align-items:center; justify-content:center; gap:10px; margin-top:6px;">
                <span class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${winInk};">${renderBigNumHtml(copy.bigNum)}</span>
                <span class="cl-hero ${hCls}" style="font-size:${titleSize}px; font-weight:900; color:${winInk}; white-space:nowrap;">${shortHeroInner}</span>
              </div>
              <div style="margin-top:10px; background:${pinkBg}; color:${pinkInk}; border:${strokeW}px solid ${ink}; border-radius:${Math.max(8, rad - 4)}px; box-shadow:4px 4px 0 ${ink}; padding:8px 12px; font-size:${subSize}px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(panguSpacing(copy.subline))}</div>
              ${cleanChrome
                ? `<div style="margin-top:12px; height:24px; background:${okBg}; border:${strokeW}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink};"></div>`
                : `<div style="margin-top:12px; display:grid; grid-template-columns:0.78fr 1.22fr; gap:11px; position:relative;">
                    <div style="background:${pal.surfaceAlt}; border:${strokeW - 0.5}px solid ${ink}; border-radius:12px; box-shadow:3px 3px 0 ${ink}; padding:9px 6px; font-size:17px; font-weight:900; color:${pal.surfaceMutedInk}; display:flex; align-items:center; justify-content:center;">${escapeHtml(copy.ctaCancel)}</div>
                    <div style="background:${okBg}; color:${okInk}; border:${strokeW}px solid ${ink}; border-radius:12px; box-shadow:4px 4px 0 ${ink}; padding:9px 8px; font-size:21px; font-weight:900; display:flex; align-items:center; justify-content:center; gap:6px;">${ICONS.shield(22, okBg, ink)}<span>${escapeHtml(copy.ctaPrimary)}</span></div>
                    <div style="position:absolute; right:-6px; bottom:-20px; z-index:20;">${ICONS.pointer(38, barBg, ink)}</div>
                  </div>`}
            </div>`;

      const padOverride = compact ? `padding:${spec.id === '9:16' ? '144px 16px 168px 16px' : '22px 16px 26px 16px'};` : '';

      return `<div style="${safeWrapStyle(grid, padOverride)} gap:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <span class="cl-pill" style="display:inline-flex; align-items:center; font-size:${brandSize}px; font-weight:900; padding:7px 16px; background:${winBg}; color:${winInk}; border:${strokeW - 0.4}px solid ${ink}; border-radius:999px; box-shadow:4px 4px 0 ${ink}; white-space:nowrap;">${escapeHtml(copy.brand)}</span>
          ${compact ? '' : `<span class="cl-pill" style="display:inline-flex; align-items:center; font-size:16px; font-weight:900; padding:6px 14px; background:${okBg}; color:${okInk}; border:${strokeW - 0.5}px solid ${ink}; border-radius:999px; box-shadow:4px 4px 0 ${ink}; white-space:nowrap;">${escapeHtml(copy.tag)}</span>`}
        </div>
        <div style="position:relative; flex:${compact ? '1' : '0 1 auto'}; display:flex; flex-direction:column;">
          <div style="position:absolute; inset:0; transform:translate(11px,-11px); background:${pinkBg}; border:${strokeW}px solid ${ink}; border-radius:${rad}px; z-index:1;"></div>
          <div style="position:absolute; inset:0; transform:translate(5.5px,-5.5px); background:${okBg}; border:${strokeW}px solid ${ink}; border-radius:${rad}px; z-index:2;"></div>
          <div class="cl-card" style="position:relative; z-index:5; flex:1; display:flex; flex-direction:column; background:${winBg}; border:${strokeW + 0.4}px solid ${ink}; border-radius:${rad}px; box-shadow:8px 8px 0 ${ink};">
            <div style="background:${barBg}; color:${barInk}; border-bottom:${strokeW}px solid ${ink}; border-radius:${Math.max(4, rad - 3)}px ${Math.max(4, rad - 3)}px 0 0; padding:10px 14px; display:flex; align-items:center; justify-content:space-between;">
              <div style="display:flex; gap:6px;">
                <span style="width:13px; height:13px; border-radius:50%; background:${pinkBg}; border:2px solid ${ink};"></span>
                <span style="width:13px; height:13px; border-radius:50%; background:#FFFFFF; border:2px solid ${ink};"></span>
                <span style="width:13px; height:13px; border-radius:50%; background:${okBg}; border:2px solid ${ink};"></span>
              </div>
              <div class="mono" style="font-size:${compact ? 19 : 16}px; font-weight:900; display:flex; align-items:center; gap:6px; white-space:nowrap;">${ICONS.warn(20, barBg, ink)}<span>${escapeHtml(copy.windowTitle)}</span></div>
              <span style="width:36px;"></span>
            </div>
            ${mainBody}
          </div>
        </div>
        ${compact ? '' : `<div style="background:${footBg}; color:${footInk}; border-radius:12px; padding:9px ${footRightPad(grid, 16)}px 9px 16px; display:flex; justify-content:space-between; align-items:center; font-size:16px; font-weight:900; white-space:nowrap; gap:12px;">
          <span style="color:${pal.isDark ? footInk : pal.accent1}; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(panguSpacing(copy.footerLeft))}</span>
          <span class="mono" style="color:${pal.isDark ? footInk : pal.accent3};">${escapeHtml(copy.footerRight)}</span>
        </div>`}
      </div>`;
    },
  },

  /* 2. win98-retro — G1: Monumental Bleeding Error Code Overflowing Win98 Dialog */
  {
    id: 'win98-retro',
    name: 'Win98 巨数破框弹窗 · G1',
    family: 'tech-retro',
    grammar: 'G1',
    topology: 'top-title',
    traits: { minimalism: -0.1, warmth: -0.35, saturation: -0.15, darkness: -0.15, retro: 0.95, tech: 0.8, organic: -0.8, symmetry: 0.35, drama: 0.7, eastern: -0.7, tactile: 0.85, geometric: 0.7 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const winBg = '#C0C0C0';
      const titleBar = pal.isDark ? pal.accent1 : '#000080';
      const titleInk = ensureReadable('#FFFFFF', titleBar, { minLc: 60, minWcag: 4.5 });
      const bevelOut = 'box-shadow: inset -2px -2px #0A0A0A, inset 2px 2px #DFDFDF, inset -4px -4px #808080, inset 4px 4px #FFFFFF, 10px 10px 0 rgba(0,0,0,0.42);';
      const bevelBtn = 'box-shadow: inset -1.5px -1.5px #0A0A0A, inset 1.5px 1.5px #FFFFFF, inset -3px -3px #808080, inset 3px 3px #DFDFDF;';

      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 44, compact ? 66 : 58, 44, copy.keyword);
      const bleedSize = Math.round(Math.min(w * 0.62, h * 0.42));
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="background:${winBg}; color:#141414; padding:4px; ${bevelOut} width:${spec.isWide ? '72%' : '96%'}; z-index:12;">
          <div style="background:linear-gradient(90deg, ${titleBar}, ${mixOklch(titleBar, '#1084D0', 0.5)}); color:${titleInk}; padding:7px 12px; display:flex; justify-content:space-between; align-items:center; font-weight:900; font-size:18px;">
            <span class="mono">${escapeHtml(copy.windowTitle)}</span>
            <span style="width:22px; height:20px; background:${winBg}; color:#141414; display:inline-flex; align-items:center; justify-content:center; font-size:13px; font-weight:900; ${bevelBtn}">X</span>
          </div>
          <div style="background:#FFFFFF; margin:8px; padding:${compact ? '22px 20px' : '18px 22px'}; border:2px inset #808080;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:#111111;">${heroHtml}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 10px 10px; gap:10px;">
            <span class="mono" style="font-size:18px; font-weight:900; color:#141414;">${escapeHtml(copy.brand)}</span>
            <span style="background:${winBg}; padding:6px 18px; font-size:18px; font-weight:900; outline:1.5px dotted #141414; outline-offset:-5px; ${bevelBtn}">${escapeHtml(copy.ctaPrimary)}</span>
          </div>
        </div>

        <div style="position:relative; margin-top:auto; width:100%; display:flex; justify-content:flex-end; align-items:flex-end; pointer-events:none; margin-right:-36px; margin-bottom:${compact ? -18 : -10}px;">
          <div class="cl-big-num mono" style="font-size:${bleedSize}px; font-weight:900; line-height:0.78; color:${ensureReadable(pal.accent1, pal.bg, { minLc: 45, minWcag: 3.1 })}; text-shadow:6px 6px 0 #141414; white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
        </div>
      </div>`;
    },
  },

  /* 3. mac-classic — G10: Classic Mac 1-bit Before/After Split Screen */
  {
    id: 'mac-classic',
    name: 'Classic Mac 前后分屏 · G10',
    family: 'tech-retro',
    grammar: 'G10',
    topology: 'top-title',
    traits: { minimalism: 0.55, warmth: -0.25, saturation: -0.65, darkness: -0.35, retro: 0.95, tech: 0.75, organic: -0.75, symmetry: 0.7, drama: 0.55, eastern: -0.5, tactile: 0.4, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const fg = pal.ink;
      const bg = pal.surface;
      const stripe = `repeating-linear-gradient(180deg, ${fg} 0px, ${fg} 2px, transparent 2px, transparent 5px)`;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 44, compact ? 64 : 56, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.42, compact ? 116 : 96, 62);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} gap:12px;">
        <div style="background:${bg}; color:${fg}; border:3px solid ${fg}; padding:6px 14px; display:flex; justify-content:space-between; align-items:center; font-size:20px; font-weight:900;">
          <span>${escapeHtml(copy.brand)}</span>
          <div style="flex:1; height:12px; margin:0 12px; background:${stripe};"></div>
          <span class="mono">${escapeHtml(copy.tag)}</span>
        </div>

        <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.ink}; text-align:center; padding:8px 0;">${heroHtml}</div>

        <div class="cl-card" style="flex:1; border:3.5px solid ${fg}; box-shadow:7px 7px 0 ${fg}; display:grid; grid-template-columns:1fr 1fr; position:relative; overflow:hidden;">
          <div style="background:${bg}; color:${fg}; padding:20px 14px; display:flex; flex-direction:column; justify-content:center; align-items:center; border-right:3.5px solid ${fg}; text-align:center;">
            <span class="mono" style="font-size:18px; font-weight:900; opacity:0.75;">BEFORE</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; margin-top:10px;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <div style="background:${fg}; color:${bg}; padding:20px 14px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
            <span class="mono" style="font-size:18px; font-weight:900; opacity:0.78;">AFTER</span>
            <div class="mono" style="font-size:${numSize}px; font-weight:900; line-height:0.82; margin-top:10px; color:${ensureReadable(pal.accent1, fg, { minLc: 55, minWcag: 4.0 })};">0%</div>
          </div>
          <div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:48px; height:48px; border-radius:50%; background:${pal.accent1}; color:${pal.onAccent1}; border:3px solid ${fg}; display:flex; align-items:center; justify-content:center; font-weight:900;">${ICONS.arrowRight(24, pal.onAccent1)}</div>
        </div>
      </div>`;
    },
  },

  /* 4. nes-rpg — G6: 3-Tier Diagonal Stepped Z-Cascade 8-bit RPG Dialogs */
  {
    id: 'nes-rpg',
    name: '红白机阶梯 Z 对话 · G6',
    family: 'tech-retro',
    grammar: 'G6',
    topology: 'collage-slant',
    traits: { minimalism: -0.2, warmth: 0.1, saturation: 0.65, darkness: 0.35, retro: 1.0, tech: 0.65, organic: -0.7, symmetry: -0.35, drama: 0.78, eastern: 0.2, tactile: 0.3, geometric: 0.9 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const boxBg = pal.isDark ? '#121420' : pal.surface;
      const boxInk = ensureReadable(pal.ink, boxBg, { minLc: 65, minWcag: 5 });
      const borderCol = pal.isDark ? '#FFFFFF' : '#141414';
      const pxFrame = `border:4px solid ${borderCol}; outline:3px solid ${boxBg}; box-shadow:0 0 0 6px ${borderCol};`;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.78, compact ? 64 : 54, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.44, compact ? 114 : 90, 58);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} gap:18px; justify-content:space-between;">
        <div style="align-self:flex-start; background:${pal.accent1}; color:${pal.onAccent1}; padding:8px 18px; border:3.5px solid ${borderCol}; box-shadow:5px 5px 0 ${borderCol};">
          <span class="mono" style="font-size:${compact ? 24 : 19}px; font-weight:900;">▶ ${escapeHtml(copy.brand)}</span>
        </div>

        <div class="cl-card" style="align-self:flex-start; width:84%; margin-left:14px; background:${boxBg}; color:${boxInk}; padding:${compact ? '24px 20px' : '20px 24px'}; ${pxFrame}">
          <div class="cl-hero ${hCls}" style="font-size:${size}px;">${heroHtml}</div>
        </div>

        <div style="align-self:flex-end; display:flex; align-items:center; gap:16px; background:${boxBg}; color:${boxInk}; padding:16px 22px; ${pxFrame} margin-right:${footRightPad(grid, 6)}px;">
          <div style="font-size:${compact ? 24 : 20}px; font-weight:900; color:${ensureReadable(pal.accent2, boxBg, { minLc: 52, minWcag: 3.8 })};">${escapeHtml(copy.ctaPrimary)}</div>
          <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ensureReadable(pal.accent1, boxBg, { minLc: 55, minWcag: 4.0 })};">${renderBigNumHtml(copy.bigNum)}</div>
        </div>
      </div>`;
    },
  },

  /* 5. terminal-hud — G8: Full-Bleed 0.12-Opacity Telemetry Type Wall + 1 Glowing Highlight Line */
  {
    id: 'terminal-hud',
    name: '极客终端满版字墙 · G8',
    family: 'tech-retro',
    grammar: 'G8',
    topology: 'top-num',
    traits: { minimalism: 0.15, warmth: -0.45, saturation: 0.2, darkness: 0.85, retro: 0.6, tech: 1.0, organic: -0.85, symmetry: 0.25, drama: 0.7, eastern: -0.65, tactile: 0.1, geometric: 0.8 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const termBg = pal.isDark ? pal.bg : '#0F131B';
      const termInk = '#EEF4F8';
      const hi1 = ensureReadable(pal.accent1, termBg, { minLc: 62, minWcag: 4.8 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 32, compact ? 64 : 58, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.48, compact ? 128 : 104, 64);
      const hCls = typoTreat?.heroClass || '';

      const wallLines = Array.from({ length: 18 }, (_, i) =>
        `<div class="mono" style="white-space:nowrap; font-size:20px; font-weight:700; line-height:1.85; color:${termInk}; opacity:0.11;">[${String(10 + i).padStart(2, '0')}:42:${String((i * 7) % 60).padStart(2, '0')}] ${escapeHtml(copy.windowTitle)} // ${escapeHtml(copy.title)} // ${escapeHtml(copy.bigNum)}</div>`
      ).join('');

      return `<div style="position:absolute; inset:0; background:${termBg}; z-index:0; overflow:hidden; padding:12px;">${wallLines}</div>
      <div style="${safeWrapStyle(grid)} color:${termInk};">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
          <span class="mono" style="font-size:${compact ? 22 : 17}px; font-weight:900; color:${hi1};">$ ${escapeHtml(copy.brand)}</span>
          <div style="text-align:right;">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${hi1};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <div class="cl-card" style="background:${hi1}; color:${ensureReadable('#141414', hi1, { minLc: 62, minWcag: 4.8 })}; padding:${compact ? '22px 20px' : '18px 24px'}; border-radius:6px; box-shadow:0 16px 40px rgba(0,0,0,0.45); margin:auto 0;">
          <div class="cl-hero ${hCls}" style="font-size:${size}px;">${heroHtml}</div>
        </div>

        ${compact ? `<div class="mono" style="font-size:22px; font-weight:800; color:${termInk}; opacity:0.75;">&gt;_ ${escapeHtml(copy.ctaPrimary)}</div>` : `<div class="mono" style="padding-right:${footRightPad(grid, 6)}px; display:flex; justify-content:space-between; font-size:15px; font-weight:800; color:${termInk}; opacity:0.82;">
          <span>&gt;_ ${escapeHtml(copy.footerLeft)}</span>
          <span>${escapeHtml(copy.footerRight)}</span>
        </div>`}
      </div>`;
    },
  },

  /* 6. blueprint-tech — v2.2 Refactored: Left 66% Engineering Coordinate Frame + Right 34% Vertical Title-Block Rail */
  {
    id: 'blueprint-tech',
    name: '建筑工程蓝图双栏图纸',
    family: 'tech-retro',
    grammar: 'G3',
    topology: 'side-split',
    traits: { minimalism: 0.35, warmth: -0.75, saturation: 0.15, darkness: 0.45, retro: 0.45, tech: 0.9, organic: -0.75, symmetry: 0.85, drama: 0.35, eastern: -0.5, tactile: 0.35, geometric: 0.95 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const bpBg = pal.isDark ? pal.bg : '#133B7C';
      const bpInk = ensureReadable('#F0F6FF', bpBg, { minLc: 75, minWcag: 7 });
      const bpLine = hexWithAlpha(bpInk, 0.34);
      const bpAccent = ensureReadable(pal.accent1, bpBg, { minLc: 58, minWcag: 4.5 });
      const leftW = innerW * 0.62 - 24;
      const rightW = innerW * 0.34 - 16;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, leftW, compact ? 58 : 56, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, rightW * 1.15, compact ? 92 : 96, 52);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${bpBg}; background-image:linear-gradient(${hexWithAlpha(bpInk, 0.14)} 1px, transparent 1px), linear-gradient(90deg, ${hexWithAlpha(bpInk, 0.14)} 1px, transparent 1px); background-size:24px 24px; z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} color:${bpInk};">
        <div class="cl-card" style="flex:1; border:2.5px solid ${bpInk}; display:grid; grid-template-columns:65% 35%; overflow:hidden;">
          <!-- Left 65% Coordinate Main Drawing Frame -->
          <div style="border-right:2px solid ${bpInk}; padding:${compact ? '20px 18px' : '22px 24px'}; display:flex; flex-direction:column; justify-content:space-between; position:relative;">
            <div class="mono" style="display:flex; justify-content:space-between; align-items:center; font-size:${compact ? 16 : 14}px; font-weight:800; border-bottom:1.5px dashed ${bpLine}; padding-bottom:8px;">
              <span>A-01 // ${escapeHtml(copy.brand)}</span>
              <span style="color:${bpAccent};">1:100</span>
            </div>
            <div style="margin:auto 0; padding:12px 0;">
              <div class="mono" style="font-size:13px; color:${bpAccent}; letter-spacing:0.14em; margin-bottom:10px;">+ SECTION ELEVATION</div>
              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${bpInk};">${heroHtml}</div>
            </div>
            <div class="mono" style="display:flex; justify-content:space-between; font-size:13px; color:${hexWithAlpha(bpInk, 0.78)}; border-top:1.5px solid ${bpLine}; padding-top:8px;">
              <span>X: 540mm</span>
              <span>${escapeHtml(copy.ctaPrimary)}</span>
            </div>
          </div>

          <!-- Right 35% Vertical Engineering Title-Block & Monumental Metric Column -->
          <div style="display:flex; flex-direction:column; justify-content:space-between; background:${hexWithAlpha('#071B3D', 0.34)};">
            <div class="mono" style="border-bottom:1.5px solid ${bpInk}; padding:12px 10px; font-size:${compact ? 14 : 13}px; font-weight:900; text-align:center; color:${bpAccent}; letter-spacing:0.08em;">
              ${escapeHtml(copy.tag)}
            </div>
            <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:14px 8px; border-bottom:1.5px solid ${bpInk}; text-align:center;">
              <span class="mono" style="font-size:12px; opacity:0.74; letter-spacing:0.12em; margin-bottom:6px;">METRIC</span>
              <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${bpAccent}; line-height:0.9;">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
            <div class="mono" style="padding:10px ${footRightPad(grid, 10)}px 10px 10px; font-size:12px; font-weight:800; display:flex; flex-direction:column; gap:4px; color:${hexWithAlpha(bpInk, 0.84)};">
              <span>REV. 2.2</span>
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(copy.footerRight)}</span>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 7. cyber-mech — v2.2 Refactored: Top-Left Chamfered Mech Metric Pod + Diagonal Crossbar + Bottom-Right Title Pod */
  {
    id: 'cyber-mech',
    name: '赛博机甲对角双舱 HUD',
    family: 'tech-retro',
    grammar: 'G2',
    topology: 'top-num',
    traits: { minimalism: -0.2, warmth: -0.3, saturation: 0.75, darkness: 0.85, retro: 0.15, tech: 1.0, organic: -0.9, symmetry: -0.4, drama: 0.95, eastern: -0.3, tactile: 0.45, geometric: 0.95 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const bgNight = '#0B0E17';
      const hudBg = pal.isDark ? pal.surface : '#141928';
      const hudInk = ensureReadable('#F4F8FF', hudBg, { minLc: 75, minWcag: 7 });
      const ac1 = ensureReadable(pal.accent1, hudBg, { minLc: 58, minWcag: 4.2 });
      const ac2 = ensureReadable(pal.accent2, bgNight, { minLc: 55, minWcag: 4.0 });
      const clipTL = 'clip-path: polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 26px 100%, 0 calc(100% - 26px));';
      const clipBR = 'clip-path: polygon(26px 0, 100% 0, 100% calc(100% - 26px), calc(100% - 26px) 100%, 0 100%, 0 26px);';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (spec.isWide ? 0.56 : 0.78), compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.54, compact ? 132 : 112, 66);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:${bgNight}; z-index:0;"></div>
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <line x1="0" y1="${h * 0.72}" x2="${w}" y2="${h * 0.28}" stroke="${ac2}" stroke-width="2.5" stroke-dasharray="10 8" stroke-opacity="0.7"/>
        <line x1="0" y1="${h * 0.75}" x2="${w}" y2="${h * 0.31}" stroke="${ac1}" stroke-width="1.2" stroke-opacity="0.45"/>
        <circle cx="${w * 0.50}" cy="${h * 0.50}" r="22" fill="none" stroke="${ac1}" stroke-width="2" stroke-opacity="0.65"/>
        <circle cx="${w * 0.50}" cy="${h * 0.50}" r="5" fill="${ac2}"/>
      </svg>
      <div style="${safeWrapStyle(grid)} justify-content:space-between; gap:16px;">
        <!-- Top-Left Chamfered Metric Pod -->
        <div style="align-self:flex-start; width:${spec.isWide ? '48%' : '76%'}; background:${ac1}; padding:3px; ${clipTL}">
          <div class="cl-card" style="background:${hudBg}; color:${hudInk}; padding:${compact ? '20px 22px' : '16px 24px'}; ${clipTL}">
            <div class="mono" style="display:flex; justify-content:space-between; font-size:${compact ? 16 : 14}px; font-weight:900; color:${ac2}; margin-bottom:6px;">
              <span>UNIT // ${escapeHtml(copy.brand)}</span>
              <span>SYS.01</span>
            </div>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ac1}; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>

        <!-- Bottom-Right Diagonal Title Pod -->
        <div style="align-self:flex-end; width:${spec.isWide ? '58%' : '82%'}; margin-right:${footRightPad(grid, 0)}px; background:${ac2}; padding:3px; ${clipBR}">
          <div class="cl-card" style="background:${hudBg}; color:${hudInk}; padding:${compact ? '22px 22px' : '18px 24px'}; ${clipBR}">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${hudInk};">${heroHtml}</div>
            <div class="mono" style="margin-top:12px; display:flex; justify-content:space-between; font-size:14px; font-weight:900; color:${ac1};">
              <span>${escapeHtml(copy.tag)}</span>
              <span>▶ ${escapeHtml(copy.ctaPrimary)}</span>
            </div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 8. bento-grid — v2.2 Upgraded: 4 Seed-Driven Asymmetric Bento Topologies (1+2 / 2+1 / L / Inverted-L) */
  {
    id: 'bento-grid',
    name: '苹果便当格多态 Bento 矩阵',
    family: 'silicon-minimal',
    grammar: 'G3',
    topology: 'quadrant-grid',
    traits: { minimalism: 0.7, warmth: 0.0, saturation: 0.25, darkness: -0.25, retro: -0.75, tech: 0.8, organic: -0.2, symmetry: 0.55, drama: 0.45, eastern: -0.2, tactile: 0.5, geometric: 0.85 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const rad = Math.max(18, Math.round(genome.radius ?? 22));
      const tileBg = pal.surface;
      const tileInk = pal.surfaceInk;
      const borderStyle = `1.5px solid ${hexWithAlpha(pal.ink, pal.isDark ? 0.18 : 0.12)}`;
      const shadow = pal.isDark ? '0 10px 28px rgba(0,0,0,0.32)' : `0 10px 26px ${pal.shadowKey}`;
      const variant = (genome.seed >>> 0) % 4; // 0: Left-Num/Right-Stack, 1: Top-Num/Bot-Split, 2: Right-Tall-Num/Left-Stack, 3: Top-Split/Bot-Wide-Title
      const hCls = typoTreat?.heroClass || '';

      const titleAvail = (variant === 0 || variant === 2 || spec.isWide) ? innerW * 0.54 : innerW - 44;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, titleAvail, compact ? 58 : 54, 38, copy.keyword);
      const numAvail = (variant === 0 || variant === 2) ? innerW * 0.38 : innerW * 0.58;
      const numSize = fitFontPx(copy.bigNum, numAvail, compact ? 116 : 104, 58);

      const titleTile = (gridArea) => `<div class="cl-card" style="grid-area:${gridArea}; background:${tileBg}; color:${tileInk}; border:${borderStyle}; border-radius:${rad}px; box-shadow:${shadow}; padding:20px; display:flex; flex-direction:column; justify-content:center;">
        <div class="cl-hero ${hCls}" style="font-size:${size}px;">${heroHtml}</div>
      </div>`;
      const numTile = (gridArea) => `<div class="cl-card" style="grid-area:${gridArea}; background:${pal.accent1}; color:${pal.onAccent1}; border-radius:${rad}px; box-shadow:${shadow}; padding:18px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
        <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900;">${renderBigNumHtml(copy.bigNum)}</div>
      </div>`;
      const ctaTile = (gridArea) => `<div class="cl-card" style="grid-area:${gridArea}; background:${pal.accent2}; color:${pal.onAccent2}; border-radius:${rad}px; box-shadow:${shadow}; padding:16px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
        <div style="font-size:${compact ? 24 : 20}px; font-weight:900; line-height:1.15;">${escapeHtml(copy.ctaPrimary)}</div>
      </div>`;

      let gridCss;
      if (variant === 0) {
        gridCss = `grid-template-columns: 0.85fr 1.15fr; grid-template-rows: 1.25fr 0.75fr; grid-template-areas: "num title" "num cta";`;
      } else if (variant === 1) {
        gridCss = `grid-template-columns: 1.35fr 0.65fr; grid-template-rows: 0.95fr 1.05fr; grid-template-areas: "num cta" "title title";`;
      } else if (variant === 2) {
        gridCss = `grid-template-columns: 1.18fr 0.82fr; grid-template-rows: 1.25fr 0.75fr; grid-template-areas: "title num" "cta num";`;
      } else {
        gridCss = `grid-template-columns: 0.72fr 1.28fr; grid-template-rows: 0.88fr 1.12fr; grid-template-areas: "cta num" "title title";`;
      }

      return `<div style="${safeWrapStyle(grid)} gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="cl-pill cl-surface" style="font-size:${compact ? 22 : 17}px; font-weight:900; padding:7px 16px; border-radius:999px; background:${tileBg}; color:${tileInk}; border:${borderStyle}; box-shadow:${shadow};">${escapeHtml(copy.brand)}</span>
          <span class="cl-pill mono" style="font-size:${compact ? 18 : 14}px; font-weight:900; padding:7px 15px; border-radius:999px; background:${pal.accent1}; color:${pal.onAccent1};">${escapeHtml(copy.tag)}</span>
        </div>

        <div style="flex:1; display:grid; ${gridCss} gap:12px;">
          ${titleTile('title')}
          ${numTile('num')}
          ${ctaTile('cta')}
        </div>

        ${compact ? '' : `<div style="padding-right:${footRightPad(grid, 6)}px; display:flex; justify-content:space-between; font-size:14px; font-weight:800; color:${pal.mutedInk};">
          <span>${escapeHtml(copy.footerLeft)}</span>
          <span class="mono">${escapeHtml(copy.footerRight)}</span>
        </div>`}
      </div>`;
    },
  },

  /* 9. carbon-frame — G1: Monumental Bleeding Code Metric Bursting Out of Luminous Frame */
  {
    id: 'carbon-frame',
    name: 'Carbon 巨数出血画框 · G1',
    family: 'silicon-minimal',
    grammar: 'G1',
    topology: 'top-title',
    traits: { minimalism: 0.55, warmth: 0.1, saturation: 0.55, darkness: 0.15, retro: -0.65, tech: 0.85, organic: 0.1, symmetry: 0.45, drama: 0.65, eastern: -0.35, tactile: 0.45, geometric: 0.55 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const winBg = '#141722';
      const winInk = '#F5F7FA';
      const hi1 = ensureReadable(pal.accent1, winBg, { minLc: 60, minWcag: 4.5 });
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 56, compact ? 66 : 56, 42, copy.keyword);
      const bleedNum = Math.round(Math.min(w * 0.60, h * 0.44));
      const hCls = typoTreat?.heroClass || '';

      return `<div style="position:absolute; inset:0; background:linear-gradient(135deg, ${pal.accent1} 0%, ${pal.accent2} 52%, ${pal.accent3} 100%); z-index:0;"></div>
      <div style="${safeWrapStyle(grid)} justify-content:center;">
        <div class="cl-card" style="flex:1; background:${winBg}; color:${winInk}; border-radius:20px; border:1px solid rgba(255,255,255,0.18); box-shadow:0 26px 60px rgba(0,0,0,0.44); overflow:hidden; display:flex; flex-direction:column; justify-content:space-between; position:relative;">
          <div style="padding:14px 20px; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; align-items:center; justify-content:space-between;">
            <div style="display:flex; gap:8px;">
              <span style="width:12px; height:12px; border-radius:50%; background:#FF5F56;"></span>
              <span style="width:12px; height:12px; border-radius:50%; background:#FFBD2E;"></span>
              <span style="width:12px; height:12px; border-radius:50%; background:#27C93F;"></span>
            </div>
            <span class="mono" style="font-size:${compact ? 18 : 14}px; font-weight:800; color:rgba(255,255,255,0.78);">${escapeHtml(copy.brand)}</span>
          </div>

          <div style="padding:26px 26px 0; z-index:5;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${winInk};">${heroHtml}</div>
          </div>

          <div style="margin-top:auto; margin-right:-28px; margin-bottom:-18px; text-align:right; pointer-events:none;">
            <div class="cl-big-num mono" style="font-size:${bleedNum}px; font-weight:900; line-height:0.78; color:${hi1}; white-space:nowrap;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 10. shadcn-mono — v2.2 Refactored: Bottom-Heavy Minimalist Gallery (Top 56% Airy Index / Bottom 44% Dual-Column Split) */
  {
    id: 'shadcn-mono',
    name: 'Shadcn 压底留白双栏画廊',
    family: 'silicon-minimal',
    grammar: 'G3',
    topology: 'side-split',
    traits: { minimalism: 0.94, warmth: -0.25, saturation: -0.75, darkness: 0.0, retro: -0.8, tech: 0.85, organic: -0.7, symmetry: 0.65, drama: 0.1, eastern: -0.1, tactile: -0.2, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const lineCol = hexWithAlpha(pal.ink, 0.22);
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * 0.56 - 24, compact ? 54 : 54, 38, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.36, compact ? 104 : 98, 54);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} justify-content:space-between;">
        <!-- Top 56% Ultra-Airy Minimalist Gallery Field with Index Hairlines -->
        <div style="flex:1.15; display:flex; flex-direction:column; justify-content:space-between; padding-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid ${lineCol}; padding-bottom:10px;">
            <span class="mono" style="font-size:${compact ? 19 : 15}px; font-weight:900; color:${pal.ink};">${escapeHtml(copy.brand)}</span>
            <span class="mono" style="font-size:${compact ? 15 : 13}px; font-weight:800; padding:3px 12px; border:1.5px solid ${lineCol}; border-radius:999px; color:${pal.mutedInk};">${escapeHtml(copy.tag)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:flex-end;">
            <span class="mono" style="font-size:13px; color:${pal.mutedInk}; letter-spacing:0.14em;">INDEX // 01 — 02</span>
            <span style="width:14px; height:14px; border-radius:50%; background:${pal.accent1}; border:1.5px solid ${pal.ink};"></span>
          </div>
        </div>

        <!-- Bottom 44% Grounded Side-by-Side Dual-Column Gallery Dock -->
        <div class="cl-card" style="flex:0.95; background:${pal.surface}; color:${pal.surfaceInk}; border:1.5px solid ${lineCol}; border-radius:14px; display:grid; grid-template-columns:1.28fr 0.72fr; overflow:hidden;">
          <div style="padding:${compact ? '22px 18px' : '22px 26px'}; border-right:1.5px solid ${lineCol}; display:flex; flex-direction:column; justify-content:center;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; letter-spacing:-0.03em; color:${pal.surfaceInk};">${heroHtml}</div>
          </div>
          <div style="padding:18px ${footRightPad(grid, 14)}px 18px 14px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; background:${pal.surfaceAlt};">
            <span class="mono" style="font-size:12px; color:${pal.surfaceMutedInk}; letter-spacing:0.12em; margin-bottom:6px;">DATA</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${pal.surfaceInk};">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },

  /* 11. excalidraw-board — G5: Pressure-Stroke Pen Frame + Authentic Diagonal Hachure Fill */
  {
    id: 'excalidraw-board',
    name: 'Excalidraw 手绘排线白板',
    family: 'silicon-minimal',
    grammar: 'G5',
    topology: 'top-title',
    traits: { minimalism: 0.3, warmth: 0.25, saturation: 0.2, darkness: -0.65, retro: 0.1, tech: 0.35, organic: 1.0, symmetry: -0.45, drama: 0.35, eastern: 0.0, tactile: 0.85, geometric: 0.2 },
    render({ grid, pal, copy, genome, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const boxD = doublePressureRect(10, 10, 480, 320, 3.6, { seed: genome.seed });
      const hachureBoxD = doublePressureRect(6, 6, 268, 138, 3.2, { seed: genome.seed + 19 });
      const hachureD = roughHachureLines(12, 12, 256, 126, { seed: genome.seed + 31, gap: 11, roughness: 1.0 });
      const underD = doublePressureLine(16, 12, 224, 10, 4.0, { seed: genome.seed + 7 });

      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 56, compact ? 66 : 56, 44, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.56, compact ? 132 : 96, 66);
      const hCls = typoTreat?.heroClass || '';
      const handFont = '"LXGW WenKai", "Smiley Sans", "Source Han Sans CN", sans-serif';

      return `<div style="${safeWrapStyle(grid)} font-family:${handFont}; gap:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:${compact ? 26 : 19}px; font-weight:900; color:${pal.ink}; border-bottom:3px dashed ${pal.ink}; padding-bottom:2px;">${escapeHtml(copy.brand)}</span>
          <span style="background:${pal.accent1}; color:${pal.onAccent1}; padding:6px 16px; border:2.5px solid ${pal.ink}; border-radius:4px; transform:rotate(2.2deg); font-size:${compact ? 20 : 15}px; font-weight:900;">${escapeHtml(copy.tag)}</span>
        </div>

        <div class="cl-card" style="flex:1; position:relative; padding:${spec.isWide ? '26px 32px' : '30px 26px'}; display:flex; align-items:center;">
          <svg viewBox="0 0 500 340" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:0;">
            <rect x="14" y="14" width="472" height="312" rx="14" fill="${pal.surface}" fill-opacity="0.95"/>
            <path d="${boxD}" fill="${pal.ink}"/>
          </svg>
          <div style="position:relative; z-index:2; width:100%; display:grid; grid-template-columns:${spec.isWide ? '1.2fr 0.8fr' : '1fr'}; gap:24px; align-items:center;">
            <div>
              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; font-family:${handFont};">${heroHtml}</div>
              <svg viewBox="0 0 240 20" style="width:220px; height:18px; margin-top:10px; display:block;">
                <path d="${underD}" fill="${pal.accent1}"/>
              </svg>
            </div>
            <div style="position:relative; padding:22px 18px; transform:rotate(-2deg); text-align:center; display:flex; align-items:center; justify-content:center; min-height:${compact ? 168 : 138}px;">
              <svg viewBox="0 0 280 150" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:0;">
                <path d="${hachureD}" stroke="${pal.accent1}" stroke-width="4.8" stroke-linecap="round" opacity="0.38" fill="none"/>
                <path d="${hachureBoxD}" fill="${pal.ink}"/>
              </svg>
              <div class="cl-big-num mono" style="position:relative; z-index:2; font-size:${numSize}px; font-weight:900; color:${pal.surfaceInk}; text-shadow:0 0 8px ${pal.surface}, 0 0 3px ${pal.surface};">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
          </div>
        </div>

        ${compact ? '' : `<div style="padding-right:${footRightPad(grid, 6)}px; display:flex; justify-content:space-between; font-size:15px; font-weight:800; color:${pal.mutedInk};">
          <span>${escapeHtml(copy.footerLeft)}</span>
          <span class="mono">${escapeHtml(copy.footerRight)}</span>
        </div>`}
      </div>`;
    },
  },

  /* 12. braun-rams — G5: Restrained Dieter Rams Orange Dot + Crisp palt Tracking */
  {
    id: 'braun-rams',
    name: '博朗 Dieter Rams 精工面板',
    family: 'hardware',
    grammar: 'G5',
    topology: 'top-title',
    traits: { minimalism: 0.75, warmth: 0.1, saturation: -0.15, darkness: -0.45, retro: 0.6, tech: 0.65, organic: -0.65, symmetry: 0.9, drama: 0.15, eastern: 0.05, tactile: 0.95, geometric: 0.9 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const chassis = pal.isDark ? pal.surface : '#EAEAE4';
      const ink = ensureReadable('#1B1B1A', chassis, { minLc: 75, minWcag: 7 });
      const orangeDot = '#E54B23';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 56, compact ? 64 : 54, 42, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.52, compact ? 132 : 98, 66);
      const hCls = typoTreat?.heroClass || '';

      const holes = [];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 11; c++) {
          holes.push(`<circle cx="${10 + c * 11}" cy="${10 + r * 11}" r="2.6" fill="${ink}" fill-opacity="0.72"/>`);
        }
      }

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; background:${chassis}; color:${ink}; border-radius:20px; border:2px solid ${hexWithAlpha(ink, 0.22)}; box-shadow:0 18px 40px ${pal.shadowKey}, inset 0 2px 0 rgba(255,255,255,0.75); padding:${spec.isWide ? '24px 30px' : '28px 24px'}; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid ${hexWithAlpha(ink, 0.22)}; padding-bottom:14px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="width:14px; height:14px; border-radius:50%; background:${orangeDot};"></span>
              <span class="mono" style="font-size:${compact ? 22 : 17}px; font-weight:900; letter-spacing:0.03em;">${escapeHtml(copy.brand)}</span>
            </div>
            <svg width="130" height="62" viewBox="0 0 130 62">${holes.join('')}</svg>
          </div>

          <div style="display:grid; grid-template-columns:${spec.isWide ? '1.3fr 0.7fr' : '1fr'}; gap:24px; align-items:center; margin:auto 0;">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${ink};">${heroHtml}</div>
            <div style="display:flex; align-items:center; justify-content:${spec.isWide ? 'flex-end' : 'flex-start'}; gap:20px; border-top:${spec.isWide ? 'none' : `1.5px solid ${hexWithAlpha(ink, 0.18)}`}; padding-top:${spec.isWide ? '0' : '20px'};">
              <span style="width:34px; height:34px; border-radius:50%; background:${orangeDot}; box-shadow:inset 0 2px 4px rgba(255,255,255,0.45), 0 3px 6px rgba(0,0,0,0.18); flex-shrink:0;"></span>
              <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; color:${ink};">${renderBigNumHtml(copy.bigNum)}</div>
            </div>
          </div>

          ${compact ? '' : `<div class="mono" style="border-top:1.5px solid ${hexWithAlpha(ink, 0.22)}; padding-top:10px; padding-right:${footRightPad(grid, 0)}px; display:flex; justify-content:space-between; font-size:13px; font-weight:800;">
            <span>${escapeHtml(copy.footerLeft)}</span>
            <span>${escapeHtml(copy.tag)}</span>
          </div>`}
        </div>
      </div>`;
    },
  },

  /* 13. split-flap — G5: Airport Mechanical Split-Flap Departure Totem */
  {
    id: 'split-flap',
    name: '机场机械翻页指示牌',
    family: 'hardware',
    grammar: 'G5',
    topology: 'top-num',
    traits: { minimalism: 0.2, warmth: 0.15, saturation: 0.15, darkness: 0.85, retro: 0.85, tech: 0.55, organic: -0.75, symmetry: 0.8, drama: 0.55, eastern: -0.4, tactile: 0.9, geometric: 0.85 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const boardBg = '#141518';
      const tileBg = '#24262C';
      const hi = ensureReadable(pal.accent1, tileBg, { minLc: 60, minWcag: 4.5 });
      const chars = String(copy.bigNum).slice(0, 6).split('');
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW - 56, compact ? 62 : 54, 40, copy.keyword);
      const hCls = typoTreat?.heroClass || '';

      const flapTile = (ch) => `
        <div class="mono" style="position:relative; min-width:${compact ? 68 : 54}px; padding:12px 14px; background:${tileBg}; color:${hi}; border-radius:8px; border:1.5px solid #090A0C; box-shadow:0 5px 0 #090A0C; font-size:${compact ? 78 : 58}px; font-weight:900; line-height:0.95; text-align:center;">
          ${escapeHtml(ch)}
          <span style="position:absolute; left:0; right:0; top:50%; height:2px; background:rgba(0,0,0,0.68);"></span>
        </div>`;

      return `<div style="${safeWrapStyle(grid)}">
        <div class="cl-card" style="flex:1; background:${boardBg}; color:#F4F4F0; border-radius:16px; border:3px solid #2E3138; padding:${spec.isWide ? '24px 28px' : '28px 22px'}; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 20px 44px rgba(0,0,0,0.4);">
          <div class="mono" style="display:flex; justify-content:space-between; align-items:center; font-size:${compact ? 20 : 15}px; font-weight:900; color:${hi}; letter-spacing:0.06em;">
            <span>${escapeHtml(copy.brand)}</span>
            <span style="background:${hi}; color:#141414; padding:4px 10px; border-radius:4px;">${escapeHtml(copy.tag)}</span>
          </div>

          <div style="display:flex; flex-direction:column; gap:22px; margin:auto 0;">
            <div class="cl-big-num" style="display:flex; gap:10px; flex-wrap:wrap; justify-content:${spec.isWide ? 'flex-start' : 'center'};">
              ${copy._ctx && copy._ctx.focalMode !== 'metric'
                ? `<div class="mono" style="position:relative; padding:14px 24px; background:${tileBg}; color:${hi}; border-radius:10px; border:1.5px solid #090A0C; box-shadow:0 5px 0 #090A0C; font-size:${compact ? 84 : 66}px; font-weight:900; line-height:0.95; display:inline-flex; align-items:center; justify-content:center;">
                    ${renderBigNumHtml(copy.bigNum)}
                    <span style="position:absolute; left:0; right:0; top:50%; height:2px; background:rgba(0,0,0,0.45); pointer-events:none;"></span>
                  </div>`
                : chars.map((c) => flapTile(c)).join('')}
            </div>
            <div style="background:${tileBg}; border-radius:10px; padding:20px; border:1.5px solid #0B0C0E;">
              <div class="cl-hero ${hCls}" style="font-size:${size}px; color:#FFFFFF;">${heroHtml}</div>
            </div>
          </div>

          ${compact ? '' : `<div class="mono" style="padding-right:${footRightPad(grid, 0)}px; display:flex; justify-content:space-between; font-size:13px; color:#A1A6B3; border-top:1px solid #2E3138; padding-top:10px;">
            <span>GATE 01 · ${escapeHtml(copy.footerLeft)}</span>
            <span>${escapeHtml(copy.badge)}</span>
          </div>`}
        </div>
      </div>`;
    },
  },

  /* 14. metro-map — v2.2 Refactored: Left 36% Vertical Subway Rail + Giant Interchange Roundel + Right 64% Station Board */
  {
    id: 'metro-map',
    name: '地铁竖轨换乘双栏导视',
    family: 'hardware',
    grammar: 'G6',
    topology: 'side-split',
    traits: { minimalism: 0.4, warmth: 0.0, saturation: 0.55, darkness: -0.45, retro: 0.25, tech: 0.5, organic: -0.45, symmetry: 0.35, drama: 0.55, eastern: 0.15, tactile: 0.15, geometric: 0.95 },
    render({ grid, pal, copy, typoTreat }) {
      const { w, h, innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const railW = Math.round(innerW * 0.36);
      const rightW = innerW - railW - 18;
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, rightW - 24, compact ? 58 : 56, 38, copy.keyword);
      const roundelD = Math.min(railW - 4, compact ? 156 : 162);
      const numSize = fitFontPx(copy.bigNum, roundelD * 0.78, compact ? 64 : 68, 42);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid)} flex-direction:row; gap:18px; align-items:stretch;">
        <!-- Left 36% Vertical Transit Spine & Interchange Hub Roundel -->
        <div style="width:${railW}px; position:relative; display:flex; flex-direction:column; justify-content:space-between; align-items:center; padding:8px 0;">
          <svg viewBox="0 0 180 640" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:0;">
            <line x1="76" y1="0" x2="76" y2="640" stroke="${pal.accent1}" stroke-width="14"/>
            <line x1="104" y1="0" x2="104" y2="390" stroke="${pal.accent2}" stroke-width="10"/>
            <path d="M 104 390 L 148 440 V 640" stroke="${pal.accent2}" stroke-width="10" stroke-linejoin="round" fill="none"/>
            <circle cx="76" cy="84" r="11" fill="${pal.surface}" stroke="${pal.ink}" stroke-width="5"/>
            <circle cx="104" cy="180" r="9" fill="${pal.surface}" stroke="${pal.ink}" stroke-width="4.5"/>
            <circle cx="76" cy="548" r="11" fill="${pal.surface}" stroke="${pal.ink}" stroke-width="5"/>
          </svg>
          <span class="mono" style="position:relative; z-index:5; background:${pal.ink}; color:${pal.bg}; padding:5px 12px; border-radius:6px; font-size:15px; font-weight:900;">LINE 01</span>
          <div class="cl-card" style="position:relative; z-index:8; width:${roundelD}px; height:${roundelD}px; border-radius:50%; background:${pal.accent1}; color:${pal.onAccent1}; border:6px solid ${pal.ink}; box-shadow:6px 6px 0 ${pal.ink}; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;">
            <span class="mono" style="font-size:12px; font-weight:900; letter-spacing:0.12em;">HUB</span>
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.9;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
          <span class="mono" style="position:relative; z-index:5; background:${pal.surface}; color:${pal.surfaceInk}; border:2.5px solid ${pal.ink}; padding:4px 10px; border-radius:6px; font-size:14px; font-weight:900;">${escapeHtml(copy.tag)}</span>
        </div>

        <!-- Right 64% Subway Station Information Board -->
        <div class="cl-card" style="flex:1; background:${pal.surface}; color:${pal.surfaceInk}; border:3.5px solid ${pal.ink}; border-radius:16px; box-shadow:7px 7px 0 ${pal.ink}; padding:${compact ? '22px 18px' : '24px 24px'}; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:8px; border-bottom:3px solid ${pal.ink}; padding-bottom:10px;">
            <span style="width:14px; height:14px; border-radius:50%; background:${pal.accent2}; border:2px solid ${pal.ink}; flex-shrink:0;"></span>
            <span class="mono" style="font-size:${compact ? 18 : 16}px; font-weight:900; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(copy.brand)}</span>
          </div>
          <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${pal.surfaceInk}; margin:auto 0;">${heroHtml}</div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding-right:${footRightPad(grid, 0)}px; border-top:2px solid ${hexWithAlpha(pal.ink, 0.25)}; padding-top:10px;">
            <span style="background:${pal.accent3}; color:${pal.onAccent3}; border:2px solid ${pal.ink}; border-radius:8px; padding:5px 12px; font-size:${compact ? 17 : 15}px; font-weight:900;">${escapeHtml(copy.ctaPrimary)}</span>
            <span class="mono" style="font-size:13px; font-weight:900; color:${pal.surfaceMutedInk};">EXIT A →</span>
          </div>
        </div>
      </div>`;
    },
  },

  /* 15. vhs-sleeve — v2.2 Refactored: Obi-Band VHS Jacket (Top Rainbow Band + Wide Black Waist Headline + Bottom-Right Deck Label Metric) */
  {
    id: 'vhs-sleeve',
    name: '80年代 VHS 彩虹腰封盒套',
    family: 'hardware',
    grammar: 'G2',
    topology: 'collage-slant',
    traits: { minimalism: 0.05, warmth: 0.45, saturation: 0.72, darkness: 0.2, retro: 1.0, tech: 0.25, organic: -0.3, symmetry: 0.1, drama: 0.75, eastern: -0.2, tactile: 0.75, geometric: 0.8 },
    render({ grid, pal, copy, typoTreat }) {
      const { innerW, spec } = grid;
      const compact = isCompactAspect(spec);
      const obiBg = '#121318';
      const obiInk = '#FAF8F2';
      const { html: heroHtml, size } = fitPunchHeadline(copy.title, innerW * (spec.isWide ? 0.62 : 0.78), compact ? 60 : 54, 40, copy.keyword);
      const numSize = fitFontPx(copy.bigNum, innerW * 0.42, compact ? 108 : 96, 58);
      const hCls = typoTreat?.heroClass || '';

      return `<div style="${safeWrapStyle(grid, 'padding-left:0; padding-right:0;')} justify-content:space-between; gap:0;">
        <!-- Top Full-Bleed VHS Rainbow Tri-Stripe -->
        <div style="width:100%;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0 ${grid.pad.left}px 10px;">
            <span class="mono" style="font-size:${compact ? 22 : 18}px; font-weight:900; color:${pal.ink};">VHS · ${escapeHtml(copy.brand)}</span>
            <span class="mono" style="border:2.5px solid ${pal.ink}; padding:3px 10px; font-size:15px; font-weight:900; color:${pal.ink};">HI-FI E-180</span>
          </div>
          <div style="height:${compact ? 42 : 30}px; display:flex; flex-direction:column; border-top:3px solid ${pal.ink}; border-bottom:3px solid ${pal.ink};">
            <div style="flex:1; background:${pal.accent1};"></div>
            <div style="flex:1; background:${pal.accent2};"></div>
            <div style="flex:1; background:${pal.accent3};"></div>
          </div>
        </div>

        <!-- Middle Full-Bleed Wide Black Obi Waist Band Locking Left-Aligned Headline -->
        <div class="cl-card" style="width:100%; background:${obiBg}; color:${obiInk}; border-top:4px solid ${pal.accent1}; border-bottom:4px solid ${pal.accent2}; padding:${compact ? '28px 28px' : '22px 34px'}; box-shadow:0 14px 32px rgba(0,0,0,0.28);">
          <div style="max-width:${spec.isWide ? '64%' : '82%'};">
            <div class="cl-hero ${hCls}" style="font-size:${size}px; color:${obiInk};">${heroHtml}</div>
          </div>
        </div>

        <!-- Bottom Cassette Deck Label (Left Tape Reel Spec / Right High-Contrast Metric Box — Diagonal Balance!) -->
        <div style="padding:0 ${footRightPad(grid, grid.pad.right)}px 0 ${grid.pad.left}px; display:flex; justify-content:space-between; align-items:flex-end; gap:14px;">
          <div class="mono" style="font-size:${compact ? 16 : 14}px; font-weight:900; color:${pal.mutedInk}; display:flex; flex-direction:column; gap:4px;">
            <span>SP // STEREO</span>
            <span style="color:${pal.ink};">▶ ${escapeHtml(copy.ctaPrimary)}</span>
          </div>
          <div style="background:${pal.accent1}; color:${pal.onAccent1}; border:3.5px solid ${pal.ink}; box-shadow:6px 6px 0 ${pal.ink}; padding:${compact ? '14px 22px' : '10px 20px'}; transform:rotate(-2deg);">
            <div class="cl-big-num mono" style="font-size:${numSize}px; font-weight:900; line-height:0.86;">${renderBigNumHtml(copy.bigNum)}</div>
          </div>
        </div>
      </div>`;
    },
  },
];
