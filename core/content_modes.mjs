/**
 * ChooseLove v1.0 Content Liberation & Universal Focal Slot Engine (core/content_modes.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies, 0 Emoji):
 * Decouples visual aesthetic exploration & multi-genre expression from hardcoded tech/promo copy:
 *  - 6 Content Modes:
 *      1. pure-abstract   — Zero business text; pure composition, color, texture, vector totems & abstract typo bars
 *      2. poetic-essay    — Visual poetry, philosophy & cinema posters (no big numbers, no CTA buttons)
 *      3. media-showcase  — User-uploaded / pasted photos, illustrations & AI art (framed or full-bleed)
 *      4. editorial-life  — Reading notes, music albums, podcasts, film reviews & quiet essays
 *      5. data-promo      — Original high-CTR tech/business metric cards (46%, $120K, 1.2K)
 *      6. free-custom     — Freeform independent toggles for focal slot, headline, chrome & media
 *  - 12 Pure-SVG Vector Focal Art Totems (astrolabe, eclipse, bauhaus-geo, ribbon-arc, etc.)
 *  - Built-in procedural museum art print SVG DataURIs so media-showcase shines immediately even before upload
 *  - Pure math RGB-pixel palette extractor (OKLCH balanced 4-swatch palette from any user photo)
 */

import { escapeHtml } from './typography.mjs';
import { hexWithAlpha, rgbToOklch, oklchToHex, shiftOklch } from './color_engine.mjs';

/* =========================================================================
 * 1. Content Modes Registry & Multi-Genre Non-Tech Presets
 * ========================================================================= */
export const CONTENT_MODES = [
  {
    id: 'cover-editorial',
    label: '小红书封面',
    short: '封面',
    desc: '小红书 3:4 真实中文封面排版示范，零促销杂标，随时输入你的标题',
    defaultFocalMode: 'auto-art',
    hideChrome: true,
    abstractHero: false,
  },
  {
    id: 'pure-abstract',
    label: '纯抽象审美',
    short: '纯抽象',
    desc: '零业务文案与数字干扰，只凭构图、色域、质感与留白直觉测审美',
    defaultFocalMode: 'auto-art',
    hideChrome: true,
    abstractHero: true,
  },
  {
    id: 'poetic-essay',
    label: '诗意视觉',
    short: '诗意',
    desc: '哲思散文、视觉诗与电影感海报，无大数字、无促销按钮',
    defaultFocalMode: 'auto-art',
    hideChrome: true,
    abstractHero: false,
  },
  {
    id: 'media-showcase',
    label: '我的图片',
    short: '传图',
    desc: '以你上传或粘贴的照片、插画、AI 生图为主角，融入 87 套排版并一键吸色',
    defaultFocalMode: 'user-image',
    hideChrome: true,
    abstractHero: false,
  },
  {
    id: 'editorial-life',
    label: '随笔音乐',
    short: '文艺',
    desc: '读书笔记、黑胶专辑、播客单集、电影影评与日常金句，彻底零促销味',
    defaultFocalMode: 'glyph',
    hideChrome: true,
    abstractHero: false,
  },
  {
    id: 'data-promo',
    label: '数据卡',
    short: '数据卡',
    desc: '原版硬核科技实测、商业拆解与开源增长数据封面（46% / $120K）',
    defaultFocalMode: 'metric',
    hideChrome: false,
    abstractHero: false,
  },
  {
    id: 'free-custom',
    label: '自由定制',
    short: '自由',
    desc: '不限题材，每个文字槽、主视觉位、自传图片与角标均可自由开关',
    defaultFocalMode: 'auto-art',
    hideChrome: false,
    abstractHero: false,
  },
];

