/**
 * ChooseLove v2.0 Hand-Drawn Pressure-Stroke, Riso AM Halftone, Localized Holo Foil & 9 Soul Skins
 * (core/rough_riso.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - B4 Tech 3: Double-pass pressure-sensitive filled-polygon hand-drawn stroke (`pressureStroke`)
 *  - B4 Tech 1: Riso true CSS AM halftone dot threshold plate + 2nd-plate misregistration (`highDetail`)
 *  - B4 Tech 2: Localized Holographic Foil Stamping (<= 15% area, diffraction grating on `.cl-big-num`)
 *  - B4 Tech 4: Paper-cut 3-layer same-hue ambient occlusion shadows (`paperCutAoShadowCss`)
 *  - B4 Tech 5: Liquid glass frosted refraction with crisp 1px inner rim highlight over vivid art
 *  - Text-safe sunlit blinds mask avoiding central headline contrast collapse
 *  - Rough-Notation 6 keyword annotations + Vector curved stamp geometry
 */

import { createMulberry32, hexWithAlpha, shiftOklch } from './color_engine.mjs';
import { escapeHtml } from './typography.mjs';

const f = (n) => Number(n.toFixed(2));

/* =========================================================================
 * 1. Pressure-Sensitive Filled-Polygon Hand-Drawn Strokes (B4 Tech 3) & Rough Primitives
 * ========================================================================= */

/**
 * Generates a filled SVG polygon path simulating variable-pressure nib/pen ink width
 * (tapers cleanly at entry & exit with organic pressure tremor — drawn twice with 0.6px jitter).
 */
export function pressureStroke(pts, w0 = 3, rng = Math.random) {
  const n = pts.length;
  if (n < 2) return '';
  const L = [];
  const R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let nx = a[1] - b[1];
    let ny = b[0] - a[0];
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    const t = i / (n - 1);
    const w = w0 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * (0.9 + 0.2 * rng());
    L.push([pts[i][0] + (nx * w) / 2, pts[i][1] + (ny * w) / 2]);
    R.push([pts[i][0] - (nx * w) / 2, pts[i][1] - (ny * w) / 2]);
  }
  const fmt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  return `M${L.map(fmt).join('L')}L${R.reverse().map(fmt).join('L')}Z`;
}

/**
 * Generates a double-pass pressure-sensitive hand-drawn line (2nd pass jittered 0.6px).
 */
export function doublePressureLine(x1, y1, x2, y2, w0 = 3.2, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed || 42);
  const steps = opts.steps || 10;
  const bow = opts.bow ?? 2.2;
  const makePass = (jitter) => {
    const pts = [];
    const midOff = (rng() - 0.5) * bow * 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const arch = Math.sin(Math.PI * t) * midOff;
      pts.push([
        x1 + dx * t + nx * arch + (rng() - 0.5) * jitter,
        y1 + dy * t + ny * arch + (rng() - 0.5) * jitter,
      ]);
    }
    return pressureStroke(pts, w0, rng);
  };
  return `${makePass(0.35)} ${makePass(0.6)}`;
}

/**
 * Generates a double-pass pressure-sensitive hand-drawn rectangle outline (filled polygon path).
 */
export function doublePressureRect(x, y, w, h, w0 = 3.2, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed || 101);
  const o = { ...opts, rng };
  return [
    doublePressureLine(x, y, x + w, y, w0, o),
    doublePressureLine(x + w, y, x + w, y + h, w0, o),
    doublePressureLine(x + w, y + h, x, y + h, w0, o),
    doublePressureLine(x, y + h, x, y, w0, o),
  ].join(' ');
}

export function roughLinePath(x1, y1, x2, y2, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed || 42);
  const roughness = opts.roughness ?? 1.0;
  const bowing = opts.bowing ?? 1.0;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 0.5) return '';

  const maxOff = Math.min(len * 0.06, 2.8) * roughness;
  const rand = (s = 1) => (rng() * 2 - 1) * maxOff * s;

  const singlePass = (scale) => {
    const mx = (x1 + x2) * 0.5 + rand(1.15 * bowing * scale);
    const my = (y1 + y2) * 0.5 + rand(1.15 * bowing * scale);
    const sx = x1 + rand(0.7 * scale);
    const sy = y1 + rand(0.7 * scale);
    const ex = x2 + rand(0.7 * scale);
    const ey = y2 + rand(0.7 * scale);
    return `M ${f(sx)} ${f(sy)} Q ${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}`;
  };

  const passes = opts.singlePass ? 1 : 2;
  let d = singlePass(1);
  if (passes > 1) d += ' ' + singlePass(0.85);
  return d;
}

