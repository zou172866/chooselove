/**
 * ChooseLove v2.0 Pure-Structural Parametric Cover Typography & Layout Catalog Engine
 * (core/layout_catalog.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies, 0 Emoji, 100% Open-Source Fonts, Zero Fake CJK Italic):
 * Decomposes real cover typography & graphic architecture into 5 PURE STRUCTURAL axes
 * (excluding color palettes, fonts, material skins, and generative art layers):
 *
 *   1. LAYOUT_ZONES     (36) — Macro cover skeletons (Xiaohongshu 3:4-first, 4-aspect safe;
 *                              includes 8 curated personal-favorite editorial structures)
 *   2. LAYOUT_HEADLINES (18) — Real CJK cover headline typography architectures
 *                              (includes 2 curated personal-favorite display styles)
 *   3. LAYOUT_FRAMES    (10) — Visual / image slot geometric frames & physical craft borders
 *   4. LAYOUT_CHROMES    (8) — Editorial margin metadata, headers, rulers & ticks
 *   5. LAYOUT_SPACES     (6) — Whitespace, negative-space breathing & area contrast rhythms
 *
 * Exact Pure-Structural Capacity: 36 x 18 x 10 x 8 x 6 = 311,040 unique layouts!
 * Bijective 1-to-1 Catalog Codes: L-000001 .. L-311040 <-> `layout:<z><h><f><c><s>` (5-char Base36).
 */

import { escapeHtml, balanceHeadline, panguSpacing } from './typography.mjs';
import { getMediaFilterCss, renderAbstractHeroBarsHtml } from './content_modes.mjs';
import {
  hexWithAlpha,
  ensureReadable,
  shiftOklch,
  mixOklch,
} from './color_engine.mjs';
import {
  isCompactAspect,
  fitFontPx,
  fitPunchHeadline,
  renderBigNumHtml,
  renderVerticalSpineHtml,
  footRightPad,
  visualUnits,
} from './archetypes/shared.mjs';

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/* =========================================================================
 * 1. Five Pure-Structural Axes (36 x 18 x 10 x 8 x 6 = 311,040)
 * ========================================================================= */
export const LAYOUT_ZONES = [
  // 0..7: Xiaohongshu & Core Editorial Cover Archetypes
  { id: 'xhs-top-hero-bot-visual', name: '小红书上标·下图',   short: '上标下图', grammar: 'G1',  topology: 'top-title',      traits: { minimalism: 0.35, symmetry: 0.45, drama: 0.72, geometric: 0.55 }, harmony: { era:  0.15, culture:  0.20, energy: 0.42, finish: 'flat',    hand: 0.85 } },
  { id: 'xhs-top-visual-bot-hero', name: '画册上图·下巨标',   short: '上图下标', grammar: 'G1',  topology: 'top-num',        traits: { minimalism: 0.42, symmetry: 0.50, drama: 0.68, geometric: 0.50 }, harmony: { era:  0.05, culture:  0.15, energy: 0.36, finish: 'tactile', hand: 0.82 } },
  { id: 'magazine-masthead-bleed', name: '杂志顶天大报头',    short: '顶天报头', grammar: 'G8',  topology: 'top-title',      traits: { minimalism: 0.28, symmetry: 0.75, drama: 0.86, geometric: 0.70 }, harmony: { era: -0.10, culture:  0.40, energy: 0.48, finish: 'tactile', hand: 0.88 } },
  { id: 'editorial-split-left-type',  name: '左文右图黄金对开', short: '左文右图', grammar: 'G3', topology: 'side-split',     traits: { minimalism: 0.45, symmetry: 0.25, drama: 0.62, geometric: 0.80 }, harmony: { era:  0.10, culture:  0.35, energy: 0.38, finish: 'flat',    hand: 0.90 } },
  { id: 'editorial-split-right-type', name: '左图右文反向对开', short: '左图右文', grammar: 'G3', topology: 'side-split',     traits: { minimalism: 0.45, symmetry: 0.20, drama: 0.64, geometric: 0.80 }, harmony: { era:  0.10, culture:  0.35, energy: 0.38, finish: 'flat',    hand: 0.90 } },
  { id: 'swiss-asymmetric-tl-br',  name: '瑞士左上标·右下窗', short: '瑞士斜角', grammar: 'G3',  topology: 'quadrant-grid',  traits: { minimalism: 0.52, symmetry: -0.55, drama: 0.74, geometric: 0.95 }, harmony: { era:  0.20, culture:  0.50, energy: 0.42, finish: 'flat',    hand: 0.96 } },
  { id: 'swiss-asymmetric-tr-bl',  name: '瑞士右上窗·左下标', short: '反斜对角', grammar: 'G3',  topology: 'quadrant-grid',  traits: { minimalism: 0.50, symmetry: -0.60, drama: 0.76, geometric: 0.94 }, harmony: { era:  0.20, culture:  0.50, energy: 0.44, finish: 'flat',    hand: 0.96 } },
  { id: 'pure-typo-monolith',      name: '纯文字纪念碑海报',  short: '纯字巨碑', grammar: 'G8',  topology: 'top-title',      pureTypo: true, traits: { minimalism: 0.78, symmetry: 0.65, drama: 0.82, geometric: 0.78 }, harmony: { era:  0.05, culture:  0.15, energy: 0.30, finish: 'flat',    hand: 0.92 } },

  // 8..17: Multi-Zone Editorial, Cinema, Gallery & East Asian
  { id: 'pure-typo-broadsheet',    name: '纯文字三段大报头版', short: '纯字大报', grammar: 'G8', topology: 'quadrant-grid',  pureTypo: true, traits: { minimalism: 0.48, symmetry: 0.35, drama: 0.66, geometric: 0.88, retro: 0.35 }, harmony: { era: -0.30, culture:  0.35, energy: 0.34, finish: 'tactile', hand: 0.90 } },
  { id: 'center-belt-obi',         name: '中轴反白书腰封',    short: '中轴腰封', grammar: 'G6',  topology: 'collage-slant',  traits: { minimalism: 0.38, symmetry: 0.55, drama: 0.90, geometric: 0.72 }, harmony: { era: -0.15, culture: -0.25, energy: 0.52, finish: 'tactile', hand: 0.86 } },
  { id: 'gallery-plinth-center',   name: '美术馆居中基座',    short: '画廊基座', grammar: 'G5',  topology: 'portal-orbit',   traits: { minimalism: 0.72, symmetry: 0.88, drama: 0.60, geometric: 0.68 }, harmony: { era: -0.05, culture:  0.20, energy: 0.24, finish: 'tactile', hand: 0.86 } },
  { id: 'cinema-letterbox-band',   name: '宽银幕上下黑边字幕', short: '宽银幕',   grammar: 'G6', topology: 'portal-orbit',   traits: { minimalism: 0.55, symmetry: 0.85, drama: 0.84, geometric: 0.60, retro: 0.30 }, harmony: { era: -0.25, culture:  0.20, energy: 0.40, finish: 'tactile', hand: 0.78 } },
  { id: 'vertical-spine-right',    name: '东亚右侧竖排书脊',  short: '右竖书脊', grammar: 'G10', topology: 'vertical-spine', vertical: 'right', traits: { minimalism: 0.68, symmetry: 0.20, drama: 0.58, eastern: 0.92 }, harmony: { era: -0.45, culture: -0.82, energy: 0.24, finish: 'tactile', hand: 0.72 } },
  { id: 'vertical-spine-left',     name: '东亚左侧竖排书脊',  short: '左竖书脊', grammar: 'G10', topology: 'vertical-spine', vertical: 'left',  traits: { minimalism: 0.66, symmetry: 0.20, drama: 0.60, eastern: 0.90 }, harmony: { era: -0.42, culture: -0.80, energy: 0.26, finish: 'tactile', hand: 0.74 } },
  { id: 'l-frame-corner-wrap',     name: '建筑 L 型双边折框', short: 'L型折框',  grammar: 'G3',  topology: 'quadrant-grid',  traits: { minimalism: 0.48, symmetry: -0.42, drama: 0.72, geometric: 0.92 }, harmony: { era:  0.18, culture:  0.40, energy: 0.44, finish: 'flat',    hand: 0.94 } },
  { id: 'bento-triptych-top',      name: '三格 Bento 上副下标', short: '上Bento', grammar: 'G3',  topology: 'quadrant-grid',  traits: { minimalism: 0.30, symmetry: 0.35, drama: 0.64, geometric: 0.90, tech: 0.50 }, harmony: { era:  0.55, culture:  0.30, energy: 0.42, finish: 'flat',    hand: 0.92 } },
  { id: 'bento-triptych-bot',      name: '三格 Bento 上标下双格', short: '下Bento', grammar: 'G3', topology: 'quadrant-grid', traits: { minimalism: 0.28, symmetry: 0.35, drama: 0.66, geometric: 0.90, tech: 0.48 }, harmony: { era:  0.52, culture:  0.30, energy: 0.44, finish: 'flat',    hand: 0.92 } },
  { id: 'polaroid-floating-stage', name: '悬浮拍立得主框',    short: '拍立得',   grammar: 'G6',  topology: 'collage-slant',  traits: { minimalism: 0.45, symmetry: -0.35, drama: 0.62, tactile: 0.85, retro: 0.45 }, harmony: { era: -0.25, culture:  0.20, energy: 0.38, finish: 'tactile', hand: 0.55 } },

  // 18..27: Avant-Garde, Zine, Checklist & Spread
  { id: 'diagonal-curtain-split',  name: '对角斜切双色幕布',  short: '斜切幕布', grammar: 'G2',  topology: 'collage-slant',  traits: { minimalism: 0.32, symmetry: -0.82, drama: 0.92, geometric: 0.86 }, harmony: { era:  0.22, culture:  0.45, energy: 0.62, finish: 'flat',    hand: 0.92 } },
  { id: 'index-catalog-rail',      name: '左窄索引竖轨画廊',  short: '索引竖轨', grammar: 'G10', topology: 'side-split',     traits: { minimalism: 0.56, symmetry: -0.20, drama: 0.62, geometric: 0.88 }, harmony: { era:  0.05, culture:  0.35, energy: 0.30, finish: 'flat',    hand: 0.94 } },
  { id: 'floating-island-plaque',  name: '全幅色域居中浮岛',  short: '居中浮岛', grammar: 'G5',  topology: 'portal-orbit',   traits: { minimalism: 0.52, symmetry: 0.78, drama: 0.74, geometric: 0.72 }, harmony: { era:  0.15, culture:  0.25, energy: 0.42, finish: 'tactile', hand: 0.86 } },
  { id: 'corner-pin-whitespace',   name: '四角钉 75% 大留白', short: '角钉留白', grammar: 'G9',  topology: 'top-title',      traits: { minimalism: 0.94, symmetry: -0.45, drama: 0.58, geometric: 0.76 }, harmony: { era:  0.10, culture:  0.20, energy: 0.18, finish: 'flat',    hand: 0.94 } },
  { id: 'overlap-watermark-stage', name: '巨字淡水印叠压排',  short: '巨字水印', grammar: 'G7',  topology: 'collage-slant',  traits: { minimalism: 0.36, symmetry: -0.25, drama: 0.88, geometric: 0.72 }, harmony: { era:  0.28, culture:  0.25, energy: 0.56, finish: 'flat',    hand: 0.88 } },
  { id: 'double-curtain-inset',    name: '上下双幕中缝嵌标',  short: '双幕嵌标', grammar: 'G6',  topology: 'collage-slant',  traits: { minimalism: 0.40, symmetry: 0.65, drama: 0.80, geometric: 0.82 }, harmony: { era:  0.12, culture:  0.30, energy: 0.50, finish: 'flat',    hand: 0.90 } },
  { id: 'checklist-editorial-card', name: '小红书干货清单卡', short: '干货清单', grammar: 'G4',  topology: 'top-title',      traits: { minimalism: 0.26, symmetry: 0.40, drama: 0.76, geometric: 0.80 }, harmony: { era:  0.25, culture:  0.15, energy: 0.52, finish: 'flat',    hand: 0.86 } },
  { id: 'quote-book-spread',       name: '精装书引文对开页',  short: '引文书页', grammar: 'G9',  topology: 'top-title',      pureTypo: true, traits: { minimalism: 0.86, symmetry: 0.45, drama: 0.52, eastern: 0.45, retro: 0.30 }, harmony: { era: -0.35, culture: -0.30, energy: 0.18, finish: 'tactile', hand: 0.78 } },
  { id: 'filmstrip-vertical-dock', name: '右侧胶片缩略轨',    short: '胶片侧轨', grammar: 'G6',  topology: 'side-split',     traits: { minimalism: 0.38, symmetry: -0.30, drama: 0.72, retro: 0.60, tactile: 0.65 }, harmony: { era: -0.38, culture:  0.25, energy: 0.44, finish: 'tactile', hand: 0.74 } },
  { id: 'horizon-eclipse-altar',   name: '地平线中央日蚀坛',  short: '日蚀地平', grammar: 'G5',  topology: 'portal-orbit',   traits: { minimalism: 0.62, symmetry: 0.82, drama: 0.76, eastern: 0.35 }, harmony: { era: -0.20, culture: -0.20, energy: 0.36, finish: 'tactile', hand: 0.76 } },

  // 28..35: Curated Personal Favorites (8 Signature Editorial Structures, fills exact Base36 0..z!)
  { id: 'vellum-sleeve-wrap',      name: '♥ 半透明描图纸护封', short: '描图护封', grammar: 'G6',  topology: 'collage-slant',  favorite: true, traits: { minimalism: 0.74, symmetry: 0.50, drama: 0.72, eastern: 0.55, tactile: 0.88 }, harmony: { era: -0.25, culture: -0.45, energy: 0.26, finish: 'tactile', hand: 0.78 } },
  { id: 'zen-single-glyph-seal',   name: '♥ 大留白一字千钧印', short: '一字千钧', grammar: 'G9',  topology: 'portal-orbit',   favorite: true, traits: { minimalism: 0.96, symmetry: 0.80, drama: 0.70, eastern: 0.85 }, harmony: { era: -0.35, culture: -0.75, energy: 0.16, finish: 'tactile', hand: 0.74 } },
  { id: 'duet-compare-split',      name: '♥ 双图对照分屏卡',   short: '双图对照', grammar: 'G4',  topology: 'side-split',     favorite: true, traits: { minimalism: 0.32, symmetry: 0.70, drama: 0.86, geometric: 0.85 }, harmony: { era:  0.22, culture:  0.25, energy: 0.56, finish: 'flat',    hand: 0.88 } },
  { id: 'folded-corner-editorial', name: '♥ 杂志纸页折角翻页', short: '纸页折角', grammar: 'G6',  topology: 'top-title',      favorite: true, traits: { minimalism: 0.58, symmetry: -0.25, drama: 0.74, tactile: 0.90 }, harmony: { era: -0.18, culture:  0.10, energy: 0.34, finish: 'tactile', hand: 0.68 } },
  { id: 'contact-sheet-quad',      name: '♥ 暗房四格胶片印样', short: '四格印样', grammar: 'G3',  topology: 'quadrant-grid',  favorite: true, traits: { minimalism: 0.36, symmetry: 0.62, drama: 0.70, retro: 0.65, tactile: 0.70 }, harmony: { era: -0.35, culture:  0.25, energy: 0.42, finish: 'tactile', hand: 0.76 } },
  { id: 'architect-toc-grid',      name: '♥ 建筑剖面双栏目录', short: '建筑目录', grammar: 'G10', topology: 'quadrant-grid',  favorite: true, traits: { minimalism: 0.52, symmetry: -0.18, drama: 0.68, geometric: 0.96 }, harmony: { era:  0.15, culture:  0.40, energy: 0.34, finish: 'flat',    hand: 0.96 } },
  { id: 'pip-loupe-focus',         name: '♥ 画中画望远镜聚焦', short: '聚焦镜窗', grammar: 'G5',  topology: 'portal-orbit',   favorite: true, traits: { minimalism: 0.48, symmetry: 0.60, drama: 0.84, geometric: 0.74 }, harmony: { era:  0.20, culture:  0.30, energy: 0.46, finish: 'flat',    hand: 0.88 } },
  { id: 'theater-twin-fascia',     name: '♥ 剧场顶底双腰封',   short: '双腰夹画', grammar: 'G6',  topology: 'top-title',      favorite: true, traits: { minimalism: 0.44, symmetry: 0.86, drama: 0.88, geometric: 0.82 }, harmony: { era: -0.12, culture:  0.30, energy: 0.50, finish: 'flat',    hand: 0.90 } },
];