export const MODE_PRESETS = {
  'cover-editorial': [
    {
      id: 'xhs-layout-secret',
      label: '封面排版 · 高点击底层结构',
      brand: '排版手记',
      tag: 'VOL.01',
      windowTitle: 'COVER ARCHIVE',
      lead: '为什么好封面第一眼就让人想点开',
      title: '我花3天拆解了|高点击封面的底层结构',
      titleShort: '封面底层结构',
      keyword: '底层结构',
      glyph: '排',
      bigNum: '01',
      subline: '核心不在花哨滤镜 · 在构图、留白与字号层级',
      metaLeft: '视觉笔记',
      metaRight: 'VOL.01',
      badge: '干货',
      ctaCancel: '略过',
      ctaPrimary: '收藏',
      footerLeft: '3:4 小红书封面结构拆解',
      footerRight: 'LAYOUT',
    },
    {
      id: 'xhs-whitespace',
      label: '高级留白 · 减法即高级感',
      brand: '美学观察',
      tag: 'NO.02',
      windowTitle: 'NEGATIVE SPACE',
      lead: '画面越挤越廉价的真相',
      title: '别再乱堆元素了|留白才是高级感的开关',
      titleShort: '留白开关',
      keyword: '高级感',
      glyph: '白',
      bigNum: '70%',
      subline: '给眼睛留出呼吸通道 · 信息反而更容易被记住',
      metaLeft: '构图法则',
      metaRight: '70 : 30',
      badge: '审美',
      ctaCancel: '停留',
      ctaPrimary: '细看',
      footerLeft: '画廊级留白与视觉锚点练习',
      footerRight: 'MINIMAL',
    },
    {
      id: 'xhs-magazine-photo',
      label: '杂志日常 · 普通照片变画册',
      brand: '日常画册',
      tag: 'ISSUE 03',
      windowTitle: 'DAILY ZINE',
      lead: '手机随手拍也能有京都杂志味',
      title: '同样拍生活照|为什么她的封面像杂志',
      titleShort: '像独立杂志',
      keyword: '像杂志',
      glyph: '册',
      bigNum: '03',
      subline: '换一套标题排法与画框比例 · 瞬间拉开质感差距',
      metaLeft: '杂志感',
      metaRight: 'ISSUE 03',
      badge: '灵感',
      ctaCancel: '翻页',
      ctaPrimary: '展开',
      footerLeft: '独立画册级图文混排示范',
      footerRight: 'ZINE',
    },
    {
      id: 'xhs-book-list',
      label: '年度书单 · 5本改写思维的好书',
      brand: '慢读清单',
      tag: 'BOOK 05',
      windowTitle: 'READING LIST',
      lead: '反复重读的三本枕边书',
      title: '今年读完最值|这5本书彻底改写思维',
      titleShort: '改写思维',
      keyword: '5本书',
      glyph: '读',
      bigNum: '05',
      subline: '按认知密度排好顺序 · 每一本都经得起细读',
      metaLeft: '私藏书单',
      metaRight: 'TOP 5',
      badge: '书单',
      ctaCancel: '收藏',
      ctaPrimary: '翻开',
      footerLeft: '高收藏率书影音封面范式',
      footerRight: 'BOOKS',
    },
    {
      id: 'xhs-cinema-frame',
      label: '电影感主视觉 · 3步搭出氛围',
      brand: '光影构图',
      tag: '35MM',
      windowTitle: 'CINEMA FRAME',
      lead: '零设计基础也能直接照抄',
      title: '零基础也能抄|3步搭出电影感主视觉',
      titleShort: '电影主视觉',
      keyword: '电影感',
      glyph: '影',
      bigNum: '3步',
      subline: '宽银幕腰封、中英叠韵与呼吸留白一次配齐',
      metaLeft: '封面公式',
      metaRight: '35MM',
      badge: '实操',
      ctaCancel: '试看',
      ctaPrimary: '套用',
      footerLeft: '可直接复用的封面结构模板',
      footerRight: 'FILM',
    },
    {
      id: 'xhs-life-album',
      label: '胶片手记 · 把普通日常排成画册',
      brand: '胶片日记',
      tag: '2026',
      windowTitle: 'CONTACT SHEET',
      lead: '周末两小时记录下来的温柔瞬间',
      title: '把普通日常|排成一期独立画册',
      titleShort: '独立画册',
      keyword: '画册',
      glyph: '光',
      bigNum: '04',
      subline: '四格胶片联系表 · 留住每个不想忘记的切面',
      metaLeft: '生活记录',
      metaRight: '04A',
      badge: '画册',
      ctaCancel: '留念',
      ctaPrimary: '细赏',
      footerLeft: '胶片感生活美学封面排布',
      footerRight: 'DAILY',
    },
  ],
  'poetic-essay': [
    {
      id: 'stardust',
      label: '醒来的星尘',
      brand: '星夜诗笺',
      tag: 'NO.01',
      windowTitle: 'stardust.poem',
      lead: '在宇宙沉睡的亿万年之后',
      title: '我们都是|醒来的星尘',
      titleShort: '醒来的星尘',
      keyword: '星尘',
      glyph: '醒',
      bigNum: 'I',
      subline: '穿过漫长的暗夜 · 向光缓缓苏醒',
      metaLeft: '夜空序章',
      metaRight: 'ACT I',
      badge: '静读',
      ctaCancel: '停留',
      ctaPrimary: '静读',
      footerLeft: '纯粹视觉诗与深空几何',
      footerRight: 'POEM 01',
    },
    {
      id: 'quiet-valley',
      label: '风经过静默的山谷',
      brand: '山海手记',
      tag: 'VOL.04',
      windowTitle: 'valley.wind',
      lead: '在所有喧嚣退潮以后',
      title: '风正经过|静默的山谷',
      titleShort: '静默山谷',
      keyword: '山谷',
      glyph: '风',
      bigNum: 'II',
      subline: '把时间还给云影、松针与呼吸',
      metaLeft: '节气记',
      metaRight: 'NO.04',
      badge: '缓行',
      ctaCancel: '听风',
      ctaPrimary: '缓行',
      footerLeft: '远离匆忙的留白散文',
      footerRight: 'ESSAY',
    },
    {
      id: 'light-facet',
      label: '光落在旧纸页的切面',
      brand: '光影画册',
      tag: 'SCENE II',
      windowTitle: 'light.facet',
      lead: '午后四点半的斜阳',
      title: '光落在旧纸|斜切的留白',
      titleShort: '光影切面',
      keyword: '留白',
      glyph: '光',
      bigNum: 'III',
      subline: '微尘在斜光里缓慢沉降',
      metaLeft: '光圈记',
      metaRight: 'f/1.4',
      badge: '凝视',
      ctaCancel: '留白',
      ctaPrimary: '凝视',
      footerLeft: '慢镜头电影感构图练习',
      footerRight: 'CINEMA',
    },
    {
      id: 'midnight-letter',
      label: '给深夜失眠者的一封短笺',
      brand: '午夜映象',
      tag: '02:14',
      windowTitle: 'midnight.note',
      lead: '窗外还有一盏未熄的灯',
      title: '不必急着|抵达天亮',
      titleShort: '抵达天亮',
      keyword: '天亮',
      glyph: '夜',
      bigNum: 'IV',
      subline: '允许夜色慢慢覆盖所有的焦灼',
      metaLeft: '深夜信笺',
      metaRight: '02:14',
      badge: '翻开',
      ctaCancel: '晚安',
      ctaPrimary: '翻开',
      footerLeft: '温和而克制的夜间视觉',
      footerRight: 'NIGHT',
    },
  ],
  'editorial-life': [
    {
      id: 'book-note',
      label: '读书笔记 · 慢读经典',
      brand: '纸页札记',
      tag: 'BOOK',
      windowTitle: 'reading.note',
      lead: '合上书页后的余温',
      title: '慢下来|重新读懂经典',
      titleShort: '读懂经典',
      keyword: '经典',
      glyph: '读',
      bigNum: '读',
      subline: '那些历久弥新的句子总在静处发光',
      metaLeft: '书目摘录',
      metaRight: 'CH.03',
      badge: '精读',
      ctaCancel: '批注',
      ctaPrimary: '摘录',
      footerLeft: '深度阅读与结构思考',
      footerRight: 'BOOK',
    },
    {
      id: 'vinyl-music',
      label: '独立音乐 · 黑胶专辑',
      brand: 'VINYL SIDE A',
      tag: '33 RPM',
      windowTitle: 'side-a.wav',
      lead: '独立器乐与氛围合成器',
      title: '午夜电台|失重漫游曲',
      titleShort: '失重漫游',
      keyword: '漫游',
      glyph: '音',
      bigNum: '音',
      subline: '戴上耳机 · 进入无重力声场',
      metaLeft: '黑胶压盘',
      metaRight: 'SIDE A',
      badge: '立体声',
      ctaCancel: '切歌',
      ctaPrimary: '试听',
      footerLeft: '独立厂牌限量发行',
      footerRight: 'MUSIC',
    },
    {
      id: 'podcast-ep',
      label: '深度播客 · 松弛感对谈',
      brand: '漫游声波',
      tag: 'EP.28',
      windowTitle: 'podcast.ep28',
      lead: '两小时不赶时间的客厅聊天',
      title: '聊聊三十岁后的|真正松弛',
      titleShort: '真正松弛',
      keyword: '松弛',
      glyph: '谈',
      bigNum: '谈',
      subline: '卸下标准答案 · 按自己的节奏生活',
      metaLeft: '本期时长',
      metaRight: '58 MIN',
      badge: '对谈',
      ctaCancel: '收藏',
      ctaPrimary: '收听',
      footerLeft: '每周五晚更新一期长对话',
      footerRight: 'AUDIO',
    },
    {
      id: 'film-review',
      label: '电影影评 · 银幕随想',
      brand: '银幕手札',
      tag: '35MM',
      windowTitle: 'cinema.35mm',
      lead: '定格在最后三分钟的长镜头',
      title: '镜头里未说出口的|温柔告别',
      titleShort: '温柔告别',
      keyword: '告别',
      glyph: '影',
      bigNum: '影',
      subline: '有些情绪只属于影院熄灯后的黑暗',
      metaLeft: '胶片格式',
      metaRight: '35MM',
      badge: '影评',
      ctaCancel: '重温',
      ctaPrimary: '细看',
      footerLeft: '关于构图、色彩与调度',
      footerRight: 'FILM',
    },
    {
      id: 'quiet-quote',
      label: '日常金句 · 少即是多',
      brand: '日常观察',
      tag: 'QUOTE',
      windowTitle: 'minimal.life',
      lead: '减法之后才看见真正重要的事',
      title: '把时间留给|让你眼睛发亮的事',
      titleShort: '眼睛发亮',
      keyword: '发亮',
      glyph: '简',
      bigNum: '简',
      subline: '克制杂音 · 专注热爱',
      metaLeft: '生活原则',
      metaRight: 'NO.07',
      badge: '自省',
      ctaCancel: '记录',
      ctaPrimary: '细读',
      footerLeft: '极简生活与创作哲学',
      footerRight: 'LIFE',
    },
  ],
  'media-showcase': [
    {
      id: 'gallery-dusk',
      label: '画册封面 · 未命名的黄昏',
      brand: 'GALLERY',
      tag: 'PLATE 01',
      windowTitle: 'frame_01.raw',
      lead: '光影与色彩的定格',
      title: '未命名的|温柔黄昏',
      titleShort: '温柔黄昏',
      keyword: '黄昏',
      glyph: '画',
      bigNum: '01',
      subline: '把你最喜欢的画面放进版式正中央',
      metaLeft: '作品编号',
      metaRight: '01 / 12',
      badge: '画册',
      ctaCancel: '预览',
      ctaPrimary: '展开',
      footerLeft: '自由上传摄影、插画与 AI 作品',
      footerRight: 'STUDIO',
    },
    {
      id: 'gallery-still',
      label: '静物与空间 · 视觉采样',
      brand: 'ARCHIVE',
      tag: '2026',
      windowTitle: 'still_life.img',
      lead: '一帧静止的空气感',
      title: '静止瞬间的|色域诗意',
      titleShort: '色域诗意',
      keyword: '诗意',
      glyph: '帧',
      bigNum: '02',
      subline: '从你的图片里吸取配色，自然融合',
      metaLeft: '色彩采样',
      metaRight: 'RAW',
      badge: '收藏',
      ctaCancel: '换图',
      ctaPrimary: '品鉴',
      footerLeft: '每套排版皆可成为你的画展墙',
      footerRight: 'ARCHIVE',
    },
  ],
};