export function roughRectPath(x, y, w, h, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed || 101);
  const o = { ...opts, rng };
  return [
    roughLinePath(x, y, x + w, y, o),
    roughLinePath(x + w, y, x + w, y + h, o),
    roughLinePath(x + w, y + h, x, y + h, o),
    roughLinePath(x, y + h, x, y, o),
  ].join(' ');
}

export function roughEllipsePath(cx, cy, rx, ry, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed || 77);
  const roughness = opts.roughness ?? 1.0;
  const steps = opts.steps || 14;
  const jitter = Math.min(rx, ry) * 0.055 * roughness;

  const ring = (overlapDeg) => {
    const pts = [];
    const total = ((360 + overlapDeg) * Math.PI) / 180;
    const startAngle = rng() * Math.PI * 2;
    for (let i = 0; i <= steps; i++) {
      const a = startAngle + (i / steps) * total;
      const px = cx + (rx + (rng() * 2 - 1) * jitter) * Math.cos(a);
      const py = cy + (ry + (rng() * 2 - 1) * jitter) * Math.sin(a);
      pts.push([px, py]);
    }
    let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const yc = (pts[i][1] + pts[i + 1][1]) * 0.5;
      d += ` Q ${f(pts[i][0])} ${f(pts[i][1])} ${f(xc)} ${f(yc)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${f(last[0])} ${f(last[1])}`;
    return d;
  };

  return ring(28) + ' ' + ring(16);
}

export function roughHachureLines(x, y, w, h, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed || 202);
  const gap = Math.max(5, opts.gap || 10);
  const lines = [];
  for (let d = -h; d < w + h; d += gap) {
    const x1 = Math.max(x, x + d);
    const y1 = Math.max(y, y + (x1 - (x + d)));
    const x2 = Math.min(x + w, x + d + h);
    const y2 = Math.min(y + h, y + (x2 - (x + d)));
    if (x2 > x1 + 2 && y2 > y1 + 2) {
      lines.push(roughLinePath(x1, y2, x2, y1, { rng, roughness: (opts.roughness ?? 0.8) * 0.7, singlePass: true }));
    }
  }
  return lines.join(' ');
}

/**
 * B4 Tech 4: Three-layer same-hue Paper-Cut Ambient Occlusion CSS filter.
 */
export function paperCutAoFilterCss(pal) {
  const c1 = pal?.shadowContact || 'rgba(30,28,24,0.24)';
  const c2 = pal?.shadowKey || 'rgba(30,28,24,0.16)';
  const c3 = pal?.shadowAmbient || 'rgba(30,28,24,0.10)';
  return `drop-shadow(0 2px 2px ${c1}) drop-shadow(0 8px 14px ${c2}) drop-shadow(0 20px 32px ${c3})`;
}

/* =========================================================================
 * 2. Rough-Notation 6 Keyword Annotations (inline SVG accent wrappers)
 * ========================================================================= */
export const ANNOTATION_STYLES = [
  { id: 'pill-hard', name: '硬胶囊粗框' },
  { id: 'circle', name: '手绘红圈' },
  { id: 'highlight', name: '荧光笔横扫' },
  { id: 'double-underline', name: '手绘双下划线' },
  { id: 'bracket', name: '随性括号' },
  { id: 'box-tilt', name: '手绘斜框' },
];

