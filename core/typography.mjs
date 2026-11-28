/**
 * ChooseLove v1.0 Typography & CJK Micro-Craft Layout Engine (core/typography.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - 6 Free-Commercial Open-Source Font Personalities (100% SIL OFL / Apache 2.0)
 *    Strictly NO proprietary fonts & NO CJK fake bold/italic (`font-synthesis: none`).
 *  - Clean Pangu optical spacing (CJK <-> Latin/Digits, never doubles up spaces)
 *  - 5 Programmatic High-Tension Chinese Typography Techniques (B3):
 *      1. Word-level weight contrast (.cl-setup small/tight + .cl-punch huge/black)
 *      2. Giant number micro-craft (negative tracking + raised smaller %/+ unit .cl-pct)
 *      3. East Asian vertical book spine (.cl-tate + tate-chu-yoko .tcy)
 *      4. Cross-family pairing (.cl-pair: Source Han Serif Light setup + Smiley Sans Black punch)
 *      5. Manual hanging opening punctuation ([data-open-punct] margin-left: -0.5em)
 */

export const FONT_PERSONALITIES = [
  {
    id: 'source-sans',
    name: '思源黑体 · 硬核力量',
    shortName: '思源黑体',
    family: '"Source Han Sans CN", "Noto Sans SC", "PingFang SC", sans-serif',
    monoFamily: '"Geist Mono", "Source Han Sans CN", "Noto Sans SC", monospace',
    weightHero: 900,
    letterSpacing: '-0.015em',
    lineHeight: 1.04,
    traits: { minimalism: 0.2, retro: -0.1, tech: 0.45, organic: -0.35, eastern: 0.0, geometric: 0.35 },
  },
  {
    id: 'source-serif',
    name: '思源宋体 · 人文书刊',
    shortName: '思源宋体',
    family: '"Source Han Serif CN", "Noto Serif SC", "Songti SC", serif',
    monoFamily: '"Geist Mono", "Source Han Serif CN", serif',
    weightHero: 900,
    letterSpacing: '0.015em',
    lineHeight: 1.12,
    traits: { minimalism: 0.55, retro: 0.45, tech: -0.55, organic: 0.25, eastern: 0.75, geometric: -0.2 },
  },
  {
    id: 'smiley-sans',
    name: '得意黑 · 国潮海报',
    shortName: '得意黑',
    family: '"Smiley Sans", "Source Han Sans CN", "Noto Sans SC", sans-serif',
    monoFamily: '"Geist Mono", "Smiley Sans", monospace',
    weightHero: 900,
    letterSpacing: '0.005em',
    lineHeight: 1.04,
    // Strictly NO italicBias (ban fake CJK italic; motion comes from card rotation!)
    traits: { minimalism: -0.15, retro: 0.25, tech: 0.15, organic: 0.15, eastern: 0.3, geometric: 0.25 },
  },
  {
    id: 'lxgw-wenkai',
    name: '霞鹜文楷 · 温润文艺',
    shortName: '霞鹜文楷',
    family: '"LXGW WenKai", "Source Han Sans CN", "Noto Sans SC", sans-serif',
    monoFamily: '"Maple Mono CN", "Geist Mono", monospace',
    weightHero: 700,
    letterSpacing: '0.025em',
    lineHeight: 1.16,
    traits: { minimalism: 0.45, retro: 0.2, tech: -0.65, organic: 0.8, eastern: 0.85, geometric: -0.5 },
  },
  {
    id: 'maple-mono',
    name: 'Maple Mono CN · 圆润极客',
    shortName: 'Maple Mono',
    family: '"Maple Mono CN", "Geist Mono", "Source Han Sans CN", "Noto Sans SC", monospace',
    monoFamily: '"Maple Mono CN", "Geist Mono", monospace',
    weightHero: 800,
    letterSpacing: '-0.015em',
    lineHeight: 1.1,
    traits: { minimalism: 0.1, retro: 0.2, tech: 0.75, organic: 0.1, eastern: -0.1, geometric: 0.45 },
  },
  {
    id: 'geist-mono',
    name: 'Geist Mono · 工程终端',
    shortName: 'Geist Mono',
    family: '"Geist Mono", "Source Han Sans CN", "Noto Sans SC", monospace',
    monoFamily: '"Geist Mono", "Source Han Sans CN", monospace',
    weightHero: 900,
    letterSpacing: '-0.02em',
    lineHeight: 1.06,
    traits: { minimalism: 0.35, retro: 0.15, tech: 0.9, organic: -0.6, eastern: -0.35, geometric: 0.7 },
  },
];