export const LAYOUT_HEADLINES = [
  { id: 'punch-contrast',      name: '轻重大小撞排',       short: '轻重撞排', drama: 0.75, sym: -0.10, min: 0.45 },
  { id: 'monument-center',     name: '居中纪念碑对齐',     short: '居中巨碑', drama: 0.78, sym:  0.90, min: 0.60 },
  { id: 'stepped-cascade',     name: '逐行阶梯错位',       short: '阶梯错位', drama: 0.82, sym: -0.70, min: 0.38 },
  { id: 'drop-cap-giant',      name: '首字巨放大破行',     short: '首字放大', drama: 0.86, sym: -0.35, min: 0.42 },
  { id: 'dual-col-bar',        name: '左右双栏竖线拆排',   short: '双栏竖线', drama: 0.68, sym:  0.25, min: 0.55 },
  { id: 'marker-highlight',    name: '荧光色块压词高亮',   short: '荧光压词', drama: 0.88, sym: -0.15, min: 0.25 },
  { id: 'solid-outline-duo',   name: '实心+空心描边撞排',  short: '描边撞排', drama: 0.92, sym:  0.10, min: 0.30 },
  { id: 'ruled-swiss-rows',    name: '瑞士横线表格夹排',   short: '横线夹排', drama: 0.64, sym:  0.40, min: 0.62 },
  { id: 'prefix-index-num',    name: '超大序号前置编号',   short: '序号前置', drama: 0.72, sym: -0.25, min: 0.50 },
  { id: 'bracket-enclosed',    name: '巨型书名括号夹排',   short: '括号夹排', drama: 0.76, sym:  0.75, min: 0.52 },
  { id: 'tilted-poster-5',     name: '整体4°动感海报斜排', short: '4°海报斜', drama: 0.88, sym: -0.78, min: 0.28 },
  { id: 'sandwich-triad',      name: '三段夹心眉标式',     short: '三段夹心', drama: 0.70, sym:  0.80, min: 0.54 },
  { id: 'echo-ghost-stack',    name: '巨字重影叠排',       short: '重影叠排', drama: 0.90, sym: -0.20, min: 0.26 },
  { id: 'pill-tag-collage',    name: '分词胶囊拼贴块',     short: '胶囊拼贴', drama: 0.84, sym: -0.30, min: 0.22 },
  { id: 'vertical-accent-mix', name: '竖引词+横巨标混排',  short: '竖横混排', drama: 0.80, sym: -0.20, min: 0.48, eastern: 0.65 },
  { id: 'edge-masthead-wide',  name: '满宽撑格大报头',     short: '满宽报头', drama: 0.86, sym:  0.70, min: 0.40 },
  { id: 'bilingual-overprint', name: '♥ 中英双语叠韵排',   short: '双语叠韵', drama: 0.82, sym:  0.20, min: 0.56, favorite: true },
  { id: 'char-grid-mosaic',    name: '♥ 汉字错落呼吸棋盘', short: '呼吸棋盘', drama: 0.85, sym:  0.35, min: 0.68, eastern: 0.55, favorite: true },
];

export const LAYOUT_FRAMES = [
  { id: 'clean-bleed',          name: '利落全出血直角',   short: '全出血',   tactile: 0.15, min: 0.75, retro: -0.10 },
  { id: 'soft-rounded',         name: '小红书大圆角画窗', short: '大圆角',   tactile: 0.35, min: 0.62, retro: -0.15 },
  { id: 'roman-arch',           name: '罗马拱门视窗',     short: '拱门窗',   tactile: 0.55, min: 0.65, retro:  0.25 },
  { id: 'portal-circle',        name: '居中正圆孔洞',     short: '正圆孔',   tactile: 0.40, min: 0.70, retro:  0.05 },
  { id: 'polaroid-matte',       name: '拍立得加宽白边',   short: '拍立得边', tactile: 0.88, min: 0.45, retro:  0.55 },
  { id: 'swiss-hairline-box',   name: '美术馆细框卡纸',   short: '细框卡纸', tactile: 0.52, min: 0.80, retro:  0.10 },
  { id: 'brutal-offset-shadow', name: '粗黑硬投影卡片',   short: '硬投影',   tactile: 0.60, min: 0.18, retro:  0.15 },
  { id: 'chamfer-cut',          name: '45°建筑切角多边形', short: '建筑切角', tactile: 0.30, min: 0.52, retro: -0.20 },
  { id: 'film-sprocket',        name: '35mm胶片齿孔框',   short: '胶片齿孔', tactile: 0.84, min: 0.32, retro:  0.75 },
  { id: 'stamp-perforated',     name: '锯齿邮票打孔框',   short: '邮票齿孔', tactile: 0.92, min: 0.28, retro:  0.80 },
];

export const LAYOUT_CHROMES = [
  { id: 'minimal-zero',      name: '绝对极简零杂标', short: '零杂标',   min: 0.92, energy: 0.00 },
  { id: 'magazine-header',   name: '杂志顶栏报头',   short: '杂志顶栏', min: 0.55, energy: 0.16 },
  { id: 'four-corner-ticks', name: '四角精密裁切准星', short: '四角准星', min: 0.64, energy: 0.14 },
  { id: 'bottom-index-bar',  name: '底部双栏索引脚注', short: '底栏索引', min: 0.60, energy: 0.12 },
  { id: 'left-margin-rail',  name: '左侧竖排页边注', short: '侧边竖注', min: 0.58, energy: 0.16 },
  { id: 'obi-ribbon-tag',    name: '折角书腰标签条', short: '书腰标签', min: 0.42, energy: 0.24 },
  { id: 'marquee-ticker',    name: '贯穿反白跑马灯', short: '跑马灯带', min: 0.28, energy: 0.34 },
  { id: 'swiss-ruler-ticks', name: '瑞士边缘刻度尺', short: '毫米刻度', min: 0.50, energy: 0.18 },
];

export const LAYOUT_SPACES = [
  { id: 'gallery-airy',        name: '70% 美术馆大留白', short: '大留白',   padMult: 1.30, ratio: 0.44, min: 0.90, matte: false },
  { id: 'golden-62-38',        name: '62:38 经典黄金比', short: '黄金比',   padMult: 1.00, ratio: 0.50, min: 0.58, matte: false },
  { id: 'bold-50-50',          name: '50:50 硬核均分',   short: '均分对开', padMult: 0.90, ratio: 0.50, min: 0.45, matte: false },
  { id: 'tension-75-25',       name: '75:25 强戏剧冲突', short: '强冲突',   padMult: 0.94, ratio: 0.62, min: 0.50, matte: false },
  { id: 'poster-dense',        name: '满版高密展报',     short: '满版高密', padMult: 0.66, ratio: 0.54, min: 0.15, matte: false },
  { id: 'floating-card-matte', name: '四边宽卡纸浮岛',   short: '宽卡浮岛', padMult: 1.24, ratio: 0.48, min: 0.78, matte: true  },
];

export const LAYOUT_CATALOG_TOTAL =
  LAYOUT_ZONES.length *
  LAYOUT_HEADLINES.length *
  LAYOUT_FRAMES.length *
  LAYOUT_CHROMES.length *
  LAYOUT_SPACES.length; // 36 * 18 * 10 * 8 * 6 = 311,040

const N_Z = LAYOUT_ZONES.length;
const N_H = LAYOUT_HEADLINES.length;
const N_F = LAYOUT_FRAMES.length;
const N_C = LAYOUT_CHROMES.length;
const N_S = LAYOUT_SPACES.length;

const STRIDE_C = N_S;
const STRIDE_F = N_C * STRIDE_C;
const STRIDE_H = N_F * STRIDE_F;
const STRIDE_Z = N_H * STRIDE_H;

function idxOfAxis(arr, idOrIdx, fallback = 0) {
  if (typeof idOrIdx === 'number' && Number.isFinite(idOrIdx)) {
    return ((idOrIdx | 0) % arr.length + arr.length) % arr.length;
  }
  const i = arr.findIndex((x) => x.id === idOrIdx);
  return i >= 0 ? i : fallback;
}

/* =========================================================================
 * 2. Bijective Codec: L-000001..L-311040 <-> `layout:<z><h><f><c><s>`
 * ========================================================================= */
export function isLayoutCatalogId(id) {
  return typeof id === 'string' && id.startsWith('layout:');
}

export function formatCatalogCode(num) {
  const n = clamp(Math.round(Number(num) || 1), 1, LAYOUT_CATALOG_TOTAL);
  return `L-${String(n).padStart(6, '0')}`;
}

export function sanitizeLayoutSpec(raw = {}) {
  const z = idxOfAxis(LAYOUT_ZONES, raw.zone, 0);
  const h = idxOfAxis(LAYOUT_HEADLINES, raw.headline, 0);
  const f = idxOfAxis(LAYOUT_FRAMES, raw.frame, 0);
  const c = idxOfAxis(LAYOUT_CHROMES, raw.chrome, 0);
  const s = idxOfAxis(LAYOUT_SPACES, raw.space, 1);
  const catalogNum = z * STRIDE_Z + h * STRIDE_H + f * STRIDE_F + c * STRIDE_C + s + 1;
  return {
    zone: LAYOUT_ZONES[z].id,
    headline: LAYOUT_HEADLINES[h].id,
    frame: LAYOUT_FRAMES[f].id,
    chrome: LAYOUT_CHROMES[c].id,
    space: LAYOUT_SPACES[s].id,
    indices: [z, h, f, c, s],
    catalogNum,
    catalogCode: formatCatalogCode(catalogNum),
  };
}

export function encodeLayoutCatalogId(spec) {
  const s = sanitizeLayoutSpec(spec);
  const [z, h, f, c, sp] = s.indices;
  return `layout:${B36[z]}${B36[h]}${B36[f]}${B36[c]}${B36[sp]}`;
}

export function decodeLayoutCatalogId(id) {
  if (!isLayoutCatalogId(id)) return sanitizeLayoutSpec({});
  const code = id.slice(7).toLowerCase();
  const read = (pos, max, fb = 0) => {
    const ch = code[pos];
    if (!ch) return fb;
    const idx = B36.indexOf(ch);
    return idx >= 0 ? idx % max : fb;
  };
  return sanitizeLayoutSpec({
    zone: read(0, N_Z, 0),
    headline: read(1, N_H, 0),
    frame: read(2, N_F, 0),
    chrome: read(3, N_C, 0),
    space: read(4, N_S, 1),
  });
}

export function layoutIdToCatalogNum(id) {
  return decodeLayoutCatalogId(id).catalogNum;
}

export function catalogNumToLayoutId(numOrCode) {
  if (typeof numOrCode === 'string') {
    const trimmed = numOrCode.trim();
    if (isLayoutCatalogId(trimmed)) return encodeLayoutCatalogId(decodeLayoutCatalogId(trimmed));
    const m = trimmed.match(/^L?-?(\d+)$/i);
    if (m) numOrCode = Number(m[1]);
  }
  const n = clamp(Math.round(Number(numOrCode) || 1), 1, LAYOUT_CATALOG_TOTAL) - 1;
  const z = Math.floor(n / STRIDE_Z);
  let rem = n % STRIDE_Z;
  const h = Math.floor(rem / STRIDE_H);
  rem %= STRIDE_H;
  const f = Math.floor(rem / STRIDE_F);
  rem %= STRIDE_F;
  const c = Math.floor(rem / STRIDE_C);
  const s = rem % STRIDE_C;
  return `layout:${B36[z]}${B36[h]}${B36[f]}${B36[c]}${B36[s]}`;
}

