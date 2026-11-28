/**
 * ChooseLove v1.0 Ten Macro Composition Grammars (core/grammars.mjs)
 *
 * Decouples macro visual bone structure from surface skin (B1):
 *   G1  bleed-num      出血巨字 (0.9~1.2x canvas width bleeding crop)
 *   G2  diagonal-split 对角硬切 (clip-path diagonal 2-tone + cross-seam color flip)
 *   G3  editorial-grid 杂志多栏 (12-col towering masthead + vertical rail + breaking block)
 *   G4  vertical-spine 竖排书脊 (writing-mode: vertical-rl + tcy + >=55% whitespace)
 *   G5  center-totem   中心图腾 (central sculptural totem ~60% + corner micro typography)
 *   G6  stepped-z      阶梯 Z 形 (3-step diagonal cascade 0.5 / 1.0 / 0.7)
 *   G7  glyph-window   字形视窗 (art layer clipped inside monumental glyph)
 *   G8  type-wall      满版字墙 (repeating 0.12-opacity log/type wall + 1 highlighted line)
 *   G9  tall-slip      长条票据 (narrow top-to-bottom bleeding tilted slip, TOTAL = bigNum)
 *   G10 before-after   前后分屏 (dramatic 46% -> 0 split comparison across sharp divider)
 *
 * Also provides DOM/structural layout signature math for automated diversity assertions:
 *   - Pairwise L2 distance between all 10 grammars >= 0.25
 *   - 50-round grammar distribution Shannon entropy >= ln(6) (~1.79)
 */

export const MACRO_GRAMMARS = [
  {
    id: 'G1',
    key: 'bleed-num',
    name: '出血巨字',
    hook180: '半个巨大的裁切数字',
    // Canonical normalized signature [heroCx, heroCy, heroW, heroH, numCx, numCy, numW, numH, alignCode, whitespace]
    canonicalSig: [0.42, 0.24, 0.76, 0.24, 0.62, 0.74, 0.96, 0.42, 0.0, 0.34],
  },
  {
    id: 'G2',
    key: 'diagonal-split',
    name: '对角硬切',
    hook180: '撞色斜线分割',
    canonicalSig: [0.38, 0.28, 0.72, 0.26, 0.72, 0.78, 0.48, 0.26, 0.0, 0.38],
  },
  {
    id: 'G3',
    key: 'editorial-grid',
    name: '杂志多栏',
    hook180: '顶天大字加破框图块',
    canonicalSig: [0.42, 0.26, 0.78, 0.30, 0.32, 0.74, 0.54, 0.26, 0.0, 0.30],
  },
  {
    id: 'G4',
    key: 'vertical-spine',
    name: '竖排书脊',
    hook180: '一列竖字配一枚朱印',
    canonicalSig: [0.76, 0.46, 0.22, 0.62, 0.24, 0.74, 0.28, 0.22, 1.0, 0.62],
  },
  {
    id: 'G5',
    key: 'center-totem',
    name: '中心图腾',
    hook180: '视觉中心雕塑物件',
    canonicalSig: [0.50, 0.22, 0.76, 0.22, 0.50, 0.62, 0.56, 0.30, 0.5, 0.44],
  },
  {
    id: 'G6',
    key: 'stepped-z',
    name: '阶梯 Z 形',
    hook180: '对角三段阶梯视线',
    canonicalSig: [0.50, 0.46, 0.72, 0.36, 0.74, 0.80, 0.44, 0.20, 0.25, 0.36],
  },
  {
    id: 'G7',
    key: 'glyph-window',
    name: '字形视窗',
    hook180: '巨字图案镂空视窗',
    canonicalSig: [0.50, 0.18, 0.80, 0.18, 0.50, 0.60, 0.88, 0.46, 0.5, 0.32],
  },
  {
    id: 'G8',
    key: 'type-wall',
    name: '满版字墙',
    hook180: '满屏暗字中一条亮行',
    canonicalSig: [0.50, 0.58, 0.86, 0.20, 0.76, 0.22, 0.40, 0.22, 0.0, 0.18],
  },
  {
    id: 'G9',
    key: 'tall-slip',
    name: '长条票据',
    hook180: '一条贯穿上下的斜白纸',
    canonicalSig: [0.50, 0.34, 0.56, 0.26, 0.50, 0.78, 0.54, 0.22, 0.5, 0.42],
  },
  {
    id: 'G10',
    key: 'before-after',
    name: '前后分屏',
    hook180: '一组反差数字硬切对比',
    canonicalSig: [0.50, 0.20, 0.82, 0.20, 0.26, 0.68, 0.42, 0.28, 0.5, 0.30],
  },
];

export const GRAMMAR_MAP = new Map(MACRO_GRAMMARS.map((g) => [g.id, g]));

export function getGrammar(id) {
  return GRAMMAR_MAP.get(id) || MACRO_GRAMMARS[0];
}

/**
 * Computes normalized 10D layout signature from measured DOM bounding boxes
 * (`heroRect`, `numRect`, `canvasW`, `canvasH`, `alignCode`, `whitespaceRatio`).
 */
export function buildLayoutSignature({ heroRect, numRect, canvasW, canvasH, alignCode = 0, whitespaceRatio = 0.35 }) {
  const norm = (r) => {
    if (!r || !canvasW || !canvasH) return [0.5, 0.5, 0, 0];
    return [
      (r.x + r.width * 0.5) / canvasW,
      (r.y + r.height * 0.5) / canvasH,
      Math.min(1.2, r.width / canvasW),
      Math.min(1.2, r.height / canvasH),
    ];
  };
  return [...norm(heroRect), ...norm(numRect), alignCode, whitespaceRatio];
}

export function signatureL2(sigA, sigB) {
  let s = 0;
  const n = Math.min(sigA.length, sigB.length);
  for (let i = 0; i < n; i++) {
    const d = sigA[i] - sigB[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

/**
 * Shannon entropy (nats) of grammar IDs sampled over N rounds.
 */
export function grammarEntropy(grammarIds) {
  if (!grammarIds || !grammarIds.length) return 0;
  const counts = new Map();
  for (const id of grammarIds) counts.set(id, (counts.get(id) || 0) + 1);
  const total = grammarIds.length;
  let H = 0;
  for (const c of counts.values()) {
    const p = c / total;
    H -= p * Math.log(p);
  }
  return H;
}
