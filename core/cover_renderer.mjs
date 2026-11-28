/**
 * ChooseLove Unified 4-Size Parametric Cover Renderer (core/cover_renderer.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 * Composes all 5 orthogonal layers into crisp, zero-overlap, 100% open-source-font HTML+SVG:
 *   Layer 1: 87 Handcrafted Original Archetypes (core/archetypes/) + 8-Axis Infinite Layout Synthesizer (core/layout_synthesizer.mjs)
 *   Layer 2: 9 Orthogonal Soul Material Skins (core/rough_riso.mjs)
 *   Layer 3: 55 Built-In Pure-Math SVG Generative Art Layers + Plugins (core/generative_art.mjs)
 *   Layer 4: 1,633 Offline Palettes + Poline + OKLCH + Dual APCA/WCAG Locker (core/color_engine.mjs)
 *   Layer 5: 6 Open-Source Font Personalities + Pangu Spacing + 5 Experimental Typo Modes (core/typography.mjs)
 *
 * Supports:
 *   - renderCoverFragment(genome, copy, opts) -> { html, css, w, h, palette, aspect, uid }
 *   - renderCoverDocument(genome, copy, opts) -> full standalone HTML document for @remotion/renderer @2x PNG export
 */

import { resolveSemanticPalette } from './color_engine.mjs';
import {
  getFontPersonality,
  buildFontFaceCss,
  buildTypoTreatmentCss,
  buildBaseTypographyCss,
  escapeHtml,
} from './typography.mjs';
import { renderMaterialSkin } from './rough_riso.mjs';
import { solveSwissGrid, ASPECT_SPECS } from './swiss_grammar.mjs';
import { renderArtLayerSvg } from './generative_art.mjs';
import { getArchetype } from './archetypes/index.mjs';
import { setActiveContentContext } from './archetypes/shared.mjs';
import {
  resolveContentContext,
  renderFullBleedMediaHtml,
  buildContentModeCss,
} from './content_modes.mjs';

export const DEFAULT_COVER_COPY = {
  brand: '反重力插件 agy-dart',
  tag: '免费开源',
  windowTitle: '后台安检警报.exe',
  lead: '检测到后台正在静默审查你的数据',
  title: '反重力后台偷吃 Token',
  titleShort: '在偷审!',
  keyword: 'Token',
  bigNum: '46%',
  subline: '7次全误报 · 偷吃你Token',
  metaLine: '90分钟 130/282次请求 · 面板显示',
  metaLeft: '90分钟拦截占比',
  metaRight: '130 / 282 次',
  badge: '0条可见',
  ctaCancel: '假装没看见',
  ctaPrimary: '开源一键防',
  footerLeft: '17μs原生免检 · 报警一键换窗',
  footerRight: '实测防偷烧',
};

export const COVER_COPY_PRESETS = [
  {
    id: 'tech-audit',
    label: '硬核曝光 · 后台偷审 46%',
    copy: DEFAULT_COVER_COPY,
  },
  {
    id: 'indie-business',
    label: '海外商业 · 3人小团队月入 12万刀',
    copy: {
      brand: '海外信息差编译',
      tag: '一手拆解',
      windowTitle: 'indie-revenue.log',
      lead: '没有任何融资、不投一分钱广告',
      title: '3人小团队做细分工具月入12万刀',
      titleShort: '月入12万刀',
      keyword: '12万刀',
      bigNum: '$120K',
      subline: '只切1个反常识痛点 · 留存率 84%',
      metaLine: '实测拆解其增长飞轮与定价模型',
      metaLeft: 'ARR 折算年收',
      metaRight: '$1.44M / 年',
      badge: '0广告投放',
      ctaCancel: '继续卷红海',
      ctaPrimary: '抄作业拆解',
      footerLeft: '完整商业画布与流量来源已核实',
      footerRight: '深度案例',
    },
  },
  {
    id: 'opensource-story',
    label: '开源共创 · 7天涨星 1200+',
    copy: {
      brand: 'ChooseLove 开源日志',
      tag: 'MIT 开源',
      windowTitle: 'stars-milestone.sh',
      lead: '和评论区一起熬夜改了 19 个版本后',
      title: '零依赖开源工具7天涨星1200+',
      titleShort: '涨星1200+',
      keyword: '1200+',
      bigNum: '1.2K',
      subline: '0 Token 消耗 · 本地毫秒级进化审美',
      metaLine: '纯原生代码打包进单文件 · 双击即玩',
      metaLeft: '实测单轮耗时',
      metaRight: '< 2 ms',
      badge: '零依赖离线',
      ctaCancel: '继续抽盲盒',
      ctaPrimary: '立刻体验',
      footerLeft: '支持四尺寸无损直出与 DESIGN.md',
      footerRight: '开源共创',
    },
  },
  {
    id: 'healing-essay',
    label: '深度人文 · 告别精神内耗',
    copy: {
      brand: '慢思考画册',
      tag: '深度长文',
      windowTitle: 'quiet-mind.note',
      lead: '读完 30 本心理学经典后的反常识结论',
      title: '为什么越努力规划反而越焦虑',
      titleShort: '反而越焦虑',
      keyword: '越焦虑',
      bigNum: '3步',
      subline: '把注意力从完美主义拉回当下微小行动',
      metaLine: '大脑前额叶带宽实验 · 实证拆解',
      metaLeft: '实验追踪周期',
      metaRight: '90 天样本',
      badge: '认知重启',
      ctaCancel: '继续内耗',
      ctaPrimary: '换个活法',
      footerLeft: '适合睡前静心看完的一期',
      footerRight: '人文专栏',
    },
  },
];