export function renderKeywordAnnotation(text, type, opts = {}) {
  const color = opts.color || '#FF90E8';
  const ink = opts.ink || '#141414';
  const strokeColor = opts.strokeColor || color;
  const seed = opts.seed || 314;
  const safe = escapeHtml(text);

  if (type === 'pill-hard') {
    return `<span class="cl-anno cl-anno-pill" style="display:inline-block; background:${color}; color:${ink}; border:2.5px solid ${ink}; border-radius:10px; padding:0.04em 0.34em; box-shadow:3px 3px 0 ${ink}; line-height:1.05; vertical-align:baseline;">${safe}</span>`;
  }

  const rng = createMulberry32(seed);
  if (type === 'highlight') {
    const d1 = roughLinePath(4, 24, 196, 22, { rng, roughness: 1.3, singlePass: true });
    const d2 = roughLinePath(194, 27, 6, 28, { rng, roughness: 1.2, singlePass: true });
    return `<span style="position:relative; display:inline-block; padding:0 0.16em; z-index:1;">
      <svg viewBox="0 0 200 44" preserveAspectRatio="none" style="position:absolute; left:-4%; top:8%; width:108%; height:88%; z-index:-1; pointer-events:none; overflow:visible;">
        <path d="${d1}" stroke="${color}" stroke-width="26" stroke-linecap="round" opacity="0.62" fill="none"/>
        <path d="${d2}" stroke="${color}" stroke-width="18" stroke-linecap="round" opacity="0.45" fill="none"/>
      </svg>${safe}</span>`;
  }

  if (type === 'circle') {
    const d = roughEllipsePath(100, 30, 94, 24, { rng, roughness: 1.25 });
    return `<span style="position:relative; display:inline-block; padding:0 0.22em;">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" style="position:absolute; left:-8%; top:-16%; width:116%; height:132%; pointer-events:none; overflow:visible;">
        <path d="${d}" stroke="${strokeColor}" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      </svg>${safe}</span>`;
  }

  if (type === 'double-underline') {
    const d1 = doublePressureLine(2, 10, 198, 8, 3.8, { rng });
    const d2 = doublePressureLine(196, 17, 6, 19, 3.0, { rng });
    return `<span style="position:relative; display:inline-block; padding-bottom:0.06em;">${safe}
      <svg viewBox="0 0 200 24" preserveAspectRatio="none" style="position:absolute; left:0; bottom:-0.16em; width:100%; height:0.28em; pointer-events:none; overflow:visible;">
        <path d="${d1}" fill="${strokeColor}"/>
        <path d="${d2}" fill="${strokeColor}" opacity="0.82"/>
      </svg></span>`;
  }

  if (type === 'bracket') {
    const leftD = roughLinePath(14, 4, 4, 5, { rng, roughness: 0.9, singlePass: true }) + ' ' +
      roughLinePath(4, 5, 4, 55, { rng, roughness: 0.9, singlePass: true }) + ' ' +
      roughLinePath(4, 55, 14, 56, { rng, roughness: 0.9, singlePass: true });
    const rightD = roughLinePath(186, 4, 196, 5, { rng, roughness: 0.9, singlePass: true }) + ' ' +
      roughLinePath(196, 5, 196, 55, { rng, roughness: 0.9, singlePass: true }) + ' ' +
      roughLinePath(196, 55, 186, 56, { rng, roughness: 0.9, singlePass: true });
    return `<span style="position:relative; display:inline-block; padding:0 0.28em;">
      <svg viewBox="0 0 200 60" preserveAspectRatio="none" style="position:absolute; left:-4%; top:-8%; width:108%; height:116%; pointer-events:none; overflow:visible;">
        <path d="${leftD} ${rightD}" stroke="${strokeColor}" stroke-width="4.2" stroke-linecap="round" fill="none"/>
      </svg>${safe}</span>`;
  }

  // box-tilt with pressure stroke
  const d = doublePressureRect(6, 6, 188, 48, 3.4, { rng });
  return `<span style="position:relative; display:inline-block; padding:0.02em 0.24em;">
    <svg viewBox="0 0 200 60" preserveAspectRatio="none" style="position:absolute; left:-5%; top:-10%; width:110%; height:120%; pointer-events:none; overflow:visible; transform:rotate(-1.8deg);">
      <path d="${d}" fill="${strokeColor}"/>
    </svg>${safe}</span>`;
}

/* =========================================================================
 * 3. Vector Curved Stamp / Seal Geometry
 * ========================================================================= */
export function circleTextArcPath(cx, cy, r, position = 'top') {
  if (position === 'top') {
    return `M ${f(cx)},${f(cy + r)} A ${f(r)},${f(r)} 0 1,1 ${f(cx)},${f(cy - r)} A ${f(r)},${f(r)} 0 1,1 ${f(cx)},${f(cy + r)}`;
  }
  return `M ${f(cx)},${f(cy - r)} A ${f(r)},${f(r)} 0 1,0 ${f(cx)},${f(cy + r)} A ${f(r)},${f(r)} 0 1,0 ${f(cx)},${f(cy - r)}`;
}