export function randomLayoutCatalogId(rng, opts = {}) {
  const locked = opts.locked || {};
  let zPool = LAYOUT_ZONES;
  if (opts.favoritesOnly) {
    zPool = LAYOUT_ZONES.filter((z) => z.favorite);
  } else if (opts.lockedTopology) {
    const byT = LAYOUT_ZONES.filter((z) => z.topology === opts.lockedTopology);
    if (byT.length) zPool = byT;
  } else if (opts.preferGrammar) {
    const byG = LAYOUT_ZONES.filter((z) => z.grammar === opts.preferGrammar);
    if (byG.length) zPool = byG;
  }
  const hPool = opts.favoritesOnly && rng() < 0.45
    ? LAYOUT_HEADLINES.filter((h) => h.favorite || h.drama >= 0.8)
    : LAYOUT_HEADLINES;

  const pick = (arr, lockVal) => {
    if (lockVal && arr.some((x) => x.id === lockVal)) return lockVal;
    return arr[Math.floor(rng() * arr.length)].id;
  };
  return encodeLayoutCatalogId({
    zone: pick(zPool, locked.zone),
    headline: pick(hPool, locked.headline),
    frame: pick(LAYOUT_FRAMES, locked.frame),
    chrome: pick(LAYOUT_CHROMES, locked.chrome),
    space: pick(LAYOUT_SPACES, locked.space),
  });
}

export function crossbreedLayoutCatalogIds(idA, idB, u = 0.5, rng = null) {
  const a = decodeLayoutCatalogId(idA);
  const b = decodeLayoutCatalogId(idB);
  const pick = (va, vb, thr) => (rng ? (rng() < u ? vb : va) : u < thr ? va : vb);
  return encodeLayoutCatalogId({
    zone: pick(a.zone, b.zone, 0.50),
    headline: pick(a.headline, b.headline, 0.42),
    frame: pick(a.frame, b.frame, 0.56),
    chrome: pick(a.chrome, b.chrome, 0.48),
    space: pick(a.space, b.space, 0.62),
  });
}

export function mutateLayoutCatalogId(id, rng, opts = {}) {
  const cur = decodeLayoutCatalogId(id);
  const locked = opts.locked || {};
  const axes = ['zone', 'headline', 'frame', 'chrome', 'space'].filter((k) => !locked[k]);
  if (!axes.length) return encodeLayoutCatalogId(cur);
  const axis = axes[Math.floor(rng() * axes.length)];
  const next = { ...cur };
  const pickDiff = (arr, val) => {
    const pool = arr.filter((x) => x.id !== val);
    return pool.length ? pool[Math.floor(rng() * pool.length)].id : val;
  };
  if (axis === 'zone') {
    const pool = opts.lockedTopology
      ? LAYOUT_ZONES.filter((z) => z.topology === opts.lockedTopology && z.id !== cur.zone)
      : LAYOUT_ZONES.filter((z) => z.id !== cur.zone);
    if (pool.length) next.zone = pool[Math.floor(rng() * pool.length)].id;
  } else if (axis === 'headline') next.headline = pickDiff(LAYOUT_HEADLINES, cur.headline);
  else if (axis === 'frame') next.frame = pickDiff(LAYOUT_FRAMES, cur.frame);
  else if (axis === 'chrome') next.chrome = pickDiff(LAYOUT_CHROMES, cur.chrome);
  else if (axis === 'space') next.space = pickDiff(LAYOUT_SPACES, cur.space);
  return encodeLayoutCatalogId(next);
}

/* =========================================================================
 * 3. O(1) Instant Filtered Catalog Query & Anti-Repetition Bijective Pagination
 * ========================================================================= */