let uidCounter = 0;

/**
 * Renders an embeddable HTML+CSS cover fragment scaled to exact logical dimensions (w, h).
 */
export function renderCoverFragment(genome, copyInput = {}, opts = {}) {
  const aspect = opts.aspect || '3:4';
  const uid = opts.uid || `cl${(++uidCounter).toString(36)}_${(genome.seed >>> 0).toString(36).slice(0, 4)}`;
  const grid = solveSwissGrid(aspect, { density: genome.density ?? 0.5 });
  const { w, h } = grid;

  const pal = resolveSemanticPalette(genome.palette, {
    forceDark: genome.forceDark,
    colorMode: genome.colorMode,
  });
  const font = getFontPersonality(genome.fontId);
  const archetype = getArchetype(genome.archetypeId);
  const { copy, ctx } = resolveContentContext(copyInput, DEFAULT_COVER_COPY, genome, pal, archetype);
  const highDetail = Boolean(opts.highDetail);
  const skin = renderMaterialSkin(genome.skinId || 'matte-clean', {
    uid,
    w,
    h,
    palette: pal,
    intensity: genome.skinIntensity ?? 0.72,
    seed: genome.seed || 42,
    highDetail,
  });
  const artSvg = renderArtLayerSvg(genome.artLayerId || 'clean-none', {
    uid,
    w,
    h,
    palette: pal,
    opacity: genome.artOpacity ?? 0.65,
    placement: genome.artPlacement || 'auto',
    skinId: genome.skinId || 'matte-clean',
    grammar: archetype.grammar || 'G1',
    bigNum: ctx.svgClipGlyph,
    seed: (genome.seed || 42) + 17,
  });
  const typoTreat = buildTypoTreatmentCss(genome.typoMode || 'classic-horizontal', pal);
  const watermark =
    ctx.focalMode === 'metric' && typeof typoTreat.watermarkHtml === 'function'
      ? typoTreat.watermarkHtml(copy.bigNum)
      : '';

  let innerArchetypeHtml = '';
  setActiveContentContext(ctx);
  try {
    innerArchetypeHtml = archetype.render({
      grid,
      pal,
      copy,
      genome,
      font,
      uid,
      typoTreat,
      highDetail,
    });
  } finally {
    setActiveContentContext(null);
  }

  const customFontOverrideCss = font.isCustom
    ? `
    .cl-root-${uid} .cl-hero,
    .cl-root-${uid} .cl-hero.cl-pair .cl-setup,
    .cl-root-${uid} .cl-hero.cl-pair .cl-punch {
      font-family: ${font.family} !important;
      font-synthesis: none !important;
      font-style: normal !important;
    }`
    : '';

  const css = `
    .cl-root-${uid} {
      position: relative;
      width: ${w}px;
      height: ${h}px;
      overflow: hidden;
      background: ${pal.bg};
      color: ${pal.ink};
      font-family: ${font.family};
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      box-sizing: border-box;
      user-select: none;
    }
    .cl-root-${uid} *, .cl-root-${uid} *::before, .cl-root-${uid} *::after {
      box-sizing: border-box;
    }
    .cl-root-${uid} .mono {
      font-family: ${font.monoFamily};
    }
    ${buildBaseTypographyCss(uid)}
    .cl-root-${uid} .cl-hero {
      ${typoTreat.heroExtraCss || ''}
    }
    ${customFontOverrideCss}
    ${skin.extraCss || ''}
    ${buildContentModeCss(uid, ctx)}
  `;

  const html = `
    <div class="cl-cover-root cl-root-${uid}" data-archetype="${escapeHtml(archetype.id)}" data-grammar="${escapeHtml(archetype.grammar || 'G1')}" data-topology="${escapeHtml(archetype.topology || 'top-title')}" data-skin="${escapeHtml(genome.skinId || 'matte-clean')}" data-art="${escapeHtml(genome.artLayerId || 'clean-none')}" data-placement="${escapeHtml(genome.artPlacement || 'auto')}" data-aspect="${escapeHtml(aspect)}" data-content-mode="${escapeHtml(ctx.contentMode)}" data-focal-mode="${escapeHtml(ctx.focalMode)}" data-hide-chrome="${ctx.hideChrome ? '1' : '0'}" data-fullbleed-media="${ctx.fullBleedMedia ? '1' : '0'}">
      ${renderFullBleedMediaHtml(ctx)}
      ${artSvg}
      ${watermark}
      ${skin.underHtml || ''}
      ${innerArchetypeHtml}
      ${skin.overHtml || ''}
    </div>
  `;

  return {
    uid,
    w,
    h,
    aspect,
    palette: pal,
    archetype,
    font,
    css,
    html,
  };
}

/**
 * Renders a full standalone HTML document ready for headless Chromium `@2x` PNG screenshot.
 */
export function renderCoverDocument(genome, copyInput = {}, opts = {}) {
  const frag = renderCoverFragment(genome, copyInput, { highDetail: true, ...opts });
  const fontFaceCss = buildFontFaceCss(opts.fontSources || []);
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=${frag.w}, initial-scale=1"/>
<title>ChooseLove Cover · ${escapeHtml(frag.archetype.id)} (${frag.aspect})</title>
<style>
${fontFaceCss}
html, body {
  margin: 0;
  padding: 0;
  width: ${frag.w}px;
  height: ${frag.h}px;
  overflow: hidden;
  background: ${frag.palette.bg};
}
${frag.css}
</style>
</head>
<body>
${frag.html}
</body>
</html>`;
}

export { ASPECT_SPECS };