export const FONT_MAP = new Map(FONT_PERSONALITIES.map((f) => [f.id, f]));
const CUSTOM_FONT_MAP = new Map();

export const TYPO_MODES = [
  { id: 'classic-horizontal', name: '经典横排', traits: { symmetry: 0.3, drama: 0.1, eastern: 0.0 } },
  { id: 'editorial-pair', name: '宋黑异族轻重配对', traits: { symmetry: 0.2, drama: 0.55, eastern: 0.45 } },
  { id: 'vertical-east-asian', name: '东亚竖排配巨数', traits: { symmetry: 0.2, drama: 0.35, eastern: 0.9 } },
  { id: 'outline-echo', name: '空心描边重影', traits: { symmetry: -0.1, drama: 0.8, eastern: -0.1 } },
  { id: 'bleed-watermark', name: '巨字出血水印', traits: { symmetry: -0.2, drama: 0.7, eastern: 0.15 } },
  { id: 'stepped-cascade', name: '阶梯错落叠排', traits: { symmetry: -0.45, drama: 0.55, eastern: 0.1 } },
];

export const TYPO_MODE_MAP = new Map(TYPO_MODES.map((m) => [m.id, m]));

/**
 * Derives a safe personality ID, CSS family name, display label and format from a font filename.
 * Shared across server.mjs, scripts/export_4sizes.mjs and ui/app.mjs so every runtime agrees.
 */
