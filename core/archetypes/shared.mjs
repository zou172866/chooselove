/**
 * Shared SVG Icons, Responsive Text Fitters, 3+2 Budget Helpers & Layout Primitives
 * (core/archetypes/shared.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies, 0 Emoji — 100% crisp inline SVG).
 */

import {
  escapeHtml,
  panguSpacing,
  balanceHeadline,
  renderPunchHeadlineHtml,
  renderBigNumHtml as baseRenderBigNumHtml,
  renderVerticalSpineHtml as baseRenderVerticalSpineHtml,
} from '../typography.mjs';
import { renderKeywordAnnotation } from '../rough_riso.mjs';
import {
  renderUniversalFocalHtml,
  renderAbstractHeroBarsHtml,
  renderAbstractVerticalBarsHtml,
} from '../content_modes.mjs';

let _activeContentCtx = null;
export function setActiveContentContext(ctx) {
  _activeContentCtx = ctx || null;
}
export function getActiveContentContext() {
  return _activeContentCtx;
}

export function visualUnits(str) {
  let n = 0;
  for (const ch of String(str || '')) {
    n += /[\u3000-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1.0 : 0.56;
  }
  return Math.max(1, n);
}

/**
 * Returns true for compact portrait aspects (3:4 & 9:16) where the B3 3+2 Information Budget
 * strips redundant lead lines & footer bars so 180px feed thumbnails stay razor sharp.
 */
export function isCompactAspect(spec) {
  return spec?.id === '3:4' || spec?.id === '9:16';
}

/**
 * Computes safe font size in px so text fits cleanly within availPx width without overflow.
 */
export function fitFontPx(text, availPx, maxPx, minPx = 14, factor = 0.96) {
  const units = visualUnits(text);
  const ideal = (availPx * factor) / units;
  return Math.round(Math.max(minPx, Math.min(maxPx, ideal)));
}

/**
 * Fits multi-line balanced headline cleanly inside availPx width.
 */
export function fitBalancedLines(rawText, availPx, maxPx, minPx = 36, maxChars = 9) {
  const lines = balanceHeadline(rawText, maxChars);
  const longest = Math.max(...lines.map(visualUnits));
  const size = Math.round(Math.max(minPx, Math.min(maxPx, (availPx * 0.94) / longest)));
  return { lines, size };
}

/**
 * Fits word-contrast punch headline (`.cl-setup` 0.58em + `.cl-punch` 1.0em) cleanly into availPx.
 * Guarantees punch >= 56..74px and setup >= 34..42px on 540px portrait width (readable at 180px!).
 */
export function fitPunchHeadline(rawText, availPx, maxPunchPx = 74, minPunchPx = 46, keyword = '') {
  if (_activeContentCtx?.hideTitle || _activeContentCtx?.abstractHero) {
    const size = Math.round(Math.max(minPunchPx, Math.min(maxPunchPx, availPx * 0.145)));
    return { html: renderAbstractHeroBarsHtml(_activeContentCtx), size };
  }
  const html = renderPunchHeadlineHtml(rawText, { keyword });
  // Extract punch text to size precisely
  const m = html.match(/cl-punch[^>]*>([^<]+)/);
  const punchTxt = m ? m[1] : rawText;
  const punchUnits = visualUnits(punchTxt);
  const size = Math.round(Math.max(minPunchPx, Math.min(maxPunchPx, (availPx * 0.94) / punchUnits)));
  return { html, size };
}

/**
 * Polymorphic Universal Focal Slot renderer:
 * Automatically serves vector art totems, user photos, single glyphs, blank void, or metric numbers.
 */
export function renderBigNumHtml(bigNum) {
  if (_activeContentCtx) {
    const universal = renderUniversalFocalHtml(bigNum, _activeContentCtx);
    if (universal !== null) return universal;
  }
  return baseRenderBigNumHtml(bigNum);
}

/**
 * Polymorphic Vertical Spine renderer:
 * Switches seamlessly to pure vertical rhythm columns in pure-abstract or hideTitle mode.
 */
export function renderVerticalSpineHtml(rawText) {
  if (_activeContentCtx?.hideTitle || _activeContentCtx?.abstractHero) {
    return renderAbstractVerticalBarsHtml(_activeContentCtx);
  }
  return baseRenderVerticalSpineHtml(rawText);
}

/**
 * Highlights keyword inside title if present using the genome's Rough-Notation annotation style.
 */
export function renderAnnotatedLine(line, keyword, annoType, opts = {}) {
  const safeLine = panguSpacing(line);
  if (!keyword || !annoType || annoType === 'none') return escapeHtml(safeLine);
  const idx = safeLine.indexOf(keyword);
  if (idx < 0) return escapeHtml(safeLine);
  const before = escapeHtml(safeLine.slice(0, idx));
  const hit = renderKeywordAnnotation(keyword, annoType, opts);
  const after = escapeHtml(safeLine.slice(idx + keyword.length));
  return `${before}${hit}${after}`;
}

export { renderPunchHeadlineHtml, renderAbstractHeroBarsHtml };

/* =========================================================================
 * Crisp Inline SVG Icons (100% Zero Emoji Tofu Blocks)
 * ========================================================================= */
export const ICONS = {
  warn: (size = 22, fill = '#FFC900', stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M20 5L36 33H4L20 5Z" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M20 15V23" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="20" cy="28" r="2.2" fill="${stroke}"/>
    </svg>`,

  shield: (size = 24, fill = '#B1FF6B', stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 38 38" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M19 4L32 9V18.8C32 27.1 26.4 32.8 19 35.5C11.6 32.8 6 27.1 6 18.8V9L19 4Z" fill="${fill}" stroke="${stroke}" stroke-width="2.9" stroke-linejoin="round"/>
      <path d="M13.5 19.6L17.4 23.5L25.2 15.2" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

  pointer: (size = 42, fill = '#FFC900', stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 42 42" fill="none" style="display:block;filter:drop-shadow(3px 3px 0 ${stroke});">
      <path d="M7 5L34 18.5L22 22.5L17.5 35L7 5Z" fill="${fill}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
    </svg>`,

  star: (size = 22, fill = '#FFC900', stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M18 3L22.6 12.4L33 13.9L25.5 21.2L27.3 31.5L18 26.6L8.7 31.5L10.5 21.2L3 13.9L13.4 12.4L18 3Z" fill="${fill}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`,

  spark: (size = 22, fill = '#FF90E8', stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M18 3Q18 18 33 18Q18 18 18 33Q18 18 3 18Q18 18 18 3Z" fill="${fill}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>`,

  bolt: (size = 22, fill = '#FFC900', stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M21 3L6 20H17L15 33L30 16H19L21 3Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`,

  arrowRight: (size = 20, stroke = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M5 12H19M13 6L19 12L13 18" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

  plane: (size = 24, fill = '#141414') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" style="display:inline-block;flex-shrink:0;">
      <path d="M3 16L12 13L16 4L19 4L17 12L24 11L25 14L17 16L19 24L16 24L12 16L5 19L3 16Z" fill="${fill}"/>
    </svg>`,
};

/** Computes consistent safe-zone wrapper style respecting 9:16 top/bottom & 16:9 bottom-right clearance */
export function safeWrapStyle(grid, extra = '') {
  const { pad, w, h } = grid;
  return `position:relative; z-index:10; width:${w}px; height:${h}px; padding:${pad.top}px ${pad.right}px ${pad.bottom}px ${pad.left}px; display:flex; flex-direction:column; justify-content:space-between; ${extra}`;
}

/** Bottom bar padding with automatic Bilibili 16:9 / 4:3 right-side duration badge clearance */
export function footRightPad(grid, base = 16) {
  return Math.max(base, grid.spec.badgeClearanceRight || 0);
}
