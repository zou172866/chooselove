/**
 * ChooseLove Swiss Modular Grid & Harmonic Type Scale Engine (core/swiss_grammar.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - Four canonical cover aspect ratios with platform safe-zone protection:
 *      3:4  (540x720 @2x = 1080x1440)  Xiaohongshu / WeChat Channels feed
 *      9:16 (540x960 @2x = 1080x1920)  Douyin / Reels vertical safe zone (y=138..796 inside 3:4 crop)
 *      4:3  (720x540 @2x = 1440x1080)  Bilibili / Douyin horizontal recommendation
 *      16:9 (960x540 @2x = 1920x1080)  Bilibili widescreen dual-cover (bottom-right duration clearance)
 *  - Modular grid & harmonic scale solver (Golden Ratio, Perfect Fifth, Perfect Fourth, Major Third)
 */

export const ASPECT_SPECS = {
  '3:4': {
    id: '3:4',
    label: '信息流 3:4（小红书/视频号）',
    fileSuffix: '信息流3比4_小红书视频号版',
    w: 540,
    h: 720,
    safe: { top: 26, right: 28, bottom: 26, left: 28 },
    orientation: 'portrait',
    isWide: false,
    badgeClearanceRight: 0,
  },
  '9:16': {
    id: '9:16',
    label: '竖屏 9:16（抖音/视频号安全区）',
    fileSuffix: '竖屏9比16_抖音视频号版',
    w: 540,
    h: 960,
    // Strictly inside Douyin/Channels UI safe zone AND 3:4 center crop (y=120..840)
    safe: { top: 138, right: 32, bottom: 164, left: 28 },
    orientation: 'tall',
    isWide: false,
    badgeClearanceRight: 0,
  },
  '4:3': {
    id: '4:3',
    label: '横版 4:3（B站/抖音推荐）',
    fileSuffix: '横版4比3_B站抖音推荐版',
    w: 720,
    h: 540,
    safe: { top: 22, right: 34, bottom: 22, left: 30 },
    orientation: 'landscape',
    isWide: true,
    badgeClearanceRight: 52,
  },
  '16:9': {
    id: '16:9',
    label: '横屏 16:9（B站双封面）',
    fileSuffix: '横屏16比9_B站双封面版',
    w: 960,
    h: 540,
    // Bottom-right clearance reserved for Bilibili duration pill
    safe: { top: 22, right: 40, bottom: 22, left: 32 },
    orientation: 'widescreen',
    isWide: true,
    badgeClearanceRight: 112,
  },
};

export const HARMONIC_RATIOS = {
  golden: 1.618,
  fifth: 1.5,
  augFourth: 1.414,
  fourth: 1.333,
  majorThird: 1.25,
};

export function getAspectSpec(aspect = '3:4') {
  return ASPECT_SPECS[aspect] || ASPECT_SPECS['3:4'];
}

/**
 * Computes responsive Swiss modular grid geometry and harmonic typography ladder
 * adapted to aspect ratio & density parameter (0 = ultra airy, 1 = dense editorial).
 */
export function solveSwissGrid(aspect = '3:4', opts = {}) {
  const spec = getAspectSpec(aspect);
  const density = Math.max(0, Math.min(1, opts.density ?? 0.5));
  const ratio = HARMONIC_RATIOS[opts.scaleKey || 'fourth'] || 1.333;

  const extraPad = Math.round((1 - density) * 14);
  const padTop = spec.safe.top + extraPad;
  const padBottom = spec.safe.bottom + extraPad;
  const padLeft = spec.safe.left + extraPad;
  const padRight = spec.safe.right + extraPad;

  const innerW = spec.w - padLeft - padRight;
  const innerH = spec.h - padTop - padBottom;

  const cols = spec.id === '16:9' ? 12 : spec.id === '4:3' ? 8 : 6;
  const rows = spec.id === '9:16' ? 8 : 6;
  const gutter = Math.round(10 + (1 - density) * 8);
  const colW = (innerW - gutter * (cols - 1)) / cols;
  const rowH = (innerH - gutter * (rows - 1)) / rows;

  // Base unit scaled cleanly to inner canvas height & width
  const baseScale = Math.min(innerW / 480, innerH / 520);
  const micro = Math.max(12, Math.round(13.5 * baseScale));
  const meta = Math.max(15, Math.round(17.5 * baseScale));
  const sub = Math.max(18, Math.round(meta * Math.pow(ratio, 0.85)));
  const title = Math.max(36, Math.round(sub * Math.pow(ratio, 1.85)));
  const heroNum = Math.max(58, Math.round(title * Math.pow(ratio, 1.35)));

  return {
    spec,
    w: spec.w,
    h: spec.h,
    pad: { top: padTop, right: padRight, bottom: padBottom, left: padLeft },
    innerW,
    innerH,
    cols,
    rows,
    gutter,
    colW,
    rowH,
    typeScale: {
      micro,
      meta,
      sub,
      title: Math.min(title, spec.isWide ? 74 : 68),
      heroNum: Math.min(heroNum, spec.isWide ? 116 : 108),
    },
    colX: (c) => padLeft + c * (colW + gutter),
    spanW: (n) => n * colW + (n - 1) * gutter,
    rowY: (r) => padTop + r * (rowH + gutter),
    spanH: (n) => n * rowH + (n - 1) * gutter,
  };
}