function gcd(a, b) {
  let x = Math.abs(a | 0);
  let y = Math.abs(b | 0);
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function resolveFilterPools(filter = {}) {
  let zones = LAYOUT_ZONES;
  if (filter.zone) {
    const hit = LAYOUT_ZONES.filter((z) => z.id === filter.zone);
    if (hit.length) zones = hit;
  } else if (filter.favoritesOnly) {
    zones = LAYOUT_ZONES.filter((z) => z.favorite);
  } else if (filter.topology) {
    const hit = LAYOUT_ZONES.filter((z) => z.topology === filter.topology);
    if (hit.length) zones = hit;
  }
  const headlines = filter.headline
    ? LAYOUT_HEADLINES.filter((h) => h.id === filter.headline)
    : filter.favoritesOnly && !filter.zone
      ? LAYOUT_HEADLINES
      : LAYOUT_HEADLINES;
  const frames = filter.frame ? LAYOUT_FRAMES.filter((f) => f.id === filter.frame) : LAYOUT_FRAMES;
  const chromes = filter.chrome ? LAYOUT_CHROMES.filter((c) => c.id === filter.chrome) : LAYOUT_CHROMES;
  const spaces = filter.space ? LAYOUT_SPACES.filter((s) => s.id === filter.space) : LAYOUT_SPACES;
  return {
    zones: zones.length ? zones : LAYOUT_ZONES,
    headlines: headlines.length ? headlines : LAYOUT_HEADLINES,
    frames: frames.length ? frames : LAYOUT_FRAMES,
    chromes: chromes.length ? chromes : LAYOUT_CHROMES,
    spaces: spaces.length ? spaces : LAYOUT_SPACES,
  };
}

export function countFilteredLayouts(filter = {}) {
  const p = resolveFilterPools(filter);
  return p.zones.length * p.headlines.length * p.frames.length * p.chromes.length * p.spaces.length;
}

/**
 * Returns a deterministic, zero-duplicate page of layout specs matching `filter`.
 * Uses a coprime scatter stride across all 5 axes so adjacent cards change zone, headline,
 * frame, chrome & whitespace simultaneously instead of repeating the same skeleton!
 */
export function queryLayoutCatalogPage(filter = {}, page = 1, pageSize = 12, seedOffset = 0) {
  const p = resolveFilterPools(filter);
  const nZ = p.zones.length;
  const nH = p.headlines.length;
  const nF = p.frames.length;
  const nC = p.chromes.length;
  const nS = p.spaces.length;
  const total = nZ * nH * nF * nC * nS;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = clamp(Math.round(Number(page) || 1), 1, totalPages);

  const sC = nS;
  const sF = nC * sC;
  const sH = nF * sF;
  const sZ = nH * sH;

  // Choose stride advancing every active axis simultaneously & strictly coprime to `total`
  let stride = total > 1 ? ((sZ + sH + sF + sC + 1) % total) || 1 : 1;
  while (total > 1 && gcd(stride, total) !== 1) {
    stride = (stride + 1) % total || 1;
  }

  const startIdx = (safePage - 1) * pageSize;
  const count = Math.min(pageSize, Math.max(0, total - startIdx));
  const baseShift = ((Math.abs(seedOffset | 0) * 7919) % total + total) % total;
  const items = [];

  for (let i = 0; i < count; i++) {
    const seq = startIdx + i;
    const perm = (baseShift + (seq * stride) % total) % total;
    const iz = Math.floor(perm / sZ);
    let rem = perm % sZ;
    const ih = Math.floor(rem / sH);
    rem %= sH;
    const iF = Math.floor(rem / sF);
    rem %= sF;
    const ic = Math.floor(rem / sC);
    const is = rem % sC;

    const spec = sanitizeLayoutSpec({
      zone: p.zones[iz].id,
      headline: p.headlines[ih].id,
      frame: p.frames[iF].id,
      chrome: p.chromes[ic].id,
      space: p.spaces[is].id,
    });
    items.push({
      id: encodeLayoutCatalogId(spec),
      spec,
      zoneMeta: p.zones[iz],
      headlineMeta: p.headlines[ih],
      frameMeta: p.frames[iF],
      chromeMeta: p.chromes[ic],
      spaceMeta: p.spaces[is],
    });
  }

  return { total, totalPages, page: safePage, pageSize, items };
}

/* =========================================================================
 * 4. Title Decomposition & 18 Real CJK Cover Headline Architectures
 * ========================================================================= */
function splitHeadlineParts(rawTitle, keyword = '') {
  const clean = String(rawTitle || '').trim();
  if (!clean) return { setup: '', punch: '封面排版', full: '封面排版', lines: ['封面排版'] };
  if (clean.includes('|')) {
    const parts = clean.split('|').map((s) => panguSpacing(s.trim())).filter(Boolean);
    if (parts.length >= 2) {
      return {
        setup: parts[0],
        punch: parts.slice(1).join(' '),
        full: parts.join(' '),
        lines: parts,
      };
    }
  }
  const spaced = panguSpacing(clean);
  if (keyword && spaced.includes(keyword) && spaced.length > keyword.length + 1) {
    const idx = spaced.indexOf(keyword);
    const before = spaced.slice(0, idx).trim();
    const after = spaced.slice(idx).trim();
    if (before.length >= 2 && after.length >= 2) {
      return { setup: before, punch: after, full: spaced, lines: [before, after] };
    }
  }
  const lines = balanceHeadline(spaced, 7);
  if (lines.length >= 2) {
    return {
      setup: lines[0],
      punch: lines.slice(1).join(''),
      full: spaced,
      lines,
    };
  }
  const mid = Math.max(2, Math.floor(spaced.length * 0.45));
  return {
    setup: spaced.length >= 5 ? spaced.slice(0, mid) : '',
    punch: spaced.length >= 5 ? spaced.slice(mid) : spaced,
    full: spaced,
    lines: spaced.length >= 5 ? [spaced.slice(0, mid), spaced.slice(mid)] : [spaced],
  };
}

function renderHeadlineArchitecture(headlineId, copy, boxW, boxH, pal, ink, accent, accentInk, opts = {}) {
  const compact = Boolean(opts.compact);
  const isVert = Boolean(opts.vertical);
  const hCls = opts.hCls || '';
  const maxW = Math.max(120, boxW - 12);
  const maxH = Math.max(64, boxH - 8);

  if (copy._ctx?.hideTitle) return '';
  if (copy._ctx?.abstractHero) {
    if (isVert) {
      return `<div class="cl-hero cl-tate ${hCls}" style="color:${ink}; max-height:${maxH}px;">${renderVerticalSpineHtml(copy.title)}</div>`;
    }
    const sz = Math.round(clamp(maxW * 0.145, 32, 56));
    return `<div class="cl-hero ${hCls}" style="font-size:${sz}px; color:${ink}; width:100%;">${renderAbstractHeroBarsHtml(copy._ctx)}</div>`;
  }

  if (isVert) {
    const chars = String(copy.title || '').replace(/\|/g, '').length || 6;
    const vPx = Math.round(clamp((maxH * 0.78) / (chars * 0.88), 32, compact ? 54 : 46));
    return `<div class="cl-hero cl-tate ${hCls}" style="font-size:${vPx}px; font-weight:900; color:${ink}; max-height:${maxH}px; letter-spacing:0.06em;">${renderVerticalSpineHtml(copy.title)}</div>`;
  }

  const parts = splitHeadlineParts(copy.title, copy.keyword);
  const baseMax = Math.round(clamp(Math.min(maxW * 0.21, maxH * 0.44), 30, compact ? 64 : 56));
  const punchPx = fitFontPx(parts.punch || parts.full, maxW * 0.94, baseMax, 24);
  const setupPx = Math.max(16, Math.round(punchPx * 0.56));
  const softLine = hexWithAlpha(ink, 0.34);
  const tagTxt = escapeHtml(copy.tag || copy.metaRight || 'ISSUE 01');
  const subTxt = copy.subline ? escapeHtml(panguSpacing(copy.subline)) : '';

  if (headlineId === 'monument-center') {
    const l1 = parts.setup ? `<div style="font-size:${setupPx}px; font-weight:700; opacity:0.8; letter-spacing:0.12em; margin-bottom:4px;">${escapeHtml(parts.setup)}</div>` : '';
    return `<div class="cl-hero ${hCls}" style="width:100%; text-align:center; color:${ink}; line-height:1.06;">
      ${l1}
      <div style="font-size:${punchPx}px; font-weight:900; letter-spacing:0.04em;">${escapeHtml(parts.punch)}</div>
      <div style="width:44px; height:3px; background:${accent}; margin:10px auto 0;"></div>
    </div>`;
  }

  if (headlineId === 'stepped-cascade') {
    const ls = parts.lines.length >= 2 ? parts.lines : [parts.setup || parts.full.slice(0, 4), parts.punch];
    const sz = fitFontPx(ls.reduce((a, b) => (visualUnits(a) > visualUnits(b) ? a : b), ''), maxW * 0.80, Math.round(baseMax * 0.92), 24);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; display:flex; flex-direction:column; gap:5px;">
      ${ls.slice(0, 3).map((ln, idx) => `<div style="font-size:${idx === ls.length - 1 ? sz : Math.round(sz * 0.84)}px; font-weight:${idx === ls.length - 1 ? 900 : 700}; padding-left:${idx * 14}%; line-height:1.05;">${escapeHtml(ln)}</div>`).join('')}
    </div>`;
  }

  if (headlineId === 'drop-cap-giant') {
    const cleanFull = parts.full.replace(/\s+/g, '');
    const first = cleanFull.slice(0, 1) || '排';
    const rest = cleanFull.slice(1) || '版美学';
    const capPx = Math.round(clamp(Math.min(maxH * 0.72, maxW * 0.30), 46, 94));
    const restLines = balanceHeadline(rest, 6);
    const restMax = restLines.reduce((a, b) => (visualUnits(a) > visualUnits(b) ? a : b), rest);
    const restPx = fitFontPx(restMax, Math.max(96, maxW - capPx - 18), Math.round(capPx * 0.50), 20);
    return `<div class="cl-hero ${hCls}" style="width:100%; display:flex; align-items:center; gap:12px; color:${ink};">
      <div style="font-size:${capPx}px; font-weight:900; line-height:0.88; padding:6px 10px; background:${accent}; color:${accentInk}; border-radius:6px; flex-shrink:0;">${escapeHtml(first)}</div>
      <div style="display:flex; flex-direction:column; gap:4px; min-width:0;">
        ${restLines.slice(0, 2).map((ln) => `<div style="font-size:${restPx}px; font-weight:900; line-height:1.08;">${escapeHtml(ln)}</div>`).join('')}
      </div>
    </div>`;
  }

  if (headlineId === 'dual-col-bar') {
    const leftPx = fitFontPx(parts.punch, maxW * 0.56, Math.round(baseMax * 0.94), 22);
    const rightTxt = parts.setup || copy.subline || '视觉手记';
    const rightPx = Math.round(clamp(leftPx * 0.42, 14, 22));
    return `<div class="cl-hero ${hCls}" style="width:100%; display:grid; grid-template-columns:1.35fr auto 0.95fr; gap:12px; align-items:center; color:${ink};">
      <div style="font-size:${leftPx}px; font-weight:900; line-height:1.04;">${escapeHtml(parts.punch)}</div>
      <div style="width:2.5px; height:86%; min-height:42px; background:${accent};"></div>
      <div style="font-size:${rightPx}px; font-weight:700; line-height:1.36; opacity:0.88;">${escapeHtml(rightTxt)}</div>
    </div>`;
  }

  if (headlineId === 'marker-highlight') {
    const pSz = fitFontPx(parts.punch, maxW * 0.88, Math.round(baseMax * 0.94), 24);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; display:flex; flex-direction:column; align-items:flex-start; gap:7px;">
      ${parts.setup ? `<div style="font-size:${Math.max(16, Math.round(pSz * 0.56))}px; font-weight:700; opacity:0.88;">${escapeHtml(parts.setup)}</div>` : ''}
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.06; background:${accent}; color:${accentInk}; padding:5px 12px; border-radius:4px;">${escapeHtml(parts.punch)}</div>
    </div>`;
  }

  if (headlineId === 'solid-outline-duo') {
    const pSz = fitFontPx(parts.punch, maxW * 0.92, Math.round(baseMax * 0.96), 24);
    const topTxt = parts.setup || parts.punch;
    const topSz = fitFontPx(topTxt, maxW * 0.92, Math.round(pSz * 0.78), 20);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; display:flex; flex-direction:column; gap:3px;">
      <div style="font-size:${topSz}px; font-weight:900; line-height:1.04; color:transparent; -webkit-text-stroke:2px ${ink};">${escapeHtml(topTxt)}</div>
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.02; color:${ink};">${escapeHtml(parts.punch)}</div>
    </div>`;
  }

  if (headlineId === 'ruled-swiss-rows') {
    const ls = parts.lines.length >= 2 ? parts.lines.slice(0, 2) : [parts.setup || 'EDITORIAL', parts.punch];
    const sz = fitFontPx(ls.reduce((a, b) => (visualUnits(a) > visualUnits(b) ? a : b), ''), maxW * 0.90, Math.round(baseMax * 0.88), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; border-top:2px solid ${ink};">
      ${ls.map((ln, idx) => `<div style="font-size:${idx === 1 ? sz : Math.round(sz * 0.72)}px; font-weight:${idx === 1 ? 900 : 700}; padding:6px 2px; border-bottom:${idx === ls.length - 1 ? 2 : 1}px solid ${softLine}; line-height:1.08; display:flex; justify-content:space-between; align-items:baseline;"><span>${escapeHtml(ln)}</span><span class="mono" style="font-size:11px; opacity:0.55;">0${idx + 1}</span></div>`).join('')}
    </div>`;
  }

  if (headlineId === 'prefix-index-num') {
    const idxNum = String(copy.tag || '01').replace(/[^0-9A-Z]/gi, '').slice(0, 2) || '01';
    const numPx = Math.round(clamp(baseMax * 1.15, 38, 72));
    const tPx = fitFontPx(parts.punch, Math.max(100, maxW - numPx * 1.15), Math.round(baseMax * 0.88), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; display:flex; align-items:flex-end; gap:10px; color:${ink};">
      <div class="mono" style="font-size:${numPx}px; font-weight:900; line-height:0.84; color:${accent}; flex-shrink:0; font-variant-numeric:lining-nums tabular-nums;">${escapeHtml(idxNum)}<span style="font-size:0.42em; opacity:0.55; color:${ink};">/</span></div>
      <div style="display:flex; flex-direction:column; gap:3px; min-width:0;">
        ${parts.setup ? `<div style="font-size:${Math.max(15, Math.round(tPx * 0.54))}px; font-weight:700; opacity:0.78;">${escapeHtml(parts.setup)}</div>` : ''}
        <div style="font-size:${tPx}px; font-weight:900; line-height:1.04;">${escapeHtml(parts.punch)}</div>
      </div>
    </div>`;
  }

  if (headlineId === 'bracket-enclosed') {
    const pSz = fitFontPx(parts.punch, maxW * 0.78, Math.round(baseMax * 0.90), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; text-align:center; color:${ink}; position:relative; padding:10px 18px; border-left:3.5px solid ${accent}; border-right:3.5px solid ${accent};">
      ${parts.setup ? `<div style="font-size:${Math.max(15, Math.round(pSz * 0.54))}px; font-weight:700; opacity:0.78; margin-bottom:4px;">${escapeHtml(parts.setup)}</div>` : ''}
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.06;">「${escapeHtml(parts.punch)}」</div>
    </div>`;
  }

  if (headlineId === 'tilted-poster-5') {
    const pSz = fitFontPx(parts.punch, maxW * 0.86, Math.round(baseMax * 0.92), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; transform:rotate(-3.5deg); transform-origin:left center;">
      ${parts.setup ? `<div style="font-size:${Math.max(15, Math.round(pSz * 0.54))}px; font-weight:700; letter-spacing:0.06em; opacity:0.82;">${escapeHtml(parts.setup)}</div>` : ''}
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.04; border-bottom:4px solid ${accent}; display:inline-block; padding-bottom:2px;">${escapeHtml(parts.punch)}</div>
    </div>`;
  }

  if (headlineId === 'sandwich-triad') {
    const pSz = fitFontPx(parts.punch, maxW * 0.92, Math.round(baseMax * 0.90), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; text-align:center; color:${ink}; display:flex; flex-direction:column; align-items:center; gap:5px;">
      <div class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.18em; padding:2px 10px; border:1.5px solid ${softLine}; border-radius:99px;">${tagTxt}</div>
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.04;">${escapeHtml(parts.punch)}</div>
      <div style="font-size:13px; font-weight:700; opacity:0.74; max-width:92%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(parts.setup || subTxt || 'CURATED EDITION')}</div>
    </div>`;
  }

  if (headlineId === 'echo-ghost-stack') {
    const pSz = fitFontPx(parts.punch, maxW * 0.88, Math.round(baseMax * 0.92), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; position:relative; padding:12px 0 4px; color:${ink};">
      <div aria-hidden="true" style="position:absolute; left:6px; top:-4px; font-size:${Math.round(pSz * 1.18)}px; font-weight:900; line-height:0.95; color:${accent}; opacity:0.22; pointer-events:none; white-space:nowrap; overflow:hidden; max-width:100%;">${escapeHtml(parts.punch)}</div>
      <div style="position:relative; z-index:2;">
        ${parts.setup ? `<div style="font-size:${Math.max(15, Math.round(pSz * 0.52))}px; font-weight:700; opacity:0.84; margin-bottom:2px;">${escapeHtml(parts.setup)}</div>` : ''}
        <div style="font-size:${pSz}px; font-weight:900; line-height:1.04;">${escapeHtml(parts.punch)}</div>
      </div>
    </div>`;
  }

  if (headlineId === 'pill-tag-collage') {
    const chunks = parts.lines.length >= 2 ? parts.lines : [parts.setup || '精选', parts.punch];
    const pSz = fitFontPx(chunks.reduce((a, b) => (visualUnits(a) > visualUnits(b) ? a : b), ''), maxW * 0.80, Math.round(baseMax * 0.82), 20);
    return `<div class="cl-hero ${hCls}" style="width:100%; display:flex; flex-direction:column; align-items:flex-start; gap:7px;">
      ${chunks.slice(0, 2).map((ch, idx) => {
        const bg = idx === 0 ? accent : ink;
        const fg = idx === 0 ? accentInk : ensureReadable(pal.bg, ink, { minLc: 70, minWcag: 6.0 });
        return `<span style="font-size:${idx === 0 ? Math.round(pSz * 0.72) : pSz}px; font-weight:900; line-height:1.08; background:${bg}; color:${fg}; padding:4px 12px; border-radius:6px; display:inline-block;">${escapeHtml(ch)}</span>`;
      }).join('')}
    </div>`;
  }

  if (headlineId === 'vertical-accent-mix') {
    const leadVert = (parts.setup || copy.tag || '手记').slice(0, 4);
    const pSz = fitFontPx(parts.punch, Math.max(96, maxW - 44), Math.round(baseMax * 0.94), 22);
    return `<div class="cl-hero ${hCls}" style="width:100%; display:flex; align-items:center; gap:10px; color:${ink};">
      <div style="writing-mode:vertical-rl; font-size:14px; font-weight:900; letter-spacing:0.22em; padding:6px 4px; border-right:2px solid ${accent}; color:${ink}; opacity:0.84; flex-shrink:0; max-height:${maxH}px;">${escapeHtml(leadVert)}</div>
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.06; min-width:0;">${escapeHtml(parts.punch)}</div>
    </div>`;
  }

  if (headlineId === 'edge-masthead-wide') {
    const lines = balanceHeadline(parts.punch || parts.full, 7);
    const longest = lines.reduce((a, b) => (visualUnits(a) > visualUnits(b) ? a : b), parts.punch || parts.full);
    const sz = fitFontPx(longest, maxW * 0.96, Math.round(baseMax * 1.08), 24);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; border-top:4px solid ${ink}; border-bottom:1.5px solid ${ink}; padding:6px 0;">
      ${parts.setup ? `<div style="font-size:${Math.max(14, Math.round(sz * 0.48))}px; font-weight:700; opacity:0.8; margin-bottom:3px; letter-spacing:0.08em;">${escapeHtml(parts.setup)}</div>` : ''}
      ${lines.map((ln) => `<div style="font-size:${sz}px; font-weight:900; line-height:1.02; letter-spacing:0.05em; text-align:justify; text-align-last:justify;">${escapeHtml(ln)}</div>`).join('')}
    </div>`;
  }

  if (headlineId === 'bilingual-overprint') {
    const latin = escapeHtml((copy.windowTitle || copy.brand || 'CURATED EDITION').toUpperCase().replace(/[^A-Z0-9 .·/-]/g, '') || 'ISSUE · NO.01');
    const pSz = fitFontPx(parts.punch, maxW * 0.92, Math.round(baseMax * 0.96), 24);
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; position:relative;">
      <div class="mono" style="font-size:11px; font-weight:700; letter-spacing:0.28em; color:${accent}; margin-bottom:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${latin}</div>
      ${parts.setup ? `<div style="font-size:${Math.max(15, Math.round(pSz * 0.54))}px; font-weight:700; opacity:0.80; line-height:1.15;">${escapeHtml(parts.setup)}</div>` : ''}
      <div style="font-size:${pSz}px; font-weight:900; line-height:1.04;">${escapeHtml(parts.punch)}</div>
    </div>`;
  }

  if (headlineId === 'char-grid-mosaic') {
    const targetStr = (parts.punch || parts.full).replace(/[\s|]/g, '');
    const chars = [...targetStr].slice(0, 12);
    const cols = chars.length <= 4 ? chars.length : chars.length <= 6 ? 3 : 4;
    const cellW = Math.floor((maxW - (cols - 1) * 6) / Math.max(1, cols));
    const rows = Math.ceil(chars.length / Math.max(1, cols));
    const sz = Math.round(clamp(Math.min(cellW * 0.62, (maxH * 0.72) / Math.max(1, rows) * 0.72), 18, 44));
    return `<div class="cl-hero ${hCls}" style="width:100%; color:${ink}; display:flex; flex-direction:column; gap:6px;">
      ${parts.setup ? `<div style="font-size:${Math.max(14, Math.round(sz * 0.56))}px; font-weight:700; opacity:0.8; letter-spacing:0.06em;">${escapeHtml(parts.setup)}</div>` : ''}
      <div style="width:100%; display:grid; grid-template-columns:repeat(${cols}, minmax(0, 1fr)); gap:6px;">
        ${chars.map((ch, idx) => {
          const hi = idx === chars.length - 1 || idx === 0;
          const cellBg = hi ? hexWithAlpha(accent, 0.22) : 'transparent';
          return `<div style="border:1.5px solid ${softLine}; background:${cellBg}; border-radius:4px; height:${Math.round(sz * 1.34)}px; display:flex; align-items:center; justify-content:center; font-size:${sz}px; font-weight:${hi ? 900 : 700}; line-height:1;">${escapeHtml(ch)}</div>`;
        }).join('')}
      </div>
    </div>`;
  }

  // Default 0: 'punch-contrast'
  const fitted = fitPunchHeadline(copy.title, maxW, baseMax, 24, copy.keyword);
  return `<div class="cl-hero ${hCls}" style="font-size:${fitted.size}px; color:${ink}; width:100%;">${fitted.html}</div>`;
}

/* =========================================================================
 * 5. Visual Slot Frame Renderer (10 Geometries + Multi-Photo / Totem / Glyph)
 * ========================================================================= */
function renderVisualContent(copy, pal, ink, boxW, boxH, imgIndex = 0) {
  const imgs = Array.isArray(copy._ctx?.effectiveImages) ? copy._ctx.effectiveImages : [];
  const fMode = copy._ctx?.focalMode || 'auto-art';
  const imgUrl = imgs.length ? imgs[imgIndex % imgs.length] : (fMode === 'user-image' ? copy._ctx?.effectiveImage : '');
  if (imgUrl && (fMode === 'user-image' || imgs.length > 0)) {
    const flt = getMediaFilterCss(copy._ctx?.mediaStyle || 'original');
    return `<img src="${imgUrl}" alt="" style="width:100%; height:100%; object-fit:cover; display:block; ${flt}"/>`;
  }
  const minSide = Math.min(boxW, boxH);
  const numPx = fitFontPx(copy.bigNum || '○', boxW * 0.74, Math.round(clamp(minSide * 0.44, 42, 112)), 36);
  return `<div class="cl-big-num mono" style="font-size:${numPx}px; font-weight:900; line-height:0.9; color:${ink}; display:flex; align-items:center; justify-content:center; width:100%; height:100%;">${renderBigNumHtml(copy.bigNum)}</div>`;
}

function renderFramedVisualBox(frameId, box, copy, pal, opts = {}) {
  const bg = opts.bg || pal.surface;
  const ink = opts.ink || ensureReadable(pal.ink, bg, { minLc: 60, minWcag: 4.5 });
  const borderCol = opts.borderCol || pal.ink;
  const imgIndex = opts.imgIndex || 0;
  const inner = opts.customInner || renderVisualContent(copy, pal, ink, box.w, box.h, imgIndex);

  let boxCss = `background:${bg}; overflow:hidden;`;
  let extraOverlay = '';
  let padCss = '';

  if (frameId === 'soft-rounded') {
    boxCss = `background:${bg}; border-radius:20px; border:1.5px solid ${hexWithAlpha(borderCol, 0.22)}; overflow:hidden; box-shadow:0 12px 28px ${pal.shadowKey};`;
  } else if (frameId === 'roman-arch') {
    const rTop = Math.round(box.w * 0.5);
    boxCss = `background:${bg}; border-radius:${rTop}px ${rTop}px 8px 8px; border:2px solid ${hexWithAlpha(borderCol, 0.48)}; overflow:hidden;`;
  } else if (frameId === 'portal-circle') {
    const d = Math.round(Math.min(box.w, box.h));
    const dx = Math.round((box.w - d) * 0.5);
    const dy = Math.round((box.h - d) * 0.5);
    return `<div style="position:absolute; left:${box.x + dx}px; top:${box.y + dy}px; width:${d}px; height:${d}px; z-index:${opts.z || 8}; border-radius:50%; background:${bg}; border:2.5px solid ${hexWithAlpha(borderCol, 0.55)}; overflow:hidden; display:flex; align-items:center; justify-content:center; ${opts.extraCss || ''}">${inner}</div>`;
  } else if (frameId === 'polaroid-matte') {
    const cap = escapeHtml(copy.tag || copy.metaRight || 'FRAME 01');
    return `<div style="position:absolute; left:${box.x}px; top:${box.y}px; width:${box.w}px; height:${box.h}px; z-index:${opts.z || 8}; background:#FAF8F2; color:#181818; border:1.5px solid rgba(20,20,20,0.22); border-radius:4px; padding:10px 10px 30px; box-shadow:0 14px 30px rgba(0,0,0,0.18); display:flex; flex-direction:column; ${opts.extraCss || ''}">
      <div style="flex:1; min-height:0; background:${bg}; overflow:hidden; display:flex; align-items:center; justify-content:center;">${inner}</div>
      <div class="mono" style="position:absolute; left:12px; right:12px; bottom:7px; font-size:10px; font-weight:700; letter-spacing:0.14em; color:#333; display:flex; justify-content:space-between;"><span>${cap}</span><span>3:4</span></div>
    </div>`;
  } else if (frameId === 'swiss-hairline-box') {
    boxCss = `background:${pal.bg}; border:1.5px solid ${hexWithAlpha(borderCol, 0.60)}; padding:10px; overflow:hidden;`;
    return `<div style="position:absolute; left:${box.x}px; top:${box.y}px; width:${box.w}px; height:${box.h}px; z-index:${opts.z || 8}; ${boxCss} ${opts.extraCss || ''}">
      <div style="width:100%; height:100%; background:${bg}; overflow:hidden; display:flex; align-items:center; justify-content:center;">${inner}</div>
    </div>`;
  } else if (frameId === 'brutal-offset-shadow') {
    boxCss = `background:${bg}; border:3px solid ${borderCol}; border-radius:8px; box-shadow:6px 6px 0 ${borderCol}; overflow:hidden;`;
  } else if (frameId === 'chamfer-cut') {
    const c = Math.round(Math.min(box.w, box.h) * 0.11);
    boxCss = `background:${bg}; clip-path:polygon(${c}px 0, 100% 0, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, 0 100%, 0 ${c}px); overflow:hidden;`;
  } else if (frameId === 'film-sprocket') {
    const holes = [];
    for (let y = 14; y < box.h - 10; y += 22) {
      holes.push(`<rect x="5" y="${y}" width="8" height="11" rx="2" fill="#FAF8F2" opacity="0.85"/>`);
      holes.push(`<rect x="${box.w - 13}" y="${y}" width="8" height="11" rx="2" fill="#FAF8F2" opacity="0.85"/>`);
    }
    boxCss = `background:#141519; border-radius:4px; overflow:hidden;`;
    padCss = `padding:8px 18px;`;
    extraOverlay = `<svg viewBox="0 0 ${box.w} ${box.h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:4;">${holes.join('')}</svg>`;
    return `<div style="position:absolute; left:${box.x}px; top:${box.y}px; width:${box.w}px; height:${box.h}px; z-index:${opts.z || 8}; ${boxCss} ${padCss} ${opts.extraCss || ''}">
      <div style="width:100%; height:100%; background:${bg}; overflow:hidden; display:flex; align-items:center; justify-content:center; position:relative; z-index:2;">${inner}</div>
      ${extraOverlay}
    </div>`;
  } else if (frameId === 'stamp-perforated') {
    const dots = [];
    for (let x = 14; x < box.w - 6; x += 18) {
      dots.push(`<circle cx="${x}" cy="0" r="4.5" fill="${pal.bg}"/>`);
      dots.push(`<circle cx="${x}" cy="${box.h}" r="4.5" fill="${pal.bg}"/>`);
    }
    for (let y = 14; y < box.h - 6; y += 18) {
      dots.push(`<circle cx="0" cy="${y}" r="4.5" fill="${pal.bg}"/>`);
      dots.push(`<circle cx="${box.w}" cy="${y}" r="4.5" fill="${pal.bg}"/>`);
    }
    boxCss = `background:${bg}; border:1.5px solid ${hexWithAlpha(borderCol, 0.35)}; overflow:hidden;`;
    extraOverlay = `<svg viewBox="0 0 ${box.w} ${box.h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:4;">${dots.join('')}</svg>`;
  } else {
    // clean-bleed
    boxCss = `background:${bg}; border:1px solid ${hexWithAlpha(borderCol, 0.16)}; overflow:hidden;`;
  }

  return `<div style="position:absolute; left:${box.x}px; top:${box.y}px; width:${box.w}px; height:${box.h}px; z-index:${opts.z || 8}; display:flex; align-items:center; justify-content:center; ${boxCss} ${padCss} ${opts.extraCss || ''}">
    ${inner}
    ${extraOverlay}
  </div>`;
}

/* =========================================================================
 * 6. Editorial Margin & Chrome Systems (8 Systems, Safe-Zone Compliant)
 * ========================================================================= */
function renderEditorialChrome(chromeId, spec, grid, safe, copy, pal) {
  if (chromeId === 'minimal-zero') return '';
  const { w, h } = grid;
  const ink = pal.ink;
  const faint = hexWithAlpha(ink, 0.42);
  const brand = escapeHtml(copy.brand || 'CHOOSELOVE');
  const tag = escapeHtml(copy.tag || spec.catalogCode);
  const topY = Math.max(14, safe.sy - 24);
  const botY = Math.max(14, h - safe.sy - safe.sh - 20);
  const rightSafe = Math.max(16, w - safe.sx - safe.sw);

  if (chromeId === 'magazine-header') {
    return `<div style="position:absolute; left:${safe.sx}px; right:${rightSafe}px; top:${topY}px; z-index:16; display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid ${faint}; padding-bottom:4px; pointer-events:none;">
      <span class="mono" style="font-size:10px; font-weight:900; letter-spacing:0.16em; color:${ink};">${brand}</span>
      <span class="mono" style="font-size:10px; font-weight:700; letter-spacing:0.14em; color:${ink}; opacity:0.72;">${tag} · ${spec.catalogCode}</span>
    </div>`;
  }

  if (chromeId === 'four-corner-ticks') {
    const m = 16;
    const arm = 14;
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:16;">
      <path d="M ${m} ${m + arm} V ${m} H ${m + arm} M ${w - m - arm} ${m} H ${w - m} V ${m + arm} M ${m} ${h - m - arm} V ${h - m} H ${m + arm} M ${w - m - arm} ${h - m} H ${w - m} V ${h - m - arm}" fill="none" stroke="${ink}" stroke-width="1.8" opacity="0.58"/>
    </svg>`;
  }

  if (chromeId === 'bottom-index-bar') {
    const fLeft = escapeHtml(copy.footerLeft || copy.subline || 'EDITORIAL LAYOUT');
    return `<div style="position:absolute; left:${safe.sx}px; right:${rightSafe}px; bottom:${botY}px; z-index:16; display:flex; justify-content:space-between; align-items:center; border-top:1.5px solid ${faint}; padding-top:4px; pointer-events:none;">
      <span style="font-size:10.5px; font-weight:700; color:${ink}; opacity:0.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:65%;">${fLeft}</span>
      <span class="mono" style="font-size:10px; font-weight:900; letter-spacing:0.12em; color:${ink}; opacity:0.68;">${spec.catalogCode}</span>
    </div>`;
  }

  if (chromeId === 'left-margin-rail') {
    return `<div class="mono" style="position:absolute; left:${Math.max(8, safe.sx - 20)}px; top:${safe.sy}px; bottom:${Math.max(16, h - safe.sy - safe.sh)}px; z-index:16; writing-mode:vertical-rl; font-size:9.5px; font-weight:700; letter-spacing:0.22em; color:${ink}; opacity:0.56; border-right:1px solid ${faint}; padding-right:4px; pointer-events:none;">${spec.catalogCode} · ${brand}</div>`;
  }

  if (chromeId === 'obi-ribbon-tag') {
    const fg = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 60, minWcag: 4.5 });
    return `<div class="mono" style="position:absolute; right:${rightSafe}px; top:${topY}px; z-index:16; background:${pal.accent1}; color:${fg}; font-size:10.5px; font-weight:900; letter-spacing:0.14em; padding:4px 11px; border-radius:2px; box-shadow:0 4px 12px rgba(0,0,0,0.14); pointer-events:none;">${tag}</div>`;
  }

  if (chromeId === 'marquee-ticker') {
    const stripBg = pal.ink;
    const stripFg = ensureReadable(pal.bg, stripBg, { minLc: 72, minWcag: 6.5 });
    const rep = `${tag} · ${brand} · ${spec.catalogCode} · `;
    return `<div class="mono" style="position:absolute; left:0; right:0; top:${Math.max(0, safe.sy - 28)}px; height:22px; z-index:16; background:${stripBg}; color:${stripFg}; font-size:10px; font-weight:900; letter-spacing:0.18em; display:flex; align-items:center; overflow:hidden; white-space:nowrap; padding:0 14px; pointer-events:none;">${rep}${rep}${rep}</div>`;
  }

  if (chromeId === 'swiss-ruler-ticks') {
    const ticks = [];
    for (let x = 20; x < w - 16; x += 18) {
      const len = x % 72 === 0 ? 11 : 5;
      ticks.push(`<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="${ink}" stroke-width="1.3" opacity="0.45"/>`);
      ticks.push(`<line x1="${x}" y1="${h}" x2="${x}" y2="${h - len}" stroke="${ink}" stroke-width="1.3" opacity="0.45"/>`);
    }
    return `<svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:16;">${ticks.join('')}</svg>`;
  }

  return '';
}

/* =========================================================================
 * 7. Master 36-Zone Structural Layout Renderer (4-Aspect Safe)
 * ========================================================================= */
function renderSublineHtml(copy, ink, align = 'left') {
  if (copy._ctx?.abstractHero || copy._ctx?.hideTitle || !copy.subline) return '';
  return `<div style="font-size:13.5px; font-weight:700; color:${ink}; opacity:0.78; text-align:${align}; line-height:1.4; margin-top:8px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">${escapeHtml(panguSpacing(copy.subline))}</div>`;
}

function renderLayoutCatalogSpec(spec, { grid, pal, copy, typoTreat }) {
  const { w, h, pad, spec: aspectSpec } = grid;
  const compact = isCompactAspect(aspectSpec);
  const spaceMeta = LAYOUT_SPACES[spec.indices[4]];
  const zoneMeta = LAYOUT_ZONES[spec.indices[0]];
  const hCls = typoTreat?.heroClass || '';

  const extraMatte = spaceMeta.matte ? 20 : 0;
  const chromeTopExtra = spec.chrome === 'magazine-header' || spec.chrome === 'marquee-ticker' ? 14 : 0;
  const chromeBotExtra = spec.chrome === 'bottom-index-bar' ? 14 : 0;
  const chromeLeftExtra = spec.chrome === 'left-margin-rail' ? 14 : 0;

  const pTop = Math.round(pad.top * (aspectSpec.id === '9:16' ? 1.0 : spaceMeta.padMult) + extraMatte + chromeTopExtra);
  const pBot = Math.round(pad.bottom * (aspectSpec.id === '9:16' ? 1.0 : spaceMeta.padMult) + extraMatte + chromeBotExtra);
  const pLeft = Math.round(pad.left * spaceMeta.padMult + extraMatte + chromeLeftExtra);
  const pRight = Math.round(footRightPad(grid, pad.right * spaceMeta.padMult) + extraMatte);

  const safe = {
    sx: pLeft,
    sy: pTop,
    sw: Math.max(200, w - pLeft - pRight),
    sh: Math.max(210, h - pTop - pBot),
  };

  const gap = Math.round(clamp(Math.min(safe.sw, safe.sh) * 0.042, 12, 24));
  const r = spaceMeta.ratio;
  const inkOnBg = ensureReadable(pal.ink, pal.bg, { minLc: 66, minWcag: 5.0 });
  const accentOnBg = ensureReadable(pal.accent1, pal.bg, { minLc: 42, minWcag: 3.0 });
  const accentInk = ensureReadable(pal.onAccent1, pal.accent1, { minLc: 64, minWcag: 4.8 });
  const softSurf = mixOklch(pal.bg, pal.accent2, 0.14);
  const softTint = mixOklch(pal.bg, pal.accent1, 0.16);
  const matteHtml = spaceMeta.matte
    ? `<div style="position:absolute; inset:0; border:16px solid ${pal.surface}; box-shadow:inset 0 0 0 1.5px ${hexWithAlpha(pal.ink, 0.28)}; pointer-events:none; z-index:15;"></div>`
    : '';

  const head = (box, opts = {}) =>
    renderHeadlineArchitecture(
      spec.headline,
      copy,
      box.w,
      box.h,
      pal,
      opts.ink || inkOnBg,
      opts.accent || accentOnBg,
      opts.accentInk || accentInk,
      { compact, hCls, vertical: opts.vertical }
    );

  const frameBox = (box, opts = {}) => renderFramedVisualBox(spec.frame, box, copy, pal, opts);
  const chromeHtml = renderEditorialChrome(spec.chrome, spec, grid, safe, copy, pal);
  const zone = spec.zone;

  let bodyHtml = '';

  if (zone === 'xhs-top-hero-bot-visual') {
    const hh = Math.round(safe.sh * (1 - r) - gap * 0.5);
    const vh = safe.sh - hh - gap;
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: hh };
    const vBox = { x: safe.sx, y: safe.sy + hh + gap, w: safe.sw, h: vh };
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">
        ${head(hBox)}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'xhs-top-visual-bot-hero') {
    const vh = Math.round(safe.sh * r - gap * 0.5);
    const hh = safe.sh - vh - gap;
    const vBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: vh };
    const hBox = { x: safe.sx, y: safe.sy + vh + gap, w: safe.sw, h: hh };
    bodyHtml = `
      ${frameBox(vBox, { bg: pal.surface })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">
        ${head(hBox)}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>`;
  } else if (zone === 'magazine-masthead-bleed') {
    const mastH = Math.round(safe.sh * 0.30);
    const vBox = { x: safe.sx, y: safe.sy + mastH + gap, w: safe.sw, h: safe.sh - mastH - gap };
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: mastH };
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; border-top:4px solid ${inkOnBg}; border-bottom:1.5px solid ${inkOnBg}; display:flex; flex-direction:column; justify-content:center; padding:8px 0;">
        ${head(hBox)}
      </div>
      ${frameBox(vBox, { bg: softSurf })}`;
  } else if (zone === 'editorial-split-left-type' || zone === 'editorial-split-right-type') {
    const leftType = zone === 'editorial-split-left-type';
    const w1 = Math.round(safe.sw * (leftType ? 0.52 : 0.46) - gap * 0.5);
    const w2 = safe.sw - w1 - gap;
    const hBox = leftType
      ? { x: safe.sx, y: safe.sy, w: w1, h: safe.sh }
      : { x: safe.sx + w1 + gap, y: safe.sy, w: w2, h: safe.sh };
    const vBox = leftType
      ? { x: safe.sx + w1 + gap, y: safe.sy, w: w2, h: safe.sh }
      : { x: safe.sx, y: safe.sy, w: w1, h: safe.sh };
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center; padding-right:4px;">
        ${head(hBox)}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'swiss-asymmetric-tl-br' || zone === 'swiss-asymmetric-tr-bl') {
    const tlHero = zone === 'swiss-asymmetric-tl-br';
    const hW = Math.round(safe.sw * 0.72);
    const hH = Math.round(safe.sh * 0.42);
    const vW = Math.round(safe.sw * 0.64);
    const vH = safe.sh - hH - gap;
    const hBox = tlHero
      ? { x: safe.sx, y: safe.sy, w: hW, h: hH }
      : { x: safe.sx, y: safe.sy + vH + gap, w: hW, h: hH };
    const vBox = tlHero
      ? { x: safe.sx + safe.sw - vW, y: safe.sy + hH + gap, w: vW, h: vH }
      : { x: safe.sx + safe.sw - vW, y: safe.sy, w: vW, h: vH };
    const lineY = tlHero ? safe.sy + hH + Math.round(gap * 0.5) : safe.sy + vH + Math.round(gap * 0.5);
    bodyHtml = `
      <div style="position:absolute; left:${safe.sx}px; top:${lineY}px; width:${safe.sw}px; height:1.5px; background:${hexWithAlpha(inkOnBg, 0.35)}; z-index:6;"></div>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">
        ${head(hBox)}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>
      ${frameBox(vBox, { bg: softTint })}`;
  } else if (zone === 'pure-typo-monolith') {
    const hBox = { x: safe.sx + 16, y: safe.sy + Math.round(safe.sh * 0.18), w: safe.sw - 32, h: Math.round(safe.sh * 0.54) };
    const cardInner = `<div style="width:100%; height:100%; padding:22px; display:flex; flex-direction:column; justify-content:space-between; color:${inkOnBg};">
      <div class="mono" style="font-size:11px; font-weight:900; letter-spacing:0.2em; opacity:0.65;">${escapeHtml(copy.tag || spec.catalogCode)}</div>
      <div>${head(hBox)}${renderSublineHtml(copy, inkOnBg)}</div>
      <div style="display:flex; justify-content:space-between; border-top:1.5px solid ${hexWithAlpha(inkOnBg, 0.25)}; padding-top:10px; font-size:11px; font-weight:700; opacity:0.72;"><span>${escapeHtml(copy.brand || 'TYPO MONOLITH')}</span><span class="mono">${spec.catalogCode}</span></div>
    </div>`;
    bodyHtml = frameBox({ x: safe.sx, y: safe.sy, w: safe.sw, h: safe.sh }, { bg: pal.surface, ink: inkOnBg, customInner: cardInner });
  } else if (zone === 'pure-typo-broadsheet') {
    const hBox = { x: safe.sx, y: safe.sy + 38, w: safe.sw, h: Math.round(safe.sh * 0.44) };
    const colH = Math.max(88, safe.sh - hBox.h - 62);
    const leadTxt = escapeHtml(panguSpacing(copy.lead || copy.subline || '用清晰的结构建立第一眼视觉秩序'));
    const footTxt = escapeHtml(panguSpacing(copy.footerLeft || '纯排版力量不依赖堆砌装饰'));
    bodyHtml = `
      <div style="position:absolute; left:${safe.sx}px; top:${safe.sy}px; width:${safe.sw}px; height:28px; border-top:3px solid ${inkOnBg}; border-bottom:1.5px solid ${inkOnBg}; display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:900; letter-spacing:0.14em; color:${inkOnBg}; z-index:12;">
        <span>${escapeHtml(copy.brand || 'THE COVER JOURNAL')}</span>
        <span class="mono">${spec.catalogCode}</span>
      </div>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      <div style="position:absolute; left:${safe.sx}px; top:${hBox.y + hBox.h + 14}px; width:${safe.sw}px; height:${colH}px; border-top:2px solid ${inkOnBg}; padding-top:12px; display:grid; grid-template-columns:1fr 1fr; gap:16px; color:${inkOnBg}; z-index:12;">
        <div style="font-size:13px; font-weight:700; line-height:1.55; border-right:1px solid ${hexWithAlpha(inkOnBg, 0.25)}; padding-right:12px;">${leadTxt}</div>
        <div style="font-size:13px; font-weight:700; line-height:1.55; opacity:0.82;">${footTxt}</div>
      </div>`;
  } else if (zone === 'center-belt-obi') {
    const beltH = Math.round(safe.sh * 0.34);
    const beltY = safe.sy + Math.round((safe.sh - beltH) * 0.5);
    const beltBg = pal.ink;
    const beltInk = ensureReadable(pal.bg, beltBg, { minLc: 72, minWcag: 6.5 });
    const vBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: safe.sh };
    const hBox = { x: safe.sx + 16, y: beltY, w: safe.sw - 32, h: beltH };
    bodyHtml = `
      ${frameBox(vBox, { bg: softSurf, z: 6 })}
      <div style="position:absolute; left:0; right:0; top:${beltY}px; height:${beltH}px; z-index:13; background:${beltBg}; border-top:3px solid ${pal.accent1}; border-bottom:3px solid ${pal.accent1}; padding:10px ${safe.sx + 12}px; display:flex; flex-direction:column; justify-content:center; box-shadow:0 14px 32px rgba(0,0,0,0.28);">
        ${head(hBox, { ink: beltInk, accent: pal.accent1, accentInk })}
      </div>`;
  } else if (zone === 'gallery-plinth-center') {
    const vW = Math.round(safe.sw * 0.72);
    const vH = Math.round(safe.sh * 0.54);
    const vBox = { x: safe.sx + Math.round((safe.sw - vW) * 0.5), y: safe.sy, w: vW, h: vH };
    const hBox = { x: safe.sx + 12, y: safe.sy + vH + gap, w: safe.sw - 24, h: safe.sh - vH - gap };
    bodyHtml = `
      ${frameBox(vBox, { bg: pal.surface })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; border-top:1.5px solid ${hexWithAlpha(inkOnBg, 0.35)}; padding-top:10px; display:flex; flex-direction:column; justify-content:center;">
        ${head(hBox)}
      </div>`;
  } else if (zone === 'cinema-letterbox-band') {
    const barH = Math.round(h * 0.13);
    const vBox = { x: safe.sx, y: Math.max(barH + 12, safe.sy), w: safe.sw, h: Math.max(120, h - barH * 2 - 24) };
    const subH = Math.round(safe.sh * 0.24);
    const hBox = { x: safe.sx + 14, y: vBox.y + vBox.h - subH - 12, w: safe.sw - 28, h: subH };
    const subInk = '#FAF3D1';
    bodyHtml = `
      <div style="position:absolute; left:0; right:0; top:0; height:${barH}px; background:#0C0D12; z-index:11;"></div>
      <div style="position:absolute; left:0; right:0; bottom:0; height:${barH}px; background:#0C0D12; z-index:11; display:flex; align-items:center; justify-content:space-between; padding:0 ${safe.sx}px; color:rgba(255,255,255,0.65); font-size:10px; letter-spacing:0.2em;" class="mono"><span>2.39:1 SCOPE</span><span>${spec.catalogCode}</span></div>
      ${frameBox(vBox, { bg: pal.surface, z: 7 })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:13; background:rgba(12,13,18,0.84); border-top:2px solid ${pal.accent2}; padding:10px 14px; display:flex; align-items:center; border-radius:4px;">
        ${head(hBox, { ink: subInk, accent: pal.accent2, accentInk: ensureReadable('#141414', pal.accent2, { minLc: 60, minWcag: 4.5 }) })}
      </div>`;
  } else if (zone === 'vertical-spine-right' || zone === 'vertical-spine-left') {
    const rightSpine = zone === 'vertical-spine-right';
    const spineW = Math.round(clamp(safe.sw * 0.24, 92, 126));
    const vW = safe.sw - spineW - gap;
    const hBox = rightSpine
      ? { x: safe.sx + vW + gap, y: safe.sy, w: spineW, h: safe.sh }
      : { x: safe.sx, y: safe.sy, w: spineW, h: safe.sh };
    const vBox = rightSpine
      ? { x: safe.sx, y: safe.sy, w: vW, h: safe.sh }
      : { x: safe.sx + spineW + gap, y: safe.sy, w: vW, h: safe.sh };
    bodyHtml = `
      ${frameBox(vBox, { bg: pal.surface })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; border-${rightSpine ? 'left' : 'right'}:1.5px solid ${hexWithAlpha(inkOnBg, 0.36)}; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:8px 4px;">
        ${head(hBox, { vertical: true })}
      </div>`;
  } else if (zone === 'l-frame-corner-wrap') {
    const topBandH = Math.round(safe.sh * 0.32);
    const leftColW = Math.round(safe.sw * 0.26);
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: topBandH };
    const sideBox = { x: safe.sx, y: safe.sy + topBandH + gap, w: leftColW, h: safe.sh - topBandH - gap };
    const vBox = { x: safe.sx + leftColW + gap, y: safe.sy + topBandH + gap, w: safe.sw - leftColW - gap, h: safe.sh - topBandH - gap };
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; border-bottom:2.5px solid ${inkOnBg}; display:flex; align-items:center;">${head(hBox)}</div>
      <div style="position:absolute; left:${sideBox.x}px; top:${sideBox.y}px; width:${sideBox.w}px; height:${sideBox.h}px; z-index:11; border-right:2px solid ${hexWithAlpha(inkOnBg, 0.32)}; padding-right:10px; display:flex; flex-direction:column; justify-content:space-between; color:${inkOnBg};">
        <div class="mono" style="font-size:11px; font-weight:900; color:${accentOnBg};">${escapeHtml(copy.tag || 'INDEX')}</div>
        <div style="font-size:12px; font-weight:700; line-height:1.5; opacity:0.82;">${escapeHtml(panguSpacing(copy.subline || 'L型结构锚定主视觉'))}</div>
        <div class="mono" style="font-size:10px; opacity:0.6;">${spec.catalogCode}</div>
      </div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'bento-triptych-top' || zone === 'bento-triptych-bot') {
    const bentoTop = zone === 'bento-triptych-top';
    const bH = Math.round(safe.sh * 0.54);
    const hH = safe.sh - bH - gap;
    const hY = bentoTop ? safe.sy + bH + gap : safe.sy;
    const bY = bentoTop ? safe.sy : safe.sy + hH + gap;
    const bigW = Math.round(safe.sw * 0.60 - gap * 0.5);
    const smW = safe.sw - bigW - gap;
    const smH = Math.round((bH - gap) * 0.5);
    const hBox = { x: safe.sx, y: hY, w: safe.sw, h: hH };
    const cardA = { x: safe.sx, y: bY, w: bigW, h: bH };
    const cardB = { x: safe.sx + bigW + gap, y: bY, w: smW, h: smH };
    const cardC = { x: safe.sx + bigW + gap, y: bY + smH + gap, w: smW, h: bH - smH - gap };
    const tagInk = ensureReadable(pal.onAccent2, pal.accent2, { minLc: 60, minWcag: 4.5 });
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">${head(hBox)}</div>
      ${frameBox(cardA, { bg: pal.surface, imgIndex: 0 })}
      ${frameBox(cardB, { bg: pal.accent2, ink: tagInk, customInner: `<div style="padding:10px; text-align:center; color:${tagInk};"><div class="mono" style="font-size:24px; font-weight:900;">${escapeHtml(copy.tag || '01')}</div><div style="font-size:11px; font-weight:700; opacity:0.85; margin-top:4px;">${escapeHtml(copy.metaLeft || '精选')}</div></div>` })}
      ${frameBox(cardC, { bg: softSurf, imgIndex: 1 })}`;
  } else if (zone === 'polaroid-floating-stage') {
    const vW = Math.round(safe.sw * 0.76);
    const vH = Math.round(safe.sh * 0.54);
    const vBox = { x: safe.sx + Math.round((safe.sw - vW) * 0.5), y: safe.sy + 8, w: vW, h: vH };
    const hBox = { x: safe.sx, y: safe.sy + vH + gap + 8, w: safe.sw, h: Math.max(84, safe.sh - vH - gap - 8) };
    bodyHtml = `
      ${frameBox(vBox, { bg: pal.surface, extraCss: 'transform:rotate(-2.5deg);' })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">
        ${head(hBox)}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>`;
  } else if (zone === 'diagonal-curtain-split') {
    const hBox = { x: safe.sx, y: safe.sy, w: Math.round(safe.sw * 0.78), h: Math.round(safe.sh * 0.42) };
    const vBox = { x: safe.sx + Math.round(safe.sw * 0.24), y: safe.sy + hBox.h + gap, w: Math.round(safe.sw * 0.76), h: safe.sh - hBox.h - gap };
    bodyHtml = `
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
        <polygon points="0,${Math.round(h * 0.62)} ${w},${Math.round(h * 0.28)} ${w},${h} 0,${h}" fill="${hexWithAlpha(pal.accent1, 0.22)}"/>
        <line x1="0" y1="${Math.round(h * 0.62)}" x2="${w}" y2="${Math.round(h * 0.28)}" stroke="${pal.accent1}" stroke-width="3"/>
      </svg>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'index-catalog-rail') {
    const railW = Math.round(clamp(safe.sw * 0.20, 68, 96));
    const mainW = safe.sw - railW - gap;
    const hH = Math.round(safe.sh * 0.38);
    const hBox = { x: safe.sx + railW + gap, y: safe.sy, w: mainW, h: hH };
    const vBox = { x: safe.sx + railW + gap, y: safe.sy + hH + gap, w: mainW, h: safe.sh - hH - gap };
    bodyHtml = `
      <div style="position:absolute; left:${safe.sx}px; top:${safe.sy}px; width:${railW}px; height:${safe.sh}px; border-right:2px solid ${inkOnBg}; padding-right:8px; display:flex; flex-direction:column; justify-content:space-between; color:${inkOnBg}; z-index:12;">
        <div class="mono" style="font-size:22px; font-weight:900; line-height:1;">01</div>
        <div style="display:flex; flex-direction:column; gap:6px; font-size:10px; font-weight:700; opacity:0.72;" class="mono">
          <span>SEC · A</span><span>SEC · B</span><span>SEC · C</span>
        </div>
        <div class="mono" style="font-size:9.5px; opacity:0.65;">${spec.catalogCode}</div>
      </div>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'floating-island-plaque') {
    const isW = Math.round(safe.sw * 0.84);
    const isH = Math.round(safe.sh * 0.78);
    const isX = safe.sx + Math.round((safe.sw - isW) * 0.5);
    const isY = safe.sy + Math.round((safe.sh - isH) * 0.5);
    const vH = Math.round(isH * 0.52);
    const hBox = { x: 0, y: 0, w: isW - 28, h: isH - vH - 36 };
    const cardInk = ensureReadable(pal.surfaceInk, pal.surface, { minLc: 66, minWcag: 5.0 });
    const inner = `<div style="width:100%; height:100%; padding:14px; display:flex; flex-direction:column; gap:12px;">
      <div style="height:${vH}px; background:${softSurf}; border-radius:8px; overflow:hidden; display:flex; align-items:center; justify-content:center;">${renderVisualContent(copy, pal, cardInk, isW - 28, vH, 0)}</div>
      <div style="flex:1; display:flex; flex-direction:column; justify-content:center;">${head(hBox, { ink: cardInk })}</div>
    </div>`;
    bodyHtml = `
      <div style="position:absolute; inset:0; background:linear-gradient(135deg, ${hexWithAlpha(pal.accent1, 0.24)}, ${hexWithAlpha(pal.accent2, 0.24)}); z-index:1;"></div>
      ${frameBox({ x: isX, y: isY, w: isW, h: isH }, { bg: pal.surface, ink: cardInk, customInner: inner, z: 12 })}`;
  } else if (zone === 'corner-pin-whitespace') {
    const hBox = { x: safe.sx, y: safe.sy, w: Math.round(safe.sw * 0.74), h: Math.round(safe.sh * 0.32) };
    const vW = Math.round(safe.sw * 0.44);
    const vH = Math.round(safe.sh * 0.34);
    const vBox = { x: safe.sx + safe.sw - vW, y: safe.sy + safe.sh - vH, w: vW, h: vH };
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12;">${head(hBox)}</div>
      <div style="position:absolute; left:${safe.sx}px; bottom:${Math.max(20, h - safe.sy - safe.sh)}px; max-width:${Math.round(safe.sw * 0.48)}px; z-index:12;">${renderSublineHtml(copy, inkOnBg)}</div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'overlap-watermark-stage') {
    const wmChar = escapeHtml(String(copy.glyph || copy.title || '版').replace(/[\s|]/g, '').slice(0, 1) || '版');
    const hBox = { x: safe.sx, y: safe.sy + Math.round(safe.sh * 0.14), w: safe.sw, h: Math.round(safe.sh * 0.38) };
    const vBox = { x: safe.sx + Math.round(safe.sw * 0.12), y: safe.sy + Math.round(safe.sh * 0.54), w: Math.round(safe.sw * 0.76), h: Math.round(safe.sh * 0.44) };
    bodyHtml = `
      <div aria-hidden="true" style="position:absolute; right:-14px; top:${safe.sy - 20}px; font-size:${Math.round(Math.min(w, h) * 0.62)}px; font-weight:900; line-height:0.85; color:${pal.accent1}; opacity:0.13; pointer-events:none; z-index:3;">${wmChar}</div>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">${head(hBox)}${renderSublineHtml(copy, inkOnBg)}</div>
      ${frameBox(vBox, { bg: pal.surface, z: 9 })}`;
  } else if (zone === 'double-curtain-inset') {
    const topH = Math.round(safe.sh * 0.32);
    const botH = Math.round(safe.sh * 0.32);
    const midH = safe.sh - topH - botH - gap * 2;
    const vTop = { x: safe.sx, y: safe.sy, w: safe.sw, h: topH };
    const hBox = { x: safe.sx, y: safe.sy + topH + gap, w: safe.sw, h: Math.max(82, midH) };
    const vBot = { x: safe.sx, y: safe.sy + safe.sh - botH, w: safe.sw, h: botH };
    bodyHtml = `
      ${frameBox(vTop, { bg: softTint, imgIndex: 0 })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox(vBot, { bg: softSurf, imgIndex: 1 })}`;
  } else if (zone === 'checklist-editorial-card') {
    const hH = Math.round(safe.sh * 0.36);
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: hH };
    const listY = safe.sy + hH + gap;
    const listH = safe.sh - hH - gap;
    const bullets = [
      panguSpacing(copy.lead || '结构层级清晰，三秒锁定重点'),
      panguSpacing(copy.subline || '大留白配强反差主标，180px 信息流稳赢'),
      panguSpacing(copy.footerLeft || '无须复杂滤镜，纯靠排版立住高级感'),
    ];
    const listInner = `<div style="width:100%; height:100%; padding:16px 18px; display:flex; flex-direction:column; justify-content:space-around; color:${inkOnBg};">
      ${bullets.map((txt, idx) => `<div style="display:flex; align-items:flex-start; gap:10px; border-bottom:${idx < 2 ? `1px dashed ${hexWithAlpha(inkOnBg, 0.22)}` : 'none'}; padding-bottom:${idx < 2 ? 8 : 0}px;">
        <span class="mono" style="flex-shrink:0; width:24px; height:24px; border-radius:6px; background:${pal.accent1}; color:${accentInk}; font-size:12px; font-weight:900; display:flex; align-items:center; justify-content:center;">0${idx + 1}</span>
        <span style="font-size:14px; font-weight:700; line-height:1.42;">${escapeHtml(txt)}</span>
      </div>`).join('')}
    </div>`;
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox({ x: safe.sx, y: listY, w: safe.sw, h: listH }, { bg: pal.surface, ink: inkOnBg, customInner: listInner })}`;
  } else if (zone === 'quote-book-spread') {
    const hBox = { x: safe.sx + 20, y: safe.sy + Math.round(safe.sh * 0.24), w: safe.sw - 40, h: Math.round(safe.sh * 0.44) };
    bodyHtml = `
      <div style="position:absolute; left:${safe.sx + 8}px; top:${safe.sy + 14}px; font-size:84px; font-weight:900; line-height:0.7; color:${pal.accent1}; opacity:0.5; z-index:5;">“</div>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">
        ${head(hBox)}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>
      <div style="position:absolute; left:${safe.sx + 20}px; right:${Math.max(20, w - safe.sx - safe.sw + 20)}px; bottom:${Math.max(24, h - safe.sy - safe.sh + 16)}px; border-top:1px solid ${hexWithAlpha(inkOnBg, 0.3)}; padding-top:8px; display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:${inkOnBg}; opacity:0.72; z-index:12;">
        <span>— ${escapeHtml(copy.brand || '阅读摘录')}</span>
        <span class="mono">${spec.catalogCode}</span>
      </div>`;
  } else if (zone === 'filmstrip-vertical-dock') {
    const dockW = Math.round(clamp(safe.sw * 0.26, 86, 128));
    const mainW = safe.sw - dockW - gap;
    const hH = Math.round(safe.sh * 0.40);
    const hBox = { x: safe.sx, y: safe.sy, w: mainW, h: hH };
    const vBox = { x: safe.sx, y: safe.sy + hH + gap, w: mainW, h: safe.sh - hH - gap };
    const cellH = Math.floor((safe.sh - 34) / 3);
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox(vBox, { bg: pal.surface, imgIndex: 0 })}
      <div style="position:absolute; left:${safe.sx + mainW + gap}px; top:${safe.sy}px; width:${dockW}px; height:${safe.sh}px; background:#141519; border-radius:6px; padding:8px; display:flex; flex-direction:column; gap:8px; z-index:11;">
        ${[0, 1, 2].map((k) => `<div style="flex:1; min-height:0; background:${k === 1 ? pal.accent1 : pal.surface}; border-radius:3px; overflow:hidden; display:flex; align-items:center; justify-content:center;">${renderVisualContent(copy, pal, inkOnBg, dockW - 16, cellH, k)}</div>`).join('')}
      </div>`;
  } else if (zone === 'horizon-eclipse-altar') {
    const midY = safe.sy + Math.round(safe.sh * 0.50);
    const orbD = Math.round(Math.min(safe.sw * 0.54, safe.sh * 0.42));
    const vBox = { x: safe.sx + Math.round((safe.sw - orbD) * 0.5), y: safe.sy + 6, w: orbD, h: orbD };
    const hBox = { x: safe.sx, y: midY + 14, w: safe.sw, h: safe.sy + safe.sh - midY - 14 };
    bodyHtml = `
      <div style="position:absolute; left:0; right:0; top:${midY}px; bottom:0; background:${hexWithAlpha(pal.accent1, 0.14)}; border-top:2px solid ${inkOnBg}; z-index:2;"></div>
      ${frameBox(vBox, { bg: pal.surface, z: 9 })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">${head(hBox)}${renderSublineHtml(copy, inkOnBg)}</div>`;
  } else if (zone === 'vellum-sleeve-wrap') {
    // Curated Favorite #1: Kyoto semi-translucent vellum sleeve wrapping lower half
    const vBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: safe.sh };
    const slH = Math.round(safe.sh * 0.44);
    const slY = safe.sy + safe.sh - slH - 14;
    const hBox = { x: safe.sx + 20, y: slY + 14, w: safe.sw - 40, h: slH - 28 };
    const sleeveBg = hexWithAlpha(pal.bg, 0.84);
    bodyHtml = `
      ${frameBox(vBox, { bg: softSurf, z: 6 })}
      <div style="position:absolute; left:${safe.sx - 6}px; right:${Math.max(10, w - safe.sx - safe.sw - 6)}px; top:${slY}px; height:${slH}px; z-index:13; background:${sleeveBg}; border-top:1.5px solid ${hexWithAlpha(inkOnBg, 0.42)}; border-bottom:1.5px solid ${hexWithAlpha(inkOnBg, 0.42)}; backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); padding:14px 20px; display:flex; flex-direction:column; justify-content:center; box-shadow:0 -8px 26px rgba(0,0,0,0.08);">
        ${head(hBox, { ink: inkOnBg })}
        ${renderSublineHtml(copy, inkOnBg)}
      </div>`;
  } else if (zone === 'zen-single-glyph-seal') {
    // Curated Favorite #2: 75% negative space + giant single focal glyph + red/accent hanko seal
    const glyph = escapeHtml(String(copy.glyph || copy.title || '静').replace(/[\s|]/g, '').slice(0, 1) || '静');
    const gPx = Math.round(clamp(Math.min(safe.sw, safe.sh) * 0.42, 88, 178));
    const hBox = { x: safe.sx + 10, y: safe.sy + Math.round(safe.sh * 0.68), w: safe.sw - 20, h: Math.round(safe.sh * 0.30) };
    const sealBg = pal.accent1;
    const sealInk = accentInk;
    bodyHtml = `
      <div style="position:absolute; left:${safe.sx}px; top:${safe.sy + Math.round(safe.sh * 0.08)}px; width:${safe.sw}px; height:${Math.round(safe.sh * 0.54)}px; display:flex; align-items:center; justify-content:center; z-index:9;">
        <div style="position:relative; display:inline-flex; align-items:center; justify-content:center;">
          <span style="font-size:${gPx}px; font-weight:900; line-height:0.95; color:${inkOnBg};">${glyph}</span>
          <span class="mono" style="position:absolute; right:-24px; bottom:4px; width:26px; height:26px; border-radius:4px; background:${sealBg}; color:${sealInk}; font-size:12px; font-weight:900; display:flex; align-items:center; justify-content:center; border:1.5px solid ${hexWithAlpha(inkOnBg, 0.3)};">印</span>
        </div>
      </div>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; border-top:1px solid ${hexWithAlpha(inkOnBg, 0.25)}; padding-top:10px; display:flex; flex-direction:column; justify-content:center;">${head(hBox)}</div>`;
  } else if (zone === 'duet-compare-split') {
    // Curated Favorite #3: Xiaohongshu viral Before/After or A vs B split comparison
    const hH = Math.round(safe.sh * 0.32);
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: hH };
    const cY = safe.sy + hH + gap;
    const cH = safe.sh - hH - gap;
    const halfW = Math.round((safe.sw - 12) * 0.5);
    const boxA = { x: safe.sx, y: cY, w: halfW, h: cH };
    const boxB = { x: safe.sx + halfW + 12, y: cY, w: safe.sw - halfW - 12, h: cH };
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox(boxA, { bg: softSurf, imgIndex: 0 })}
      ${frameBox(boxB, { bg: softTint, imgIndex: 1 })}
      <div class="mono" style="position:absolute; left:${safe.sx + halfW - 16}px; top:${cY + Math.round(cH * 0.5) - 20}px; width:44px; height:40px; border-radius:99px; background:${pal.ink}; color:${ensureReadable(pal.bg, pal.ink, { minLc: 70, minWcag: 6.0 })}; font-size:13px; font-weight:900; display:flex; align-items:center; justify-content:center; z-index:14; border:2px solid ${pal.accent1};">VS</div>`;
  } else if (zone === 'folded-corner-editorial') {
    // Curated Favorite #4: Editorial folded page dog-ear revealing contrasting under-sheet
    const fold = Math.round(clamp(Math.min(w, h) * 0.16, 56, 92));
    const hH = Math.round(safe.sh * 0.40);
    const hBox = { x: safe.sx, y: safe.sy + 14, w: safe.sw - Math.round(fold * 0.6), h: hH };
    const vBox = { x: safe.sx, y: safe.sy + hH + gap + 14, w: safe.sw, h: safe.sh - hH - gap - 14 };
    bodyHtml = `
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:14;">
        <polygon points="${w - fold},0 ${w},0 ${w},${fold}" fill="${pal.accent1}"/>
        <polygon points="${w - fold},0 ${w - fold},${fold} ${w},${fold}" fill="${shiftOklch(pal.surface, pal.isDark ? 0.08 : -0.08, 0.01, 0)}" stroke="${hexWithAlpha(inkOnBg, 0.35)}" stroke-width="1.5"/>
      </svg>
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">${head(hBox)}${renderSublineHtml(copy, inkOnBg)}</div>
      ${frameBox(vBox, { bg: pal.surface })}`;
  } else if (zone === 'contact-sheet-quad') {
    // Curated Favorite #5: Darkroom 2x2 photographic contact sheet with 01A-04A codes
    const hH = Math.round(safe.sh * 0.32);
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: hH };
    const gY = safe.sy + hH + gap;
    const gH = safe.sh - hH - gap;
    const cW = Math.round((safe.sw - 10) * 0.5);
    const cH = Math.round((gH - 10) * 0.5);
    const cells = [
      { x: safe.sx, y: gY, lbl: '01A', bg: pal.surface },
      { x: safe.sx + cW + 10, y: gY, lbl: '02A', bg: softTint },
      { x: safe.sx, y: gY + cH + 10, lbl: '03A', bg: softSurf },
      { x: safe.sx + cW + 10, y: gY + cH + 10, lbl: '04A', bg: pal.surface },
    ];
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; align-items:center;">${head(hBox)}</div>
      ${cells.map((c, idx) => frameBox({ x: c.x, y: c.y, w: cW, h: cH }, {
        bg: c.bg,
        imgIndex: idx,
        extraCss: 'position:absolute;',
      }) + `<span class="mono" style="position:absolute; left:${c.x + 8}px; top:${c.y + 6}px; z-index:13; font-size:9.5px; font-weight:900; padding:1px 5px; background:rgba(14,14,18,0.72); color:#FAF8F2; border-radius:2px;">${c.lbl}</span>`).join('')}`;
  } else if (zone === 'architect-toc-grid') {
    // Curated Favorite #6: Architectural magazine table-of-contents cover (high Xiaohongshu save rate!)
    const hH = Math.round(safe.sh * 0.42);
    const hBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: hH };
    const botY = safe.sy + hH + gap;
    const botH = safe.sh - hH - gap;
    const vW = Math.round(safe.sw * 0.44);
    const tocW = safe.sw - vW - gap;
    const tocItems = [
      ['01', panguSpacing(copy.lead || '结构与留白的比例密码')],
      ['02', panguSpacing(copy.subline || '高点击封面字体层级实测')],
      ['03', panguSpacing(copy.footerLeft || '直接照抄的视觉排布公式')],
    ];
    bodyHtml = `
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; border-bottom:2px solid ${inkOnBg}; display:flex; align-items:center;">${head(hBox)}</div>
      ${frameBox({ x: safe.sx, y: botY, w: vW, h: botH }, { bg: pal.surface })}
      <div style="position:absolute; left:${safe.sx + vW + gap}px; top:${botY}px; width:${tocW}px; height:${botH}px; z-index:12; display:flex; flex-direction:column; justify-content:space-between; color:${inkOnBg};">
        <div class="mono" style="font-size:10px; font-weight:900; letter-spacing:0.18em; color:${accentOnBg};">CONTENTS / 目录</div>
        ${tocItems.map(([num, txt]) => `<div style="border-top:1px solid ${hexWithAlpha(inkOnBg, 0.25)}; padding-top:6px;">
          <div class="mono" style="font-size:11px; font-weight:900; color:${accentOnBg};">${num}</div>
          <div style="font-size:12.5px; font-weight:700; line-height:1.38; margin-top:2px;">${escapeHtml(txt)}</div>
        </div>`).join('')}
      </div>`;
  } else if (zone === 'pip-loupe-focus') {
    // Curated Favorite #7: Picture-in-picture focal loupe with precision crosshair
    const vH = Math.round(safe.sh * 0.56);
    const backBox = { x: safe.sx, y: safe.sy, w: safe.sw, h: vH };
    const loupeD = Math.round(Math.min(safe.sw * 0.44, vH * 0.64));
    const loupeBox = {
      x: safe.sx + Math.round((safe.sw - loupeD) * 0.5),
      y: safe.sy + Math.round((vH - loupeD) * 0.5),
      w: loupeD,
      h: loupeD,
    };
    const hBox = { x: safe.sx, y: safe.sy + vH + gap, w: safe.sw, h: safe.sh - vH - gap };
    bodyHtml = `
      <div style="position:absolute; left:${backBox.x}px; top:${backBox.y}px; width:${backBox.w}px; height:${backBox.h}px; background:${softSurf}; border:1px solid ${hexWithAlpha(inkOnBg, 0.18)}; overflow:hidden; opacity:0.62; z-index:5;">
        ${renderVisualContent(copy, pal, inkOnBg, backBox.w, backBox.h, 0)}
      </div>
      ${frameBox(loupeBox, { bg: pal.surface, z: 11, extraCss: `box-shadow:0 16px 36px rgba(0,0,0,0.24); border:2.5px solid ${pal.accent1};` })}
      <div style="position:absolute; left:${hBox.x}px; top:${hBox.y}px; width:${hBox.w}px; height:${hBox.h}px; z-index:12; display:flex; flex-direction:column; justify-content:center;">${head(hBox)}${renderSublineHtml(copy, inkOnBg)}</div>`;
  } else {
    // Curated Favorite #8: 'theater-twin-fascia' (top dark masthead band + center framed stage + bottom thesis bar)
    const bandBg = pal.ink;
    const bandFg = ensureReadable(pal.bg, bandBg, { minLc: 72, minWcag: 6.5 });
    const topBandH = Math.round(safe.sh * 0.30);
    const botBandH = Math.round(clamp(safe.sh * 0.14, 48, 72));
    const midH = Math.max(100, safe.sh - topBandH - botBandH - gap * 2);
    const hBox = { x: safe.sx + 16, y: safe.sy + 6, w: safe.sw - 32, h: topBandH - 12 };
    const vBox = { x: safe.sx, y: safe.sy + topBandH + gap, w: safe.sw, h: midH };
    bodyHtml = `
      <div style="position:absolute; left:${safe.sx}px; top:${safe.sy}px; width:${safe.sw}px; height:${topBandH}px; z-index:12; background:${bandBg}; padding:6px 16px; display:flex; align-items:center; border-bottom:3px solid ${pal.accent1};">
        ${head(hBox, { ink: bandFg, accent: pal.accent1, accentInk })}
      </div>
      ${frameBox(vBox, { bg: pal.surface, z: 9 })}
      <div style="position:absolute; left:${safe.sx}px; top:${safe.sy + safe.sh - botBandH}px; width:${safe.sw}px; height:${botBandH}px; z-index:12; background:${bandBg}; color:${bandFg}; padding:0 16px; display:flex; align-items:center; justify-content:space-between; border-top:2px solid ${pal.accent2};">
        <span style="font-size:13px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:74%;">${escapeHtml(panguSpacing(copy.subline || copy.footerLeft || '封面排版剧场版'))}</span>
        <span class="mono" style="font-size:10.5px; font-weight:900; color:${pal.accent1};">${spec.catalogCode}</span>
      </div>`;
  }

  return `<div style="position:absolute; inset:0; background:${pal.bg}; z-index:0;"></div>
    ${bodyHtml}
    ${matteHtml}
    ${chromeHtml}`;
}