export function renderCurvedStampSvg(opts = {}) {
  const {
    id = 'stamp',
    size = 112,
    topText = 'CHOOSELOVE · EDITION',
    bottomText = 'OPEN SOURCE',
    centerText = '精选',
    color = '#C83C23',
    rotate = -12,
  } = opts;
  const cx = 60;
  const cy = 60;
  const topArc = circleTextArcPath(cx, cy, 41, 'top');
  const botArc = circleTextArcPath(cx, cy, 46, 'bottom');

  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" style="display:block; transform:rotate(${rotate}deg); overflow:visible;">
    <defs>
      <path id="st-top-${id}" d="${topArc}"/>
      <path id="st-bot-${id}" d="${botArc}"/>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="55" stroke="${color}" stroke-width="3.2" stroke-dasharray="14 2 42 2 18 2"/>
    <circle cx="${cx}" cy="${cy}" r="50" stroke="${color}" stroke-width="1.4"/>
    <circle cx="${cx}" cy="${cy}" r="30" stroke="${color}" stroke-width="1.6" stroke-dasharray="3 2"/>
    <text fill="${color}" font-size="8.6" font-weight="900" letter-spacing="1.4" font-family='"Geist Mono", "Source Han Sans CN", sans-serif'>
      <textPath href="#st-top-${id}" startOffset="50%" text-anchor="middle">${escapeHtml(topText)}</textPath>
    </text>
    <text fill="${color}" font-size="8.2" font-weight="900" letter-spacing="1.4" font-family='"Geist Mono", "Source Han Sans CN", sans-serif'>
      <textPath href="#st-bot-${id}" startOffset="50%" text-anchor="middle">${escapeHtml(bottomText)}</textPath>
    </text>
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="${color}" font-size="17" font-weight="900" font-family='"Source Han Serif CN", "Noto Serif SC", serif'>${escapeHtml(centerText)}</text>
  </svg>`;
}

/* =========================================================================
 * 4. Nine Orthogonal Soul Material Skins (Upgraded B4 Precision)
 * ========================================================================= */
export const MATERIAL_SKINS = [
  {
    id: 'matte-clean',
    name: '纯净哑光',
    traits: { minimalism: 0.6, tactile: -0.4, tech: 0.1, retro: -0.2, drama: -0.2, organic: -0.1 },
  },
  {
    id: 'holo-foil',
    name: '局部全息镭射烫印',
    traits: { minimalism: -0.5, tactile: 0.8, tech: 0.65, retro: 0.15, drama: 0.9, organic: -0.35 },
  },
  {
    id: 'liquid-glass',
    name: '液态玻璃光学折射',
    traits: { minimalism: 0.3, tactile: 0.75, tech: 0.7, retro: -0.5, drama: 0.35, organic: 0.15 },
  },
  {
    id: 'riso-print',
    name: 'Riso 真调幅网点套印',
    traits: { minimalism: -0.1, tactile: 0.9, tech: -0.35, retro: 0.8, drama: 0.4, organic: 0.5 },
  },
  {
    id: 'rough-sketch',
    name: 'Rough 压感手绘纸感',
    traits: { minimalism: 0.0, tactile: 0.75, tech: -0.55, retro: 0.35, drama: 0.15, organic: 0.95 },
  },
  {
    id: 'crt-glitch',
    name: 'CRT 扫描线与微光故障',
    traits: { minimalism: -0.4, tactile: 0.45, tech: 0.95, retro: 0.7, drama: 0.75, organic: -0.7 },
  },
  {
    id: 'sunlit-blinds',
    name: '避字百叶窗斜阳剪影',
    traits: { minimalism: 0.45, tactile: 0.65, tech: -0.45, retro: 0.4, drama: 0.25, organic: 0.6 },
  },
  {
    id: 'clay-soft',
    name: '软糯 3D 黏土柔光拟态',
    traits: { minimalism: 0.15, tactile: 0.9, tech: 0.1, retro: -0.3, drama: 0.2, organic: 0.55 },
  },
  {
    id: 'aqua-watercolor',
    name: '水润晴光 × 水彩晕染',
    traits: { minimalism: 0.05, tactile: 0.7, tech: 0.15, retro: 0.25, drama: 0.3, organic: 0.75 },
  },
];

export const MATERIAL_SKIN_MAP = new Map(MATERIAL_SKINS.map((s) => [s.id, s]));

/**
 * Generates orthogonal CSS + inline SVG overlays for any of the 9 soul material skins.
 * `highDetail = true` enables full export/detail-view shaders (true Riso AM halftone threshold plate,
 * localized holo diffraction foil, edge-refraction glass).
 */
export function renderMaterialSkin(skinId, opts = {}) {
  const { uid = 'sk', w = 540, h = 720, palette, intensity = 0.75, seed = 42, highDetail = false } = opts;
  const k = Math.max(0.15, Math.min(1, intensity));
  const rng = createMulberry32(seed + 911);

  if (skinId === 'matte-clean') {
    return { extraCss: '', underHtml: '', overHtml: '' };
  }

  // B4 Tech 2: Localized Holographic Foil Stamping (ONLY stamps .cl-big-num + crisp corner specular!)
  // Luxury comes from scarcity (area <= 15%), never a cheap full-canvas rainbow blur!
  if (skinId === 'holo-foil') {
    return {
      extraCss: `
        .cl-root-${uid} { --holo-x: 52%; --holo-y: 44%; }
        .cl-root-${uid}[data-focal-mode="metric"] .cl-big-num,
        .cl-root-${uid}[data-focal-mode="glyph"] .cl-big-num {
          color: transparent !important;
          -webkit-background-clip: text !important;
          background-clip: text !important;
          background-image:
            repeating-linear-gradient(115deg, rgba(255,255,255,0) 0 2px, rgba(255,255,255,0.42) 2px 3px),
            conic-gradient(from 210deg at var(--holo-x, 120%) var(--holo-y, -20%),
              #FF5CD6, #00D8FF, #6EEB34, #FFB800, #8A5CFF, #FF5CD6);
          background-blend-mode: overlay;
          filter: drop-shadow(2px 2px 0 ${palette?.ink || '#141414'});
        }
        .cl-root-${uid}[data-focal-mode="auto-art"] .cl-big-num,
        .cl-root-${uid}[data-focal-mode="user-image"] .cl-big-num {
          filter: drop-shadow(0 0 8px rgba(152, 245, 255, 0.42)) drop-shadow(2px 2px 0 ${palette?.ink || '#141414'});
        }
        .cl-root-${uid} .cl-big-num .cl-pct {
          color: inherit;
        }
        .cl-holo-sheen-${uid} {
          position:absolute; inset:0; pointer-events:none; z-index:48;
          background: linear-gradient(115deg,
            transparent 38%,
            rgba(255,255,255,${f(0.28 + k * 0.22)}) 49%,
            rgba(255,255,255,0.06) 54%,
            transparent 62%);
          mix-blend-mode: soft-light;
        }
      `,
      underHtml: '',
      overHtml: `
        <div class="cl-holo-sheen-${uid}"></div>
        <div style="position:absolute; inset:8px; border-radius:14px; pointer-events:none; z-index:49;
          border:2px solid transparent;
          background:linear-gradient(135deg, #FF90E8, #98F5FF, #B1FF6B, #FFC900) border-box;
          -webkit-mask:linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite:xor; mask-composite:exclude; opacity:${f(0.45 + k * 0.35)};"></div>
      `,
    };
  }

  // B4 Tech 5: Liquid Glass with real high-frequency refraction content behind translucent glass cards
  if (skinId === 'liquid-glass') {
    const ac1 = palette?.accent1 || '#98F5FF';
    const ac2 = palette?.accent2 || '#FF90E8';
    const ac3 = palette?.accent3 || '#B1FF6B';
    const cardAlpha = palette?.isDark ? 0.56 : 0.68;
    const glassBg = hexWithAlpha(palette?.surface || '#FFFFFF', cardAlpha);
    const glassInk = palette?.surfaceInk || palette?.ink || '#141414';
    return {
      extraCss: `
        .cl-root-${uid} .cl-card, .cl-root-${uid} .cl-surface {
          background: ${glassBg} !important;
          color: ${glassInk} !important;
          backdrop-filter: blur(${f(11 + k * 5)}px) saturate(1.65) !important;
          -webkit-backdrop-filter: blur(${f(11 + k * 5)}px) saturate(1.65) !important;
          border: 1.5px solid rgba(255,255,255,${palette?.isDark ? '0.28' : '0.82'}) !important;
          box-shadow:
            inset 1.5px 1.5px 0 rgba(255,255,255,0.88),
            inset -1.5px -1.5px 0 ${hexWithAlpha(ac1, 0.42)},
            0 18px 40px ${palette?.shadowKey || 'rgba(10,18,36,0.18)'} !important;
        }
        .cl-root-${uid} .cl-card .cl-big-num, .cl-root-${uid} .cl-surface .cl-big-num {
          color: ${glassInk} !important;
        }
      `,
      underHtml: `
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;">
          <defs>
            ${highDetail ? `<filter id="lg-edge-${uid}">
              <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="${seed % 99}" result="n"/>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="${f(16 * k)}"/>
            </filter>` : ''}
            <linearGradient id="lg-band-${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${ac1}" stop-opacity="0.92"/>
              <stop offset="52%" stop-color="${ac2}" stop-opacity="0.86"/>
              <stop offset="100%" stop-color="${ac3}" stop-opacity="0.90"/>
            </linearGradient>
          </defs>
          <!-- High-frequency geometric stripes + bold shapes behind glass so frosted blur & refraction pop! -->
          <g ${highDetail ? `filter="url(#lg-edge-${uid})"` : ''}>
            <circle cx="${f(w * 0.22)}" cy="${f(h * 0.28)}" r="${f(Math.min(w, h) * 0.26)}" fill="${ac1}" fill-opacity="0.88"/>
            <polygon points="${f(w * 0.56)},${f(h * 0.14)} ${f(w * 0.96)},${f(h * 0.44)} ${f(w * 0.62)},${f(h * 0.68)}" fill="${ac2}" fill-opacity="0.84"/>
            <circle cx="${f(w * 0.78)}" cy="${f(h * 0.78)}" r="${f(Math.min(w, h) * 0.28)}" fill="${ac3}" fill-opacity="0.82"/>
            <path d="M 0 ${f(h * 0.52)} Q ${f(w * 0.35)} ${f(h * 0.34)} ${f(w * 0.68)} ${f(h * 0.58)} T ${w} ${f(h * 0.42)}" stroke="url(#lg-band-${uid})" stroke-width="28" stroke-linecap="round" fill="none" opacity="0.72"/>
          </g>
        </svg>
      `,
      overHtml: `
        <div style="position:absolute; inset:10px; border-radius:20px; pointer-events:none; z-index:48; border:1px solid rgba(255,255,255,0.55); background:linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 28%, rgba(255,255,255,0) 78%, rgba(255,255,255,0.14) 100%);"></div>
      `,
    };
  }

  // B4 Tech 1: Riso True AM Halftone Threshold Plate + Misregistered 2nd Plate (NO muddy headline blur!)
  if (skinId === 'riso-print') {
    const inkA = palette?.accent1 || '#E64668';
    const inkB = palette?.accent2 || '#1E64C8';
    const plateHtml = highDetail
      ? `
        <div class="cl-riso-plate-a-${uid}" aria-hidden="true">
          <div class="cl-riso-tone"></div>
        </div>
        <div class="cl-riso-plate-b-${uid}" aria-hidden="true">
          <div class="cl-riso-tone"></div>
        </div>
      `
      : `
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:48; opacity:${f(0.14 + k * 0.1)}; mix-blend-mode:multiply;">
          <defs>
            <pattern id="riso-ht-${uid}" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.25" fill="${inkA}" fill-opacity="0.55"/>
              <circle cx="4.5" cy="2" r="0.95" fill="${inkB}" fill-opacity="0.4"/>
            </pattern>
          </defs>
          <rect width="${w}" height="${h}" fill="url(#riso-ht-${uid})"/>
        </svg>
      `;

    return {
      extraCss: highDetail
        ? `
          .cl-riso-plate-a-${uid}, .cl-riso-plate-b-${uid} {
            position:absolute; inset:0; pointer-events:none; z-index:48;
            background:#FFFFFF; filter:contrast(22); mix-blend-mode:multiply;
            opacity:${f(0.14 + k * 0.10)};
          }
          .cl-riso-plate-a-${uid} > .cl-riso-tone, .cl-riso-plate-b-${uid} > .cl-riso-tone {
            position:absolute; inset:0; filter:blur(1.6px) grayscale(1);
            background: radial-gradient(circle at 78% 24%, #666 0%, #D8D8D8 52%, #FFF 88%);
          }
          .cl-riso-plate-a-${uid}::after, .cl-riso-plate-b-${uid}::after {
            content:""; position:absolute; inset:0;
            background: radial-gradient(circle, #000 0, #fff 68%) 0 0 / 6px 6px;
            mix-blend-mode:screen;
          }
          .cl-riso-plate-a-${uid}::before {
            content:""; position:absolute; inset:0; z-index:2;
            background:${inkA}; mix-blend-mode:lighten;
          }
          .cl-riso-plate-b-${uid} {
            transform: translate(1.5px, -1px) rotate(0.3deg);
            opacity:${f(0.10 + k * 0.08)};
          }
          .cl-riso-plate-b-${uid}::before {
            content:""; position:absolute; inset:0; z-index:2;
            background:${inkB}; mix-blend-mode:lighten;
          }
        `
        : '',
      underHtml: '',
      overHtml: `
        ${plateHtml}
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:49; opacity:${f(0.14 + k * 0.09)}; mix-blend-mode:multiply;">
          <filter id="riso-gr-${uid}">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
            <feColorMatrix type="saturate" values="0"/>
          </filter>
          <rect width="100%" height="100%" filter="url(#riso-gr-${uid})"/>
          <g stroke="${palette?.ink || '#141414'}" stroke-width="1.2" opacity="0.58">
            <circle cx="16" cy="16" r="4.5" fill="none"/><line x1="10" y1="16" x2="22" y2="16"/><line x1="16" y1="10" x2="16" y2="22"/>
            <circle cx="${w - 16}" cy="${h - 16}" r="4.5" fill="none"/><line x1="${w - 22}" y1="${h - 16}" x2="${w - 10}" y2="${h - 16}"/><line x1="${w - 16}" y1="${h - 22}" x2="${w - 16}" y2="${h - 10}"/>
          </g>
        </svg>
      `,
    };
  }

  // B4 Tech 3: Rough Sketch with delicate tactile paper grain & crisp wobble only on cards (never blurs text!)
  if (skinId === 'rough-sketch') {
    const frameD = doublePressureRect(10, 10, w - 20, h - 20, 2.2, { seed: seed + 19 });
    return {
      extraCss: '',
      underHtml: '',
      overHtml: `
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:48;">
          <defs>
            <filter id="sketch-paper-${uid}">
              <feTurbulence type="fractalNoise" baseFrequency="0.68" numOctaves="3" stitchTiles="stitch"/>
              <feColorMatrix type="saturate" values="0"/>
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#sketch-paper-${uid})" opacity="${f(0.08 + k * 0.06)}" style="mix-blend-mode:multiply;"/>
          <path d="${frameD}" fill="${palette?.ink || '#141414'}" fill-opacity="${f(0.18 + k * 0.14)}"/>
        </svg>
      `,
    };
  }

  if (skinId === 'crt-glitch') {
    const shift = f(1.2 + k * 1.6);
    const slices = [];
    for (let i = 0; i < 3; i++) {
      const sy = f(h * (0.14 + rng() * 0.72));
      const sh = f(2 + rng() * 4);
      const col = i % 2 === 0 ? '#00F5FF' : '#FF2E93';
      slices.push(`<rect x="0" y="${sy}" width="${w}" height="${sh}" fill="${col}" opacity="${f(0.09 + rng() * 0.10)}"/>`);
    }
    return {
      extraCss: `
        .cl-root-${uid} .cl-big-num {
          text-shadow: ${shift}px 0 0 rgba(255,40,120,0.62), -${shift}px 0 0 rgba(0,238,255,0.62);
        }
      `,
      underHtml: '',
      overHtml: `
        <div style="position:absolute; inset:0; pointer-events:none; z-index:48; background:repeating-linear-gradient(0deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(0,0,0,${f(0.09 + k * 0.07)}) 2px, rgba(0,0,0,${f(0.09 + k * 0.07)}) 4px);"></div>
        <div style="position:absolute; inset:0; pointer-events:none; z-index:49; box-shadow:inset 0 0 ${f(44 + k * 32)}px rgba(0,0,0,0.28);"></div>
        <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:50; mix-blend-mode:screen;">
          ${slices.join('')}
        </svg>
      `,
    };
  }

  // Sunlit Blinds (Fixed Braun-Rams critique: masks OUT the central headline zone so text contrast never collapses!)
  if (skinId === 'sunlit-blinds') {
    return {
      extraCss: '',
      underHtml: '',
      overHtml: `
        <div style="position:absolute; inset:-12%; pointer-events:none; z-index:48; transform:rotate(-24deg);
          background:repeating-linear-gradient(180deg,
            rgba(255,244,210,${f(0.14 * k)}) 0px,
            rgba(255,244,210,${f(0.14 * k)}) 26px,
            rgba(28,22,16,${f(0.11 + k * 0.08)}) 26px,
            rgba(28,22,16,${f(0.11 + k * 0.08)}) 54px);
          filter:blur(3.5px); mix-blend-mode:multiply;
          -webkit-mask-image:radial-gradient(ellipse 52% 38% at 44% 46%, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.18) 58%, rgba(0,0,0,1) 100%);
          mask-image:radial-gradient(ellipse 52% 38% at 44% 46%, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.18) 58%, rgba(0,0,0,1) 100%);"></div>
        <div style="position:absolute; inset:0; pointer-events:none; z-index:49;
          background:radial-gradient(ellipse at 18% 12%, rgba(255,236,178,${f(0.22 * k)}) 0%, rgba(255,236,178,0) 58%);
          mix-blend-mode:screen;"></div>
      `,
    };
  }

  if (skinId === 'clay-soft') {
    const tint = shiftOklch(palette?.bg || '#F4F4F0', -0.14, 0.02, 0);
    return {
      extraCss: `
        .cl-root-${uid} .cl-card, .cl-root-${uid} .cl-surface {
          border-radius: 26px !important;
          border-width: 2px !important;
          box-shadow:
            10px 14px 24px ${hexWithAlpha(tint, 0.42)},
            inset -5px -6px 12px ${hexWithAlpha(tint, 0.34)},
            inset 5px 6px 12px rgba(255,255,255,0.78) !important;
        }
        .cl-root-${uid} .cl-pill {
          border-radius: 999px !important;
          box-shadow:
            4px 6px 12px ${hexWithAlpha(tint, 0.35)},
            inset -2px -3px 6px ${hexWithAlpha(tint, 0.25)},
            inset 2px 3px 6px rgba(255,255,255,0.82) !important;
        }
      `,
      underHtml: '',
      overHtml: '',
    };
  }

  // aqua-watercolor
  const ac1 = palette?.accent1 || '#7DD3FC';
  const ac2 = palette?.accent2 || '#86EFAC';
  return {
    extraCss: `
      .cl-root-${uid} .cl-card, .cl-root-${uid} .cl-surface {
        box-shadow:
          inset 0 2px 1px rgba(255,255,255,0.82),
          0 12px 26px ${hexWithAlpha(ac1, 0.22)} !important;
      }
    `,
    underHtml: `
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2; opacity:${f(0.28 + k * 0.18)};">
        <defs>
          <radialGradient id="aq-w1-${uid}" cx="20%" cy="18%" r="56%">
            <stop offset="0%" stop-color="${ac1}" stop-opacity="0.50"/>
            <stop offset="100%" stop-color="${ac1}" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="aq-w2-${uid}" cx="82%" cy="84%" r="54%">
            <stop offset="0%" stop-color="${ac2}" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="${ac2}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="${f(w * 0.22)}" cy="${f(h * 0.20)}" rx="${f(w * 0.55)}" ry="${f(h * 0.36)}" fill="url(#aq-w1-${uid})"/>
        <ellipse cx="${f(w * 0.80)}" cy="${f(h * 0.82)}" rx="${f(w * 0.52)}" ry="${f(h * 0.38)}" fill="url(#aq-w2-${uid})"/>
      </svg>
    `,
    overHtml: `
      <svg viewBox="0 0 ${w} ${h}" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:48;">
        <defs>
          <linearGradient id="aq-gloss-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${f(0.26 * k)}"/>
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="M 0 0 L ${w} 0 L ${w} ${f(h * 0.22)} Q ${f(w * 0.5)} ${f(h * 0.31)} 0 ${f(h * 0.19)} Z" fill="url(#aq-gloss-${uid})"/>
      </svg>
    `,
  };
}