export function sanitizeCustomFontMeta(fileName, customLabel = '') {
  const safeBase = String(fileName || 'CustomBrandFont')
    .replace(/^.*[\\/]/, '')
    .trim();
  const extMatch = safeBase.match(/\.(woff2|ttf|otf)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'woff2';
  const format = ext === 'woff2' ? 'woff2' : ext === 'ttf' ? 'truetype' : 'opentype';
  const stem = safeBase.replace(/\.(woff2|ttf|otf)$/i, '').trim() || 'CustomBrandFont';
  const label =
    String(customLabel || stem)
      .replace(/['"`\\<>;:{}()]/g, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40) || 'Brand Font';
  const slug =
    stem
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'brand';
  const safeFamilyCore = label.replace(/[^a-zA-Z0-9\u4e00-\u9fa5 -]/g, '').trim() || slug;
  return {
    id: `custom-${slug}`,
    slug,
    label,
    familyName: `CLBrand ${safeFamilyCore}`,
    ext,
    format,
  };
}

/**
 * Registers a runtime custom brand font personality in an isolated registry so static
 * `FONT_PERSONALITIES.length` and deterministic baseline seeds remain 100% unchanged.
 */
export function registerCustomFontPersonality(def) {
  if (!def) return null;
  const meta = sanitizeCustomFontMeta(def.fileName || def.label || def.id || 'CustomBrandFont', def.label);
  const id = String(def.id || meta.id).trim();
  if (!id) return null;
  const familyName = String(def.familyName || def.family || meta.familyName)
    .replace(/['"`\\;{}<>]/g, '')
    .trim() || meta.familyName;
  const label = String(def.label || meta.label).trim() || familyName;
  const entry = {
    id,
    name: `${label} · 品牌字体`,
    shortName: label.slice(0, 22),
    familyName,
    family: `"${familyName}", "Source Han Sans CN", "Noto Sans SC", sans-serif`,
    monoFamily: `"${familyName}", "Geist Mono", "Source Han Sans CN", monospace`,
    weightHero: def.weightHero || 900,
    letterSpacing: def.letterSpacing || '-0.01em',
    lineHeight: def.lineHeight || 1.08,
    isCustom: true,
    persistent: Boolean(def.persistent),
    fileName: def.fileName || '',
    url: def.url || '',
    format: def.format || meta.format,
    traits: { minimalism: 0.2, retro: 0.0, tech: 0.1, organic: 0.1, eastern: 0.2, geometric: 0.1 },
  };
  CUSTOM_FONT_MAP.set(id, entry);
  return entry;
}

export function unregisterCustomFontPersonality(id) {
  return CUSTOM_FONT_MAP.delete(id);
}

export function clearCustomFontPersonalities() {
  CUSTOM_FONT_MAP.clear();
}

export function listCustomFontPersonalities() {
  return [...CUSTOM_FONT_MAP.values()];
}

export function getAllFontPersonalities() {
  return [...FONT_PERSONALITIES, ...CUSTOM_FONT_MAP.values()];
}

export function getFontPersonality(id) {
  return CUSTOM_FONT_MAP.get(id) || FONT_MAP.get(id) || FONT_PERSONALITIES[0];
}

/* =========================================================================
 * Pangu Optical Spacing (clean single space, never doubles up)
 * ========================================================================= */
const CJK = '\\u2E80-\\u2EFF\\u2F00-\\u2FDF\\u3040-\\u309F\\u30A0-\\u30FA\\u30FC-\\u30FF\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF';
const RE_CJK_ANS = new RegExp(`([${CJK}])([A-Za-z0-9@#\\$%\\^&\\*\\-=\\+])`, 'g');
const RE_ANS_CJK = new RegExp(`([A-Za-z0-9!\\$%\\^&\\*\\-=\\+~])([${CJK}])`, 'g');
const RE_CJK_BRACKET = new RegExp(`([${CJK}])([\\(\\[\\{<])`, 'g');
const RE_BRACKET_CJK = new RegExp(`([\\)\\]\\}>])([${CJK}])`, 'g');
const RE_NUM_PERCENT_CJK = new RegExp(`([0-9]+%)([${CJK}])`, 'g');

export function panguSpacing(text) {
  if (typeof text !== 'string' || !text) return '';
  if (!/[\u3040-\u9FFF]/.test(text)) return text;
  return text
    .replace(/\s+/g, ' ')
    .replace(RE_NUM_PERCENT_CJK, '$1 $2')
    .replace(RE_CJK_ANS, '$1 $2')
    .replace(RE_ANS_CJK, '$1 $2')
    .replace(RE_CJK_BRACKET, '$1 $2')
    .replace(RE_BRACKET_CJK, '$1 $2')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Balances Chinese/mixed headline into crisp 1-2 lines preventing 1-char orphans.
 */
export function balanceHeadline(rawText, maxUnits = 9) {
  const cleaned = String(rawText || '').replace(/\|/g, '\n').trim();
  const spaced = cleaned.split('\n').map((l) => panguSpacing(l)).join('\n');
  if (!spaced) return [''];
  if (spaced.includes('\n')) {
    return spaced.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3);
  }
  const visualLen = (s) => {
    let n = 0;
    for (const ch of s) n += /[\u3000-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1 : 0.56;
    return n;
  };
  if (visualLen(spaced) <= maxUnits) return [spaced];

  const breakChars = [' · ', '｜', '：', ':', '！', '!', '？', '?', ' '];
  let bestSplit = -1;
  let bestDiff = Infinity;
  const total = visualLen(spaced);

  for (let i = 2; i < spaced.length - 1; i++) {
    const ch = spaced[i];
    const isBoundary = breakChars.some((b) => spaced.startsWith(b, i)) || /[\u4E00-\u9FFF]/.test(ch);
    if (!isBoundary) continue;
    const left = spaced.slice(0, i).trim();
    const right = spaced.slice(i).trim();
    if (!left || !right || right.length <= 1) continue;
    if (/[A-Za-z0-9]/.test(spaced[i - 1]) && /[A-Za-z0-9]/.test(spaced[i])) continue;
    const diff = Math.abs(visualLen(left) - total / 2) + (ch === ' ' || ch === '·' ? -0.8 : 0);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }

  if (bestSplit > 0) {
    return [spaced.slice(0, bestSplit).trim(), spaced.slice(bestSplit).trim()].filter(Boolean);
  }
  const mid = Math.ceil(spaced.length / 2);
  return [spaced.slice(0, mid), spaced.slice(mid)];
}

/* =========================================================================
 * B3 Technique 1 & 4 & 5: Word-Level Punch Split + Cross-Family Pairing + Hanging Punctuation
 * ========================================================================= */
const OPEN_PUNCT_RE = /^[「“《（【『〈]/;

/**
 * Splits a headline into `{ setup, punch }` following B3 rule:
 *  - Explicit `|` marker in copy takes precedence ("反重力后台|偷吃 Token").
 *  - Otherwise finds the last Latin/digit punch run + 1-2 preceding Chinese verb characters
 *    (e.g. "反重力后台偷吃 Token" -> setup "反重力后台", punch "偷吃 Token").
 *  - Falls back to balanced 2-line split when purely Chinese without numerals.
 */
export function splitHeadlinePunch(rawText, keyword = '') {
  const raw = String(rawText || '').trim();
  if (!raw) return { setup: '', punch: '' };

  if (raw.includes('|')) {
    const [a, ...rest] = raw.split('|').map((s) => panguSpacing(s.trim())).filter(Boolean);
    return { setup: a || '', punch: rest.join(' ') || a || '' };
  }

  const spaced = panguSpacing(raw);
  // Look for Latin/number punch token + 1..2 preceding CJK verb characters
  const m = spaced.match(/([\u4E00-\u9FFF]{1,2}\s*[A-Za-z0-9$%+.]+[\u4E00-\u9FFF]{0,2})$/);
  if (m && m.index >= 2) {
    const setup = spaced.slice(0, m.index).trim();
    const punch = m[1].trim();
    if (setup.length >= 2 && punch.length >= 2) {
      return { setup, punch };
    }
  }

  if (keyword && spaced.includes(keyword)) {
    const idx = spaced.indexOf(keyword);
    const start = Math.max(0, idx - 2);
    if (start >= 2) {
      return {
        setup: spaced.slice(0, start).trim(),
        punch: spaced.slice(start).trim(),
      };
    }
  }

  const lines = balanceHeadline(spaced, 7);
  if (lines.length >= 2) {
    return { setup: lines[0], punch: lines.slice(1).join(' ') };
  }
  return { setup: '', punch: lines[0] || spaced };
}

/**
 * Renders a high-tension word-contrast headline with hanging opening punctuation.
 */
export function renderPunchHeadlineHtml(rawText, opts = {}) {
  const { setup, punch } = splitHeadlinePunch(rawText, opts.keyword || '');
  const setupAttr = OPEN_PUNCT_RE.test(setup) ? ' data-open-punct="1"' : '';
  const punchAttr = OPEN_PUNCT_RE.test(punch) ? ' data-open-punct="1"' : '';
  const punchInner = opts.renderPunch ? opts.renderPunch(punch) : escapeHtml(punch);
  if (!setup) {
    return `<span class="cl-line cl-punch"${punchAttr}>${punchInner}</span>`;
  }
  return `<span class="cl-line cl-setup"${setupAttr}>${escapeHtml(setup)}</span><span class="cl-line cl-punch"${punchAttr}>${punchInner}</span>`;
}

/**
 * B3 Technique 2: Giant Number Micro-Craft.
 * Shrinks and raises trailing unit suffixes (%, +, K, M, 万, 步, 刀) cleanly.
 */
export function renderBigNumHtml(bigNum) {
  const str = String(bigNum ?? '').trim();
  if (!str) return '';
  const m = str.match(/^([$¥€]?)([0-9.,]+)\s*(%|％|\+|K|M|B|万|亿|刀|步|倍|x|X)?$/);
  if (!m) return escapeHtml(str);
  const [, prefix, core, suffix] = m;
  const preHtml = prefix ? `<span class="cl-pct cl-pre">${escapeHtml(prefix)}</span>` : '';
  const sufHtml = suffix ? `<span class="cl-pct">${escapeHtml(suffix)}</span>` : '';
  return `${preHtml}${escapeHtml(core)}${sufHtml}`;
}

/**
 * B3 Technique 3: Vertical East Asian Book Spine with Tate-chu-yoko (.tcy) for short numerals/Latin.
 */
export function renderVerticalSpineHtml(rawText) {
  const clean = String(rawText || '').replace(/\|/g, '').trim();
  const escaped = escapeHtml(clean);
  // Only wrap standalone 1-3 char numerals/units or 1-2 char acronyms in tate-chu-yoko (.tcy);
  // longer Latin words (e.g. "Token") flow intact vertically via text-orientation: mixed (never split mid-word!).
  return escaped.replace(/(?<![A-Za-z0-9])([0-9]{1,3}%?|[A-Z]{1,2})(?![A-Za-z0-9])/g, '<span class="tcy">$1</span>');
}

/* =========================================================================
 * B3 Base Micro-Typography CSS (injected into every cover root)
 * ========================================================================= */
export function buildBaseTypographyCss(uid) {
  return `
    .cl-root-${uid} {
      font-synthesis: none;
      font-kerning: normal;
    }
    .cl-root-${uid} .cl-hero {
      font-style: normal !important;
      font-feature-settings: "palt" 1, "kern" 1;
      letter-spacing: -0.01em;
      line-height: 1.04;
      text-spacing-trim: trim-start;
      text-wrap: balance;
    }
    .cl-root-${uid} .cl-hero .cl-setup {
      display: block;
      font-size: 0.58em;
      font-weight: 500;
      letter-spacing: 0.02em;
      line-height: 1.18;
      margin-bottom: 0.14em;
      opacity: 0.88;
    }
    .cl-root-${uid} .cl-hero .cl-punch {
      display: block;
      font-size: 1em;
      font-weight: 900;
      line-height: 1.02;
    }
    .cl-root-${uid} .cl-hero.cl-pair .cl-setup {
      font-family: "Source Han Serif CN", "Noto Serif SC", serif;
      font-weight: 400;
    }
    .cl-root-${uid} .cl-hero.cl-pair .cl-punch {
      font-family: "Smiley Sans", "Source Han Sans CN", "Noto Sans SC", sans-serif;
      font-weight: 900;
    }
    .cl-root-${uid} .cl-line[data-open-punct] {
      margin-left: -0.5em;
    }
    .cl-root-${uid} .cl-big-num {
      font-variant-numeric: lining-nums proportional-nums;
      letter-spacing: -0.045em;
      line-height: 0.82;
    }
    .cl-root-${uid} .cl-big-num .cl-pct {
      font-size: 0.46em;
      vertical-align: 0.56em;
      margin-left: 0.03em;
      font-weight: 700;
    }
    .cl-root-${uid} .cl-big-num .cl-pct.cl-pre {
      margin-left: 0;
      margin-right: 0.04em;
    }
    .cl-root-${uid} .cl-tate {
      writing-mode: vertical-rl;
      text-orientation: mixed;
      font-feature-settings: "vpal" 1;
      letter-spacing: 0.08em;
      line-height: 1.2;
    }
    .cl-root-${uid} .cl-tate .tcy {
      text-combine-upright: all;
      font-variant-numeric: lining-nums;
    }
  `;
}

/**
 * Generates @font-face rules for locally provided open-source font files (e.g. Geist Mono + fonts/)
 */
export function buildFontFaceCss(fontSources = []) {
  if (!Array.isArray(fontSources) || fontSources.length === 0) return '';
  return fontSources
    .map((f) => {
      const fam = String(f.family || '').replace(/['\\;{}<>]/g, '').trim();
      const url = String(f.url || '').replace(/['\\)\s]/g, '');
      const fmt = String(f.format || 'woff2').replace(/[^a-z0-9-]/gi, '') || 'woff2';
      if (!fam || !url) return '';
      return `@font-face {
  font-family: '${fam}';
  src: url('${url}') format('${fmt}');
  font-weight: ${f.weight || '100 900'};
  font-style: normal;
  font-display: block;
}`;
    })
    .filter(Boolean)
    .join('\n');
}

/**
 * Renders optional experimental typography treatments cleanly.
 */
export function buildTypoTreatmentCss(typoMode, palette) {
  switch (typoMode) {
    case 'editorial-pair':
      return {
        heroExtraCss: '',
        heroClass: 'cl-pair',
        watermarkHtml: '',
      };
    case 'outline-echo':
      return {
        heroExtraCss: `text-shadow: 2.5px 2.5px 0 ${palette.accent1};`,
        heroClass: '',
        watermarkHtml: '',
      };
    case 'bleed-watermark':
      return {
        heroExtraCss: '',
        heroClass: '',
        watermarkHtml: (bigText) =>
          `<div class="cl-typo-watermark" aria-hidden="true" style="position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:2; display:flex; align-items:center; justify-content:center;">
            <span style="font-size:320px; font-weight:900; line-height:0.8; letter-spacing:-0.08em; color:${palette.ink}; opacity:0.05; white-space:nowrap; transform:rotate(-8deg); user-select:none;">${escapeHtml(bigText)}</span>
          </div>`,
      };
    case 'stepped-cascade':
      return {
        heroExtraCss: 'letter-spacing: -0.02em;',
        heroClass: '',
        stepped: true,
        watermarkHtml: '',
      };
    case 'vertical-east-asian':
      return {
        heroExtraCss: '',
        heroClass: '',
        verticalBadge: true,
        watermarkHtml: '',
      };
    default:
      return {
        heroExtraCss: '',
        heroClass: '',
        watermarkHtml: '',
      };
  }
}