/* =========================================================================
 * 8. Dynamic Archetype Resolver + Harmony Tag + Memoized Cache
 * ========================================================================= */
const _layoutCache = new Map();
const LAYOUT_CACHE_MAX = 2048;

export function getLayoutCatalogHarmonyTag(id) {
  const s = decodeLayoutCatalogId(id);
  const z = LAYOUT_ZONES[s.indices[0]];
  const f = LAYOUT_FRAMES[s.indices[2]];
  const c = LAYOUT_CHROMES[s.indices[3]];
  const base = z.harmony || { era: 0, culture: 0.2, energy: 0.35, finish: 'flat', hand: 0.85 };
  return {
    era: clamp(base.era * 0.7 + (f.retro || 0) * -0.3, -0.9, 0.9),
    culture: base.culture,
    energy: clamp(base.energy + (c.energy || 0) * 0.6, 0.10, 0.85),
    finish: base.finish,
    hand: base.hand,
  };
}

function LayoutCatalogArchetype(id, spec) {
  const z = LAYOUT_ZONES[spec.indices[0]];
  const h = LAYOUT_HEADLINES[spec.indices[1]];
  const f = LAYOUT_FRAMES[spec.indices[2]];
  const c = LAYOUT_CHROMES[spec.indices[3]];
  const sp = LAYOUT_SPACES[spec.indices[4]];
  const zt = z.traits || {};

  this.id = id;
  this.family = 'layout-catalog';
  this.grammar = z.grammar || 'G1';
  this.topology = z.topology || 'top-title';
  this.name = `${spec.catalogCode} · ${z.short} × ${h.short}`;
  this.isLayoutCatalog = true;
  this.layoutSpec = spec;
  this.traits = {
    minimalism: clamp((zt.minimalism ?? 0.45) * 0.45 + sp.min * 0.35 + c.min * 0.20, -1, 1),
    warmth: 0,
    saturation: 0,
    darkness: 0,
    retro: clamp((zt.retro ?? 0) * 0.6 + (f.retro ?? 0) * 0.4, -1, 1),
    tech: clamp(zt.tech ?? 0, -1, 1),
    organic: clamp((1 - (zt.geometric ?? 0.7)) * 0.4, -1, 1),
    symmetry: clamp((zt.symmetry ?? 0.2) * 0.6 + h.sym * 0.4, -1, 1),
    drama: clamp((zt.drama ?? 0.7) * 0.55 + h.drama * 0.45, -1, 1),
    eastern: clamp((zt.eastern ?? 0) * 0.7 + (h.eastern ?? 0) * 0.3, -1, 1),
    tactile: clamp((zt.tactile ?? 0.3) * 0.45 + f.tactile * 0.55, -1, 1),
    geometric: clamp(zt.geometric ?? 0.72, -1, 1),
  };
}

LayoutCatalogArchetype.prototype.render = function render(ctx) {
  return renderLayoutCatalogSpec(this.layoutSpec, ctx);
};

export function resolveLayoutCatalogArchetype(id) {
  const cached = _layoutCache.get(id);
  if (cached) return cached;
  const spec = decodeLayoutCatalogId(id);
  const arch = new LayoutCatalogArchetype(id, spec);
  if (_layoutCache.size >= LAYOUT_CACHE_MAX) _layoutCache.clear();
  _layoutCache.set(id, arch);
  return arch;
}