/* =========================================================================
 * 2. 12 Crisp Pure-SVG Vector Focal Art Totems (Zero Emoji, Zero External Deps)
 *    All sized cleanly in `em` using `currentColor` + subtle palette geometry.
 * ========================================================================= */
export const FOCAL_ART_TOTEMS = [
  {
    id: 'astrolabe',
    name: '天文星盘环',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <circle cx="80" cy="60" r="46" stroke="currentColor" stroke-width="3.2"/>
      <circle cx="80" cy="60" r="31" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.72"/>
      <ellipse cx="80" cy="60" rx="46" ry="18" stroke="currentColor" stroke-width="2.2" transform="rotate(-24 80 60)" opacity="0.88"/>
      <line x1="20" y1="60" x2="140" y2="60" stroke="currentColor" stroke-width="1.6" opacity="0.55"/>
      <line x1="80" y1="8" x2="80" y2="112" stroke="currentColor" stroke-width="1.6" opacity="0.55"/>
      <circle cx="80" cy="60" r="8" fill="currentColor"/>
      <circle cx="118" cy="39" r="5" fill="${c.hi}" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'eclipse',
    name: '月相日蚀',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <circle cx="64" cy="60" r="40" fill="currentColor"/>
      <circle cx="96" cy="60" r="40" fill="${c.hi}" fill-opacity="0.34" stroke="currentColor" stroke-width="3"/>
      <path d="M 80 23.5 A 40 40 0 0 1 80 96.5 A 40 40 0 0 1 80 23.5 Z" fill="${c.hi}" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="128" cy="24" r="4.5" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'bauhaus-geo',
    name: '包豪斯几何',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <circle cx="56" cy="54" r="34" fill="currentColor" opacity="0.92"/>
      <rect x="66" y="34" width="54" height="54" fill="${c.hi}" fill-opacity="0.45" stroke="currentColor" stroke-width="3.4"/>
      <polygon points="94,16 138,98 50,98" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>
      <circle cx="93" cy="61" r="6" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'ribbon-arc',
    name: '黄金拱弧',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <path d="M 22 96 A 58 58 0 0 1 138 96" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      <path d="M 38 96 A 42 42 0 0 1 122 96" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
      <path d="M 54 96 A 26 26 0 0 1 106 96" fill="${c.hi}" fill-opacity="0.4" stroke="currentColor" stroke-width="2.6"/>
      <line x1="16" y1="96" x2="144" y2="96" stroke="currentColor" stroke-width="3"/>
      <circle cx="80" cy="24" r="6" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'wave-rings',
    name: '谐波涟漪',
    svg: () => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <path d="M 14 34 Q 46 10 80 34 T 146 34" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M 14 54 Q 46 30 80 54 T 146 54" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity="0.82"/>
      <path d="M 14 74 Q 46 50 80 74 T 146 74" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity="0.62"/>
      <path d="M 14 94 Q 46 70 80 94 T 146 94" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity="0.42"/>
      <circle cx="80" cy="54" r="10" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'arch-steps',
    name: '建筑阶梯拱',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <path d="M 42 102 V 52 A 38 38 0 0 1 118 52 V 102 Z" fill="${c.hi}" fill-opacity="0.28" stroke="currentColor" stroke-width="3.4"/>
      <rect x="56" y="78" width="48" height="24" fill="currentColor" opacity="0.88"/>
      <rect x="66" y="60" width="28" height="18" fill="currentColor" opacity="0.58"/>
      <circle cx="80" cy="36" r="7" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'zen-circle',
    name: '禅意圆相',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <path d="M 118 42 A 42 42 0 1 0 120 74" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>
      <path d="M 110 34 A 42 42 0 0 0 44 36" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.45"/>
      <circle cx="114" cy="86" r="8" fill="${c.hi}" stroke="currentColor" stroke-width="2.4"/>
    </svg>`,
  },
  {
    id: 'star-prism',
    name: '八芒星菱钻',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <path d="M 80 10 Q 80 60 132 60 Q 80 60 80 110 Q 80 60 28 60 Q 80 60 80 10 Z" fill="currentColor"/>
      <polygon points="80,26 112,60 80,94 48,60" fill="none" stroke="currentColor" stroke-width="2.4" opacity="0.65"/>
      <circle cx="80" cy="60" r="7" fill="${c.hi}" stroke="currentColor" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'venn-lens',
    name: '双环光学透镜',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <circle cx="62" cy="60" r="38" stroke="currentColor" stroke-width="3.2"/>
      <circle cx="98" cy="60" r="38" stroke="currentColor" stroke-width="3.2"/>
      <circle cx="80" cy="60" r="16" fill="${c.hi}" fill-opacity="0.52" stroke="currentColor" stroke-width="2.8"/>
      <circle cx="80" cy="60" r="5" fill="currentColor"/>
    </svg>`,
  },
  {
    id: 'prism-cube',
    name: '等距光棱体',
    svg: (c) => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <polygon points="80,14 128,40 80,66 32,40" fill="${c.hi}" fill-opacity="0.42" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="32,40 80,66 80,108 32,82" fill="currentColor" fill-opacity="0.88" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="128,40 80,66 80,108 128,82" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'pulse-lines',
    name: '建筑声波柱',
    svg: () => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <rect x="22" y="46" width="12" height="28" rx="6" fill="currentColor" opacity="0.55"/>
      <rect x="42" y="28" width="12" height="64" rx="6" fill="currentColor" opacity="0.78"/>
      <rect x="62" y="14" width="14" height="92" rx="7" fill="currentColor"/>
      <rect x="84" y="24" width="14" height="72" rx="7" fill="currentColor" opacity="0.9"/>
      <rect x="106" y="36" width="12" height="48" rx="6" fill="currentColor" opacity="0.72"/>
      <rect x="126" y="48" width="12" height="24" rx="6" fill="currentColor" opacity="0.48"/>
    </svg>`,
  },
  {
    id: 'breath-void',
    name: '极简留白构图框',
    svg: () => `<svg viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <path d="M 28 38 V 22 H 48 M 112 22 H 132 V 38 M 132 82 V 98 H 112 M 48 98 H 28 V 82" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"/>
      <line x1="66" y1="60" x2="94" y2="60" stroke="currentColor" stroke-width="2.4"/>
      <line x1="80" y1="46" x2="80" y2="74" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="80" cy="60" r="4.5" fill="currentColor"/>
    </svg>`,
  },
];

/* =========================================================================
 * 3. Built-in Procedural Museum Art Print DataURIs (for instant media preview)
 *    Lets users experience media-showcase immediately even before uploading a photo.
 * ========================================================================= */
function encodeSvgDataUri(svgStr) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr.replace(/\s+/g, ' ').trim())}`;
}

export function buildProceduralGalleryArtUri(pal, seed = 42) {
  const variant = Math.abs(seed) % 3;
  const c1 = pal?.accent1 || '#E05A47';
  const c2 = pal?.accent2 || '#2D5DA1';
  const c3 = pal?.accent3 || '#F4C95D';
  const bg = pal?.isDark ? '#141824' : '#F3ECE0';
  const dark = pal?.ink || '#161A24';

  if (variant === 0) {
    // Twilight Alpine Horizon & Sun Disc
    return encodeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c2}"/>
          <stop offset="62%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#sky)"/>
      <circle cx="385" cy="215" r="96" fill="${c1}"/>
      <path d="M 0 410 Q 155 275 310 382 T 600 355 L 600 600 L 0 600 Z" fill="${c2}" fill-opacity="0.72"/>
      <path d="M 0 470 Q 190 365 375 450 T 600 420 L 600 600 L 0 600 Z" fill="${dark}" fill-opacity="0.86"/>
      <line x1="0" y1="528" x2="600" y2="528" stroke="${c3}" stroke-width="4" stroke-opacity="0.42"/>
    </svg>`);
  }
  if (variant === 1) {
    // Architectural Sunlit Courtyard Arch
    return encodeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="${bg}"/>
      <polygon points="0,0 600,0 600,320 0,460" fill="${c3}" fill-opacity="0.34"/>
      <path d="M 120 600 V 260 A 180 180 0 0 1 480 260 V 600 Z" fill="${c2}"/>
      <path d="M 190 600 V 310 A 110 110 0 0 1 410 310 V 600 Z" fill="${c1}"/>
      <polygon points="190,600 410,430 410,600" fill="${dark}" fill-opacity="0.32"/>
      <circle cx="300" cy="250" r="36" fill="${bg}"/>
    </svg>`);
  }
  // Cosmic Sea & Celestial Rings
  return encodeSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
    <defs>
      <radialGradient id="glow" cx="50%" cy="40%" r="55%">
        <stop offset="0%" stop-color="${c3}" stop-opacity="0.9"/>
        <stop offset="48%" stop-color="${c1}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${dark}" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#glow)"/>
    <circle cx="300" cy="240" r="148" fill="none" stroke="${bg}" stroke-width="3" stroke-opacity="0.55"/>
    <circle cx="300" cy="240" r="98" fill="${bg}" fill-opacity="0.88"/>
    <circle cx="332" cy="224" r="92" fill="${dark}" fill-opacity="0.85"/>
    <rect x="0" y="420" width="600" height="180" fill="${c2}" fill-opacity="0.45"/>
    <line x1="80" y1="455" x2="520" y2="455" stroke="${bg}" stroke-width="2" stroke-opacity="0.5"/>
    <line x1="160" y1="490" x2="440" y2="490" stroke="${bg}" stroke-width="2" stroke-opacity="0.35"/>
  </svg>`);
}

/* =========================================================================
 * 4. Mode & Context Resolver (100% Backward Compatible with Legacy Calls)
 * ========================================================================= */
export function getContentModeMeta(modeId) {
  return CONTENT_MODES.find((m) => m.id === modeId) || CONTENT_MODES[0];
}

/**
 * Picks a deterministic vector totem harmoniously matched to archetype style + seed.
 */
export function pickFocalTotem(archetype, seed = 42, overrideId = null) {
  if (overrideId) {
    const hit = FOCAL_ART_TOTEMS.find((t) => t.id === overrideId);
    if (hit) return hit;
  }
  const fam = archetype?.family || '';
  const topo = archetype?.topology || '';
  let pool = FOCAL_ART_TOTEMS;
  if (topo === 'vertical-spine' || fam === 'minimal-eastern' || fam === 'cinema-healing') {
    pool = FOCAL_ART_TOTEMS.filter((t) => ['zen-circle', 'eclipse', 'ribbon-arc', 'wave-rings', 'astrolabe', 'breath-void'].includes(t.id));
  } else if (topo === 'portal-orbit' || fam === 'data-science') {
    pool = FOCAL_ART_TOTEMS.filter((t) => ['astrolabe', 'eclipse', 'venn-lens', 'star-prism', 'prism-cube', 'pulse-lines'].includes(t.id));
  } else if (topo === 'quadrant-grid' || topo === 'side-split' || fam === 'design-history') {
    pool = FOCAL_ART_TOTEMS.filter((t) => ['bauhaus-geo', 'arch-steps', 'prism-cube', 'ribbon-arc', 'venn-lens', 'breath-void'].includes(t.id));
  }
  const hash = Math.abs(((seed | 0) * 2654435761) ^ (archetype?.id?.length || 7) * 97);
  return pool[hash % pool.length] || FOCAL_ART_TOTEMS[0];
}

/**
 * Resolves full content context and sanitized copy object for renderCoverFragment().
 * When copyInput.contentMode is omitted (legacy tests/CLI), defaults to 'data-promo' so
 * 100% of existing tests and exports remain untouched.
 */
export function resolveContentContext(copyInput = {}, defaultCopy = {}, genome = {}, pal = {}, archetype = {}) {
  const rawMode = copyInput?.contentMode;
  const contentMode = rawMode || 'data-promo';
  const modeMeta = getContentModeMeta(contentMode);
  const presetIdx = Math.max(0, Number(copyInput?.presetIndex || 0) | 0);
  const modePresets = MODE_PRESETS[contentMode] || [];
  const activePreset = modePresets.length ? modePresets[presetIdx % modePresets.length] : null;

  // Determine active focalMode
  let focalMode = copyInput?.focalMode || modeMeta.defaultFocalMode || 'metric';
  if (contentMode === 'data-promo' && !copyInput?.focalMode) focalMode = 'metric';
  if (contentMode === 'pure-abstract' && !copyInput?.focalMode) focalMode = 'auto-art';

  const hideTitle = Boolean(copyInput?.hideTitle);
  const hideChrome = copyInput?.hideChrome !== undefined ? Boolean(copyInput.hideChrome) : Boolean(modeMeta.hideChrome);
  const abstractHero = contentMode === 'pure-abstract' && !hideTitle;
  const fullBleedMedia = Boolean(copyInput?.fullBleedMedia);
  const mediaStyle = copyInput?.mediaStyle || 'original'; // original | film | duotone | muted
  const rawUserImages = Array.isArray(copyInput?.userImages)
    ? copyInput.userImages.filter((u) => typeof u === 'string' && u.length > 0).slice(0, 4)
    : [];
  const userImage = copyInput?.userImage || rawUserImages[0] || '';
  const collageEnabled = copyInput?.collageEnabled !== false && rawUserImages.length >= 2;
  const effectiveImages = collageEnabled ? rawUserImages : userImage ? [userImage] : [];
  const effectiveImage =
    userImage || (focalMode === 'user-image' || fullBleedMedia ? buildProceduralGalleryArtUri(pal, genome?.seed || 42) : '');

  // Merge base copy depending on mode so business promo words NEVER leak into pure-abstract / poetic / media / life modes
  let merged;
  if (contentMode === 'pure-abstract') {
    const idxCode = String((Math.abs((genome?.seed || 1) % 89) + 10)).padStart(2, '0');
    merged = {
      ...defaultCopy,
      ...copyInput,
      brand: `NO.${idxCode}`,
      tag: 'FORM',
      windowTitle: `STUDY · ${idxCode}`,
      lead: '',
      title: 'FORM',
      titleShort: 'FORM',
      keyword: '',
      bigNum: '○',
      glyph: '○',
      subline: '· · ·',
      metaLine: `SPECIMEN ${idxCode}`,
      metaLeft: 'RATIO',
      metaRight: '1 : 1.618',
      badge: 'RAW',
      ctaCancel: '—',
      ctaPrimary: '○',
      footerLeft: `COMPOSITION · ${idxCode}`,
      footerRight: 'PURE',
    };
  } else if (activePreset) {
    // Allow user custom edits on top of the active genre preset when explicitly edited
    const useUserOverrides = Boolean(copyInput?._userEdited);
    merged = {
      ...defaultCopy,
      ...activePreset,
      ...(useUserOverrides ? copyInput : {}),
    };
    if (!useUserOverrides && copyInput?.title && contentMode === 'free-custom') {
      merged.title = copyInput.title;
    }
  } else {
    merged = { ...defaultCopy, ...copyInput };
  }

  // In free-custom mode, start from neutral museum defaults (zero tech/promo leakage) & respect every field explicitly entered
  if (contentMode === 'free-custom') {
    const neutralFreeDefaults = {
      brand: '',
      tag: '',
      windowTitle: 'STUDIO',
      lead: '',
      title: '',
      titleShort: '',
      keyword: '',
      bigNum: '○',
      glyph: '光',
      subline: '',
      metaLine: '',
      metaLeft: '',
      metaRight: '',
      badge: '',
      ctaCancel: '',
      ctaPrimary: '',
      footerLeft: '',
      footerRight: '',
    };
    merged = { ...neutralFreeDefaults, ...copyInput };
    if (copyInput.title !== undefined) {
      merged.title = copyInput.title;
      merged.titleShort = copyInput.titleShort ?? String(copyInput.title).slice(0, 6);
    }
  }

  // If user chose hideChrome in non-data modes, gently declutter noisy promo slots
  if (hideChrome && contentMode !== 'data-promo' && contentMode !== 'pure-abstract') {
    merged.ctaCancel = merged.ctaCancel || '';
    merged.badge = merged.tag || '';
  }

  const totem = pickFocalTotem(archetype, (genome?.seed || 42) + (Number(copyInput?.totemSeedOffset || 0) * 13), copyInput?.totemId);
  const focalGlyph = String(copyInput?.glyph || merged.glyph || (merged.title ? merged.title.replace(/[|\s]/g, '').slice(0, 1) : '光') || '光').slice(0, 2);

  // Determine the compact clip/SVG glyph for SVG <clipPath><text> archetypes
  const svgClipGlyph =
    focalMode === 'metric'
      ? String(merged.bigNum || '46%')
      : focalMode === 'glyph'
        ? focalGlyph
        : focalMode === 'blank'
          ? '·'
          : '○';

  const ctx = {
    contentMode,
    focalMode,
    hideTitle,
    hideChrome,
    abstractHero,
    fullBleedMedia,
    mediaStyle,
    userImage,
    userImages: rawUserImages,
    effectiveImages,
    collageEnabled,
    effectiveImage,
    totem,
    focalGlyph,
    svgClipGlyph,
    pal,
    archetype,
    seed: genome?.seed || 42,
  };

  merged._ctx = ctx;
  return { copy: merged, ctx };
}

/* =========================================================================
 * 5. Polymorphic Slot Renderers (Called transparently via core/archetypes/shared.mjs)
 * ========================================================================= */

export function getMediaFilterCss(mediaStyle) {
  if (mediaStyle === 'film') return 'contrast(1.06) saturate(0.88) sepia(0.18)';
  if (mediaStyle === 'duotone') return 'grayscale(1) contrast(1.18)';
  if (mediaStyle === 'muted') return 'saturate(0.62) brightness(1.03) contrast(0.96)';
  return 'none';
}

/**
 * Renders the Universal Focal Slot (.cl-big-num inner HTML) for ALL 87 archetypes.
 * Returns null if default metric rendering should proceed.
 */
export function renderUniversalFocalHtml(rawBigNum, ctx) {
  if (!ctx || ctx.focalMode === 'metric') return null;

  if (ctx.focalMode === 'blank') {
    return `<span class="cl-focal-blank" aria-hidden="true"></span>`;
  }

  if (ctx.focalMode === 'glyph') {
    return `<span class="cl-focal-glyph">${escapeHtml(ctx.focalGlyph || '光')}</span>`;
  }

  if (ctx.focalMode === 'user-image') {
    const src = ctx.effectiveImage;
    const filterCss = getMediaFilterCss(ctx.mediaStyle);
    const duoOverlay =
      ctx.mediaStyle === 'duotone'
        ? `<span class="cl-focal-duotone" style="background:${ctx.pal?.accent1 || '#4F7CFF'};"></span>`
        : '';
    return `<span class="cl-focal-media" style="border-color:currentColor;">
      <img src="${src}" alt="" style="filter:${filterCss};"/>
      ${duoOverlay}
    </span>`;
  }

  // Default: 'auto-art' — 12 crisp vector art totems
  const hi = ctx.pal?.accent2 || ctx.pal?.accent1 || '#FFC900';
  return `<span class="cl-focal-art" data-totem="${ctx.totem.id}">${ctx.totem.svg({ hi })}</span>`;
}

/**
 * Renders structurally distinct pure-abstract geometric typographic silhouettes for .cl-hero (horizontal),
 * tailored to each archetype's topology & grammar so distinct layouts stay unmistakably recognizable
 * even with zero business copy.
 */
export function renderAbstractHeroBarsHtml(ctx) {
  if (!ctx) return '';
  if (ctx.hideTitle) return `<span class="cl-hero-empty" aria-hidden="true"></span>`;
  const topo = ctx.archetype?.topology || 'top-title';
  const gram = ctx.archetype?.grammar || 'G1';
  const v = Math.abs((ctx.seed || 0) + (ctx.archetype?.id?.length || 0)) % 3;

  if (topo === 'portal-orbit' || gram === 'G5') {
    return `<span class="cl-abs-hero cl-abs-center" aria-hidden="true">
      <span class="cl-abs-line cl-abs-hair" style="width:46%;"></span>
      <span class="cl-abs-line cl-abs-main" style="width:${v === 0 ? 86 : 78}%;"></span>
      <span class="cl-abs-line cl-abs-setup" style="width:36%;"></span>
    </span>`;
  }
  if (topo === 'quadrant-grid' || gram === 'G3' || gram === 'G9') {
    return `<span class="cl-abs-hero cl-abs-grid" aria-hidden="true">
      <span class="cl-abs-row"><span class="cl-abs-dot"></span><span class="cl-abs-line cl-abs-setup" style="width:54%;"></span></span>
      <span class="cl-abs-line cl-abs-main" style="width:94%;"></span>
      <span class="cl-abs-row"><span class="cl-abs-line cl-abs-tail" style="width:44%;"></span><span class="cl-abs-line cl-abs-tail" style="width:38%; opacity:0.35;"></span></span>
    </span>`;
  }
  if (topo === 'collage-slant' || gram === 'G2' || gram === 'G6') {
    return `<span class="cl-abs-hero cl-abs-step" aria-hidden="true">
      <span class="cl-abs-line cl-abs-setup" style="width:48%; margin-left:14%;"></span>
      <span class="cl-abs-line cl-abs-main" style="width:88%;"></span>
      <span class="cl-abs-line cl-abs-tail" style="width:58%; margin-left:24%;"></span>
    </span>`;
  }
  if (topo === 'side-split' || gram === 'G4' || gram === 'G8') {
    return `<span class="cl-abs-hero cl-abs-split" aria-hidden="true">
      <span class="cl-abs-line cl-abs-main" style="width:92%; height:0.72em;"></span>
      <span class="cl-abs-line cl-abs-hair" style="width:100%;"></span>
      <span class="cl-abs-line cl-abs-tail" style="width:44%;"></span>
    </span>`;
  }
  if (topo === 'top-num' || gram === 'G7' || gram === 'G10') {
    return `<span class="cl-abs-hero cl-abs-double" aria-hidden="true">
      <span class="cl-abs-line cl-abs-main" style="width:${v === 0 ? 74 : 84}%; height:0.52em;"></span>
      <span class="cl-abs-line cl-abs-main" style="width:${v === 0 ? 96 : 68}%; height:0.52em; opacity:0.74;"></span>
    </span>`;
  }

  const w1 = v === 0 ? 44 : v === 1 ? 56 : 38;
  const w2 = v === 0 ? 92 : v === 1 ? 82 : 88;
  const w3 = v === 0 ? 64 : v === 1 ? 70 : 52;
  return `<span class="cl-abs-hero" aria-hidden="true">
    <span class="cl-abs-line cl-abs-setup" style="width:${w1}%;"></span>
    <span class="cl-abs-line cl-abs-main" style="width:${w2}%;"></span>
    <span class="cl-abs-line cl-abs-tail" style="width:${w3}%;"></span>
  </span>`;
}

/**
 * Renders pure-abstract vertical calligraphy rhythm bars for vertical-spine archetypes.
 */
export function renderAbstractVerticalBarsHtml(ctx) {
  if (!ctx) return '';
  if (ctx.hideTitle) return `<span class="cl-hero-empty" aria-hidden="true"></span>`;
  return `<span class="cl-abs-vert" aria-hidden="true">
    <span class="cl-abs-vcol cl-abs-vmain"></span>
    <span class="cl-abs-vcol cl-abs-vsub"></span>
  </span>`;
}

/**
 * Renders optional full-bleed background photography canvas when `fullBleedMedia` is enabled.
 */
export function renderFullBleedMediaHtml(ctx) {
  if (!ctx || !ctx.fullBleedMedia || !ctx.effectiveImage) return '';
  const filterCss = getMediaFilterCss(ctx.mediaStyle);
  const scrimColor = ctx.pal?.isDark ? 'rgba(10, 12, 18, 0.42)' : 'rgba(250, 248, 242, 0.34)';
  const duoTint =
    ctx.mediaStyle === 'duotone'
      ? `<div style="position:absolute; inset:0; background:${ctx.pal?.accent1 || '#4F7CFF'}; mix-blend-mode:multiply; opacity:0.55;"></div>`
      : '';
  return `<div class="cl-fullbleed-media" aria-hidden="true" style="position:absolute; inset:0; z-index:1; pointer-events:none; overflow:hidden;">
    <img src="${ctx.effectiveImage}" alt="" style="width:100%; height:100%; object-fit:cover; display:block; filter:${filterCss};"/>
    ${duoTint}
    <div style="position:absolute; inset:0; background:${scrimColor};"></div>
  </div>`;
}

/**
 * CSS rules injected into every cover fragment supporting Universal Focal Slots,
 * Abstract Typo Rhythm Bars, User Media Frames, and Clean Chrome Hiding.
 */
export function buildContentModeCss(uid, ctx) {
  const hideTitleCss = ctx?.hideTitle
    ? `.cl-root-${uid} .cl-hero { visibility: hidden !important; opacity: 0 !important; pointer-events: none; }`
    : '';

  const fullBleedCss = ctx?.fullBleedMedia
    ? `
    .cl-root-${uid}[data-fullbleed-media="1"] .cl-card {
      opacity: 0.92;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
    }`
    : '';

  const pureAbstractCss =
    ctx?.contentMode === 'pure-abstract'
      ? `
    .cl-root-${uid}[data-content-mode="pure-abstract"] .cl-pill {
      opacity: 0.72;
      letter-spacing: 0.14em;
    }`
      : '';

  return `
    .cl-root-${uid} .cl-focal-art {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.56em;
      height: 1.18em;
      vertical-align: middle;
      line-height: 1;
    }
    .cl-root-${uid} .cl-focal-art svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
    }
    .cl-root-${uid} .cl-focal-media {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.88em;
      height: 1.46em;
      border-radius: 0.12em;
      border: 3px solid currentColor;
      overflow: hidden;
      vertical-align: middle;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);
      background: rgba(0, 0, 0, 0.08);
    }
    .cl-root-${uid} .cl-focal-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .cl-root-${uid} .cl-focal-duotone {
      position: absolute;
      inset: 0;
      mix-blend-mode: multiply;
      opacity: 0.62;
      pointer-events: none;
    }
    .cl-root-${uid} .cl-focal-glyph {
      display: inline-block;
      font-family: "Source Han Serif CN", "Noto Serif SC", "LXGW WenKai", serif;
      font-weight: 900;
      line-height: 0.92;
      letter-spacing: 0;
    }
    .cl-root-${uid} .cl-focal-blank {
      display: inline-block;
      width: 0.85em;
      height: 0.85em;
      border: 1.5px solid currentColor;
      border-radius: 50%;
      opacity: 0.28;
      vertical-align: middle;
    }
    .cl-root-${uid} .cl-abs-hero {
      display: inline-flex;
      flex-direction: column;
      gap: 0.26em;
      width: min(100%, 6.2em);
      min-width: 3.4em;
      vertical-align: middle;
    }
    .cl-root-${uid} .cl-abs-center {
      align-items: center;
    }
    .cl-root-${uid} .cl-abs-row {
      display: flex;
      align-items: center;
      gap: 0.22em;
      width: 100%;
    }
    .cl-root-${uid} .cl-abs-dot {
      width: 0.28em;
      height: 0.28em;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.72;
      flex-shrink: 0;
    }
    .cl-root-${uid} .cl-abs-hair {
      height: 0.08em;
      opacity: 0.48;
      border-radius: 1px;
    }
    .cl-root-${uid} .cl-abs-line {
      display: block;
      border-radius: 3px;
      background: currentColor;
    }
    .cl-root-${uid} .cl-abs-setup {
      height: 0.24em;
      opacity: 0.42;
    }
    .cl-root-${uid} .cl-abs-main {
      height: 0.62em;
      opacity: 0.92;
    }
    .cl-root-${uid} .cl-abs-tail {
      height: 0.28em;
      opacity: 0.62;
    }
    .cl-root-${uid} .cl-abs-vert {
      display: inline-flex;
      flex-direction: row;
      gap: 0.26em;
      align-items: flex-start;
      height: 4.8em;
      writing-mode: horizontal-tb;
    }
    .cl-root-${uid} .cl-abs-vcol {
      display: block;
      border-radius: 3px;
      background: currentColor;
    }
    .cl-root-${uid} .cl-abs-vmain {
      width: 0.56em;
      height: 100%;
      opacity: 0.9;
    }
    .cl-root-${uid} .cl-abs-vsub {
      width: 0.24em;
      height: 68%;
      opacity: 0.45;
    }
    ${hideTitleCss}
    ${fullBleedCss}
    ${pureAbstractCss}
  `;
}

/* =========================================================================
 * 6. Pure-Math Image Palette Extractor (OKLCH Harmonized 4-Swatch Palette)
 *    Runs on any flat Uint8ClampedArray RGBA buffer (Node tests or Browser Canvas).
 * ========================================================================= */
export function extractPaletteFromRgba(rgba, width, height, name = '取自我的图') {
  if (!rgba || !rgba.length || width <= 0 || height <= 0) {
    return null;
  }
  const buckets = new Map();
  const totalPixels = width * height;
  const stride = Math.max(1, Math.floor(totalPixels / 1800));

  for (let i = 0; i < totalPixels; i += stride) {
    const o = i * 4;
    if (rgba[o + 3] < 140) continue;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    let rec = buckets.get(key);
    if (!rec) {
      rec = { r: 0, g: 0, b: 0, n: 0 };
      buckets.set(key, rec);
    }
    rec.r += r;
    rec.g += g;
    rec.b += b;
    rec.n++;
  }

  const swatches = [];
  for (const rec of buckets.values()) {
    const r = Math.round(rec.r / rec.n);
    const g = Math.round(rec.g / rec.n);
    const b = Math.round(rec.b / rec.n);
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    const ok = rgbToOklch(r, g, b);
    swatches.push({ hex, r, g, b, n: rec.n, L: ok.L, C: ok.C, H: ok.H });
  }
  if (!swatches.length) return null;

  swatches.sort((a, b) => b.n - a.n);
  const dominant = swatches[0];

  // Pick highest chroma vivid accent distinct in hue from dominant
  const chromaSorted = [...swatches].sort((a, b) => (b.C * Math.log2(b.n + 2)) - (a.C * Math.log2(a.n + 2)));
  const accent1 = chromaSorted[0] || dominant;

  // Pick secondary accent separated in hue (>= 38 deg) or lightness
  const hueDist = (h1, h2) => {
    const d = Math.abs(h1 - h2) % 360;
    return d > 180 ? 360 - d : d;
  };
  let accent2 = chromaSorted.find((s) => hueDist(s.H, accent1.H) >= 38 && s.C >= 0.04) || swatches[1] || dominant;
  if (accent2.hex === accent1.hex) {
    accent2 = { hex: shiftOklch(accent1.hex, 0.08, 0.02, 48) };
  }

  // Pick clean background & crisp ink anchor
  const lightest = [...swatches].sort((a, b) => b.L - a.L)[0];
  const darkest = [...swatches].sort((a, b) => a.L - b.L)[0];
  const isDarkPhoto = dominant.L < 0.44;
  const bgHex = isDarkPhoto
    ? (darkest.L < 0.28 ? darkest.hex : shiftOklch(dominant.hex, -0.22, -0.02, 0))
    : (lightest.L > 0.78 ? lightest.hex : shiftOklch(dominant.hex, 0.24, -0.03, 0));
  const inkHex = isDarkPhoto
    ? (lightest.L > 0.76 ? lightest.hex : oklchToHex(0.94, Math.min(0.03, accent1.C), accent1.H))
    : (darkest.L < 0.28 ? darkest.hex : oklchToHex(0.18, Math.min(0.04, accent1.C), accent1.H));

  return {
    id: `user-media-${Date.now().toString(36).slice(-5)}`,
    n: name,
    c: 'user-media',
    hex: [bgHex, accent1.hex, accent2.hex, inkHex],
  };
}

/**
 * Joint Multi-Image OKLCH Harmonized 4-Swatch Extractor (2-4 collage photos).
 * Gives equal total weight to every photo (so larger/busier photos cannot drown others)
 * and prefers hue-separated accents drawn from distinct photos when available.
 */
export function extractPaletteFromMultipleRgba(samples, name = '取自多图拼贴') {
  const valid = (Array.isArray(samples) ? samples : [])
    .filter((s) => s && s.rgba && s.rgba.length && s.width > 0 && s.height > 0)
    .slice(0, 4);
  if (!valid.length) return null;
  if (valid.length === 1) {
    return extractPaletteFromRgba(valid[0].rgba, valid[0].width, valid[0].height, name);
  }

  const buckets = new Map();
  valid.forEach((sample, imgIdx) => {
    const { rgba, width, height } = sample;
    const totalPixels = width * height;
    const stride = Math.max(1, Math.floor(totalPixels / 1200));
    let opaqueCount = 0;
    for (let i = 0; i < totalPixels; i += stride) {
      if (rgba[i * 4 + 3] >= 140) opaqueCount++;
    }
    if (opaqueCount === 0) return;
    const pxWeight = 1 / (opaqueCount * valid.length);
    const bit = 1 << imgIdx;

    for (let i = 0; i < totalPixels; i += stride) {
      const o = i * 4;
      if (rgba[o + 3] < 140) continue;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let rec = buckets.get(key);
      if (!rec) {
        rec = { r: 0, g: 0, b: 0, w: 0, n: 0, imgMask: 0 };
        buckets.set(key, rec);
      }
      rec.r += r * pxWeight;
      rec.g += g * pxWeight;
      rec.b += b * pxWeight;
      rec.w += pxWeight;
      rec.n++;
      rec.imgMask |= bit;
    }
  });

  const swatches = [];
  for (const rec of buckets.values()) {
    if (rec.w <= 0) continue;
    const r = Math.min(255, Math.max(0, Math.round(rec.r / rec.w)));
    const g = Math.min(255, Math.max(0, Math.round(rec.g / rec.w)));
    const b = Math.min(255, Math.max(0, Math.round(rec.b / rec.w)));
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    const ok = rgbToOklch(r, g, b);
    swatches.push({ hex, r, g, b, w: rec.w, n: rec.n, imgMask: rec.imgMask, L: ok.L, C: ok.C, H: ok.H });
  }
  if (!swatches.length) return null;

  swatches.sort((a, b) => b.w - a.w);
  const dominant = swatches[0];

  const scoreChroma = (s) => s.C * Math.log2(s.w * 2400 + 2);
  const chromaSorted = [...swatches].sort((a, b) => scoreChroma(b) - scoreChroma(a));
  const accent1 = chromaSorted[0] || dominant;

  const hueDist = (h1, h2) => {
    const d = Math.abs(h1 - h2) % 360;
    return d > 180 ? 360 - d : d;
  };
  // Prefer a hue-separated high-chroma accent originating from a different photo in the collage
  let accent2 =
    chromaSorted.find((s) => s.imgMask !== accent1.imgMask && hueDist(s.H, accent1.H) >= 36 && s.C >= 0.04) ||
    chromaSorted.find((s) => hueDist(s.H, accent1.H) >= 36 && s.C >= 0.04) ||
    swatches[1] ||
    dominant;
  if (accent2.hex === accent1.hex) {
    accent2 = { hex: shiftOklch(accent1.hex, 0.08, 0.02, 48) };
  }

  const lightest = [...swatches].sort((a, b) => b.L - a.L)[0];
  const darkest = [...swatches].sort((a, b) => a.L - b.L)[0];
  // Use weighted mean lightness across the collage set to anchor light vs dark canvas cleanly
  let meanL = 0;
  for (const s of swatches) meanL += s.L * s.w;
  const isDarkSet = meanL < 0.44;
  const bgHex = isDarkSet
    ? (darkest.L < 0.28 ? darkest.hex : shiftOklch(dominant.hex, -0.22, -0.02, 0))
    : (lightest.L > 0.78 ? lightest.hex : shiftOklch(dominant.hex, 0.24, -0.03, 0));
  const inkHex = isDarkSet
    ? (lightest.L > 0.76 ? lightest.hex : oklchToHex(0.94, Math.min(0.03, accent1.C), accent1.H))
    : (darkest.L < 0.28 ? darkest.hex : oklchToHex(0.18, Math.min(0.04, accent1.C), accent1.H));

  return {
    id: `user-collage-${Date.now().toString(36).slice(-5)}`,
    n: name,
    c: 'user-media',
    hex: [bgHex, accent1.hex, accent2.hex, inkHex],
    sourceCount: valid.length,
  };
}
