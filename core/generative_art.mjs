/**
 * ChooseLove Pure-Math Generative Art Engine (core/generative_art.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - 55 deterministic Seed-parameterized SVG generative art layers
 *    (Basic Geometry, Modern Visual/Particles, Nature/Eastern Craft/Math Physics)
 *  - Open plugin registration API (registerArtPlugin) for plugins/*.mjs
 *  - 100% mathematically generated inline SVG — zero external assets, zero copyright risk.
 */

import { createMulberry32, hexWithAlpha } from './color_engine.mjs';
import { roughLinePath } from './rough_riso.mjs';

const f = (n) => (Number.isFinite(n) ? Number(n.toFixed(2)) : 0);

const ART_LAYERS = new Map();
let _artLayerListCache = null;

/**
 * Registers a built-in or third-party plugin art layer into the gene pool.
 * @param {{ id:string, name:string, group:string, traits?:object, render:(ctx)=>string }} def
 */
export function registerArtPlugin(def) {
  if (!def || !def.id || typeof def.render !== 'function') {
    throw new Error('Invalid art layer definition: requires id and render(ctx)');
  }
  ART_LAYERS.set(def.id, {
    id: def.id,
    name: def.name || def.id,
    group: def.group || 'plugin',
    isPlugin: Boolean(def.isPlugin),
    traits: def.traits || {},
    render: def.render,
  });
  _artLayerListCache = null;
}

export function listArtLayers() {
  if (!_artLayerListCache) _artLayerListCache = [...ART_LAYERS.values()];
  return _artLayerListCache;
}

export function getArtLayer(id) {
  return ART_LAYERS.get(id) || ART_LAYERS.get('clean-none');
}

export function renderArtLayerSvg(layerId, opts = {}) {
  const layer = getArtLayer(layerId);
  const w = opts.w || 540;
  const h = opts.h || 720;
  const seed = opts.seed ?? 42;
  const uid = opts.uid || 'art';
  const palette = opts.palette || {
    bg: '#F4F4F0',
    ink: '#141414',
    accent1: '#FFC900',
    accent2: '#FF90E8',
    accent3: '#B1FF6B',
    isDark: false,
  };

  // B4 Focal Art Integration via `placement` gene:
  //   window : clip art inside giant glyph (G7)
  //   golden : 0.382 golden-section focal region at opacity 0.92
  //   band   : crisp horizontal color band below headline at opacity 0.88
  //   field  : subtle full-canvas wallpaper strictly capped <= 0.25 (protects text contrast!)
  //   auto   : full opacity behind liquid-glass, window for G7, subtle field for cardless layouts
  let placement = opts.placement || 'auto';
  if (placement === 'auto') {
    if (opts.skinId === 'liquid-glass') placement = 'full-glass';
    else if (opts.grammar === 'G7') placement = 'window';
    else if (opts.grammar === 'G4' || opts.grammar === 'G5') placement = 'field';
    else placement = 'field';
  }

  let effectiveOpacity = Math.max(0.08, Math.min(1, opts.opacity ?? 0.65));
  if (placement === 'field') effectiveOpacity = Math.min(0.25, effectiveOpacity);
  else if (placement === 'golden') effectiveOpacity = Math.max(0.88, effectiveOpacity);
  else if (placement === 'band') effectiveOpacity = Math.max(0.85, effectiveOpacity);
  else if (placement === 'window') effectiveOpacity = 0.96;
  else if (placement === 'full-glass') effectiveOpacity = 1.0;

  const rng = createMulberry32(seed);
  if (layer.id === 'clean-none') return '';
  const inner = layer.render({ w, h, seed, uid, palette, opacity: effectiveOpacity, rng });
  if (!inner) return '';

  // Apply geometric / glyph clipPath for focal placements
  if (placement === 'golden') {
    const gx = f(w * 0.56);
    const gy = f(h * 0.54);
    const gw = f(w * 0.40);
    const gh = f(h * 0.382);
    return `<svg class="cl-art-layer" data-art="${layer.id}" data-placement="golden" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <defs><clipPath id="cl-gold-${uid}"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="18"/></clipPath></defs>
      <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="18" fill="${palette.accent1}" fill-opacity="0.14"/>
      <g clip-path="url(#cl-gold-${uid})">${inner}</g>
    </svg>`;
  }

  if (placement === 'band') {
    const by = f(h * 0.56);
    const bh = f(h * 0.24);
    return `<svg class="cl-art-layer" data-art="${layer.id}" data-placement="band" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <defs><clipPath id="cl-band-${uid}"><rect x="0" y="${by}" width="${w}" height="${bh}"/></clipPath></defs>
      <rect x="0" y="${by}" width="${w}" height="${bh}" fill="${palette.accent1}" fill-opacity="0.12"/>
      <g clip-path="url(#cl-band-${uid})">${inner}</g>
    </svg>`;
  }

  if (placement === 'window') {
    const glyph = String(opts.bigNum || '46%').slice(0, 5).replace(/[<>&"]/g, '');
    const fz = Math.round(Math.min(w * 0.58, h * 0.44));
    return `<svg class="cl-art-layer" data-art="${layer.id}" data-placement="window" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">
      <defs><clipPath id="cl-win-${uid}">
        <text x="${f(w * 0.52)}" y="${f(h * 0.72)}" text-anchor="middle" font-size="${fz}" font-weight="900" font-family='"Geist Mono", "Source Han Sans CN", sans-serif' letter-spacing="-10">${glyph}</text>
      </clipPath></defs>
      <g clip-path="url(#cl-win-${uid})">
        <rect width="${w}" height="${h}" fill="${palette.accent1}" fill-opacity="0.28"/>
        ${inner}
      </g>
    </svg>`;
  }

  return `<svg class="cl-art-layer" data-art="${layer.id}" data-placement="${placement}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1;">${inner}</svg>`;
}

/* =========================================================================
 * Helpers for pure-math SVG synthesis
 * ========================================================================= */
function reg(id, name, group, traits, render) {
  registerArtPlugin({ id, name, group, traits, render });
}

// =========================================================================
// GROUP 1: BASIC & GEOMETRY (16 layers)
// =========================================================================
reg('clean-none', '纯净留白', 'basic', { minimalism: 1.0, geometric: 0.0, organic: 0.0 }, () => '');

reg('paper-grain', '纸纹噪点肌理', 'basic', { minimalism: 0.7, tactile: 0.85, retro: 0.35 }, ({ w, h, uid, opacity }) => `
  <filter id="pg-${uid}"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  <rect width="${w}" height="${h}" filter="url(#pg-${uid})" opacity="${f(0.18 * opacity)}" style="mix-blend-mode:multiply;"/>
`);

reg('pixel-grid', '像素等距网格', 'basic', { tech: 0.55, geometric: 0.8, symmetry: 0.8 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="pxg-${uid}" width="30" height="30" patternUnits="userSpaceOnUse">
    <path d="M 30 0 L 0 0 0 30" stroke="${palette.ink}" stroke-width="1.2" stroke-opacity="${f(0.14 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#pxg-${uid})"/>
`);

reg('pop-halftone', '波普漫画网点', 'basic', { retro: 0.65, drama: 0.65, geometric: 0.55 }, ({ w, h, palette, opacity }) => {
  const dots = [];
  const step = 22;
  for (let y = 10; y < h; y += step) {
    for (let x = 10; x < w; x += step) {
      const dist = Math.hypot((x - w * 0.82) / w, (y - h * 0.18) / h);
      const r = Math.max(0.9, (1 - Math.min(1, dist * 1.15)) * 5.8);
      dots.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${palette.accent2}" fill-opacity="${f(0.28 * opacity)}"/>`);
    }
  }
  return dots.join('');
});

reg('topo-contours', '等高线地形图', 'basic', { organic: 0.7, geometric: 0.2, minimalism: 0.25 }, ({ w, h, palette, opacity, rng }) => {
  const cx1 = w * (0.2 + rng() * 0.3);
  const cy1 = h * (0.2 + rng() * 0.3);
  const cx2 = w * (0.65 + rng() * 0.25);
  const cy2 = h * (0.65 + rng() * 0.25);
  const paths = [];
  for (let i = 1; i <= 11; i++) {
    const r = i * 28;
    let d1 = '';
    let d2 = '';
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const wob1 = 1 + 0.16 * Math.sin(a * 3 + i * 0.5) + 0.08 * Math.cos(a * 5 - i * 0.3);
      const wob2 = 1 + 0.18 * Math.cos(a * 2 - i * 0.4) + 0.09 * Math.sin(a * 4 + i * 0.6);
      const p1x = cx1 + r * wob1 * Math.cos(a);
      const p1y = cy1 + r * 0.78 * wob1 * Math.sin(a);
      const p2x = cx2 + r * 0.85 * wob2 * Math.cos(a);
      const p2y = cy2 + r * 0.7 * wob2 * Math.sin(a);
      d1 += (s === 0 ? 'M ' : ' L ') + `${f(p1x)} ${f(p1y)}`;
      d2 += (s === 0 ? 'M ' : ' L ') + `${f(p2x)} ${f(p2y)}`;
    }
    paths.push(`<path d="${d1} Z" stroke="${palette.ink}" stroke-width="1.2" stroke-opacity="${f(0.16 * opacity)}"/>`);
    paths.push(`<path d="${d2} Z" stroke="${palette.accent1}" stroke-width="1.3" stroke-opacity="${f(0.24 * opacity)}"/>`);
  }
  return paths.join('');
});

reg('speed-rays', '漫画向心速度线', 'basic', { drama: 0.95, geometric: 0.65, minimalism: -0.4 }, ({ w, h, palette, opacity, rng }) => {
  const cx = w * 0.5;
  const cy = h * 0.46;
  const maxR = Math.hypot(w, h) * 0.82;
  const minR = Math.min(w, h) * 0.36;
  const rays = [];
  const count = 48;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.03;
    const da = 0.012 + rng() * 0.022;
    const r0 = minR * (0.85 + rng() * 0.32);
    const x1 = cx + r0 * Math.cos(a);
    const y1 = cy + r0 * Math.sin(a);
    const x2 = cx + maxR * Math.cos(a - da);
    const y2 = cy + maxR * Math.sin(a - da);
    const x3 = cx + maxR * Math.cos(a + da);
    const y3 = cy + maxR * Math.sin(a + da);
    rays.push(`<polygon points="${f(x1)},${f(y1)} ${f(x2)},${f(y2)} ${f(x3)},${f(y3)}" fill="${palette.ink}" fill-opacity="${f(0.08 * opacity)}"/>`);
  }
  return rays.join('');
});

reg('bauhaus-shapes', '包豪斯几何色块', 'basic', { geometric: 0.95, symmetry: 0.35, retro: 0.45 }, ({ w, h, palette, opacity, rng }) => {
  const els = [];
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  for (let i = 0; i < 7; i++) {
    const col = cols[i % 3];
    const op = f((0.18 + rng() * 0.16) * opacity);
    const x = rng() * w;
    const y = rng() * h;
    const sz = 48 + rng() * Math.min(w, h) * 0.25;
    if (i % 3 === 0) els.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz * 0.5)}" fill="${col}" fill-opacity="${op}"/>`);
    else if (i % 3 === 1) els.push(`<rect x="${f(x - sz * 0.5)}" y="${f(y - sz * 0.5)}" width="${f(sz)}" height="${f(sz)}" fill="${col}" fill-opacity="${op}" transform="rotate(${Math.floor(rng() * 4) * 45} ${f(x)} ${f(y)})"/>`);
    else els.push(`<path d="M ${f(x)} ${f(y - sz * 0.5)} A ${f(sz * 0.5)} ${f(sz * 0.5)} 0 0 1 ${f(x)} ${f(y + sz * 0.5)} Z" fill="${col}" fill-opacity="${op}"/>`);
  }
  return els.join('');
});

reg('origami-facets', '折纸切面几何', 'basic', { geometric: 0.9, tactile: 0.45 }, ({ w, h, palette, opacity, rng }) => {
  const cols = [palette.accent1, palette.accent2, palette.accent3, palette.ink];
  const tris = [];
  const gx = 4;
  const gy = 5;
  const pts = [];
  for (let j = 0; j <= gy; j++) {
    const row = [];
    for (let i = 0; i <= gx; i++) {
      const px = (i / gx) * w + (i > 0 && i < gx ? (rng() - 0.5) * (w / gx) * 0.5 : 0);
      const py = (j / gy) * h + (j > 0 && j < gy ? (rng() - 0.5) * (h / gy) * 0.5 : 0);
      row.push([px, py]);
    }
    pts.push(row);
  }
  for (let j = 0; j < gy; j++) {
    for (let i = 0; i < gx; i++) {
      const a = pts[j][i], b = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
      const c1 = cols[(i + j) % cols.length];
      const c2 = cols[(i + j + 2) % cols.length];
      tris.push(`<polygon points="${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])} ${f(c[0])},${f(c[1])}" fill="${c1}" fill-opacity="${f(0.11 * opacity)}" stroke="${palette.ink}" stroke-opacity="${f(0.08 * opacity)}"/>`);
      tris.push(`<polygon points="${f(a[0])},${f(a[1])} ${f(c[0])},${f(c[1])} ${f(d[0])},${f(d[1])}" fill="${c2}" fill-opacity="${f(0.08 * opacity)}" stroke="${palette.ink}" stroke-opacity="${f(0.08 * opacity)}"/>`);
    }
  }
  return tris.join('');
});

reg('sine-waves', '正弦律动波纹', 'basic', { organic: 0.45, geometric: 0.5, minimalism: 0.4 }, ({ w, h, palette, opacity, rng }) => {
  const waves = [];
  const freq = 0.012 + rng() * 0.01;
  const phase = rng() * Math.PI * 2;
  for (let i = 0; i < 12; i++) {
    const baseY = h * (0.12 + (i / 11) * 0.78);
    let d = '';
    for (let x = 0; x <= w; x += 14) {
      const y = baseY + Math.sin(x * freq + phase + i * 0.45) * (16 + i * 2.2);
      d += (x === 0 ? 'M ' : ' L ') + `${f(x)} ${f(y)}`;
    }
    const col = i % 3 === 0 ? palette.accent1 : i % 3 === 1 ? palette.accent2 : palette.ink;
    waves.push(`<path d="${d}" stroke="${col}" stroke-width="1.6" stroke-opacity="${f(0.24 * opacity)}"/>`);
  }
  return waves.join('');
});

reg('orbital-rings', '天体轨道同心环', 'basic', { symmetry: 0.85, tech: 0.45, geometric: 0.85 }, ({ w, h, palette, opacity, rng }) => {
  const cx = w * (0.5 + (rng() - 0.5) * 0.24);
  const cy = h * (0.5 + (rng() - 0.5) * 0.24);
  const out = [];
  for (let i = 1; i <= 8; i++) {
    const r = i * Math.min(w, h) * 0.09;
    const dash = i % 2 === 0 ? '6 6' : 'none';
    out.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" stroke="${palette.ink}" stroke-width="1.2" stroke-dasharray="${dash}" stroke-opacity="${f(0.18 * opacity)}"/>`);
    const ang = rng() * Math.PI * 2;
    out.push(`<circle cx="${f(cx + r * Math.cos(ang))}" cy="${f(cy + r * Math.sin(ang))}" r="${f(3 + (i % 3) * 1.6)}" fill="${i % 2 ? palette.accent1 : palette.accent2}" fill-opacity="${f(0.55 * opacity)}"/>`);
  }
  return out.join('');
});

reg('swiss-crosshair', '瑞士十字准星网格', 'basic', { minimalism: 0.65, symmetry: 0.9, geometric: 0.85 }, ({ w, h, palette, opacity }) => {
  const marks = [];
  const stepX = w / 6;
  const stepY = h / 8;
  for (let y = stepY; y < h - 8; y += stepY) {
    for (let x = stepX; x < w - 8; x += stepX) {
      marks.push(`<path d="M ${f(x - 6)} ${f(y)} H ${f(x + 6)} M ${f(x)} ${f(y - 6)} V ${f(y + 6)}" stroke="${palette.ink}" stroke-width="1.3" stroke-opacity="${f(0.24 * opacity)}"/>`);
    }
  }
  return marks.join('');
});

reg('hazard-stripes', '工业斜纹警戒带', 'basic', { drama: 0.85, tech: 0.4, geometric: 0.8 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="hz-${uid}" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
    <rect width="14" height="28" fill="${palette.accent1}" fill-opacity="${f(0.24 * opacity)}"/>
  </pattern></defs>
  <rect x="0" y="0" width="${w}" height="24" fill="url(#hz-${uid})"/>
  <rect x="0" y="${h - 24}" width="${w}" height="24" fill="url(#hz-${uid})"/>
`);

reg('moire-lines', '摩尔光学干涉纹', 'basic', { geometric: 0.95, tech: 0.55, drama: 0.45 }, ({ w, h, palette, opacity, rng }) => {
  const out = [];
  const cx1 = w * 0.35, cy1 = h * 0.42;
  const cx2 = w * (0.58 + rng() * 0.14), cy2 = h * (0.52 + rng() * 0.12);
  for (let i = 1; i <= 20; i++) {
    const r = i * 24;
    out.push(`<circle cx="${f(cx1)}" cy="${f(cy1)}" r="${r}" stroke="${palette.ink}" stroke-width="1" stroke-opacity="${f(0.14 * opacity)}"/>`);
    out.push(`<circle cx="${f(cx2)}" cy="${f(cy2)}" r="${r}" stroke="${palette.accent1}" stroke-width="1" stroke-opacity="${f(0.18 * opacity)}"/>`);
  }
  return out.join('');
});

reg('mondrian-subdivide', '蒙德里安黄金分割', 'basic', { geometric: 0.95, symmetry: 0.55, retro: 0.5 }, ({ w, h, palette, opacity, rng }) => {
  const rects = [{ x: 0, y: 0, w, h }];
  for (let k = 0; k < 6; k++) {
    const idx = Math.floor(rng() * rects.length);
    const r = rects.splice(idx, 1)[0];
    if (r.w > r.h) {
      const split = r.w * (0.32 + rng() * 0.36);
      rects.push({ x: r.x, y: r.y, w: split, h: r.h }, { x: r.x + split, y: r.y, w: r.w - split, h: r.h });
    } else {
      const split = r.h * (0.32 + rng() * 0.36);
      rects.push({ x: r.x, y: r.y, w: r.w, h: split }, { x: r.x, y: r.y + split, w: r.w, h: r.h - split });
    }
  }
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  return rects.map((r, i) => {
    const fill = i < 3 ? cols[i] : 'none';
    const fo = i < 3 ? f(0.16 * opacity) : 0;
    return `<rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" fill="${fill}" fill-opacity="${fo}" stroke="${palette.ink}" stroke-width="2" stroke-opacity="${f(0.16 * opacity)}"/>`;
  }).join('');
});

reg('truchet-tiles', '特鲁谢弧线瓷砖', 'basic', { geometric: 0.9, organic: 0.25 }, ({ w, h, palette, opacity, rng }) => {
  const s = 48;
  const out = [];
  for (let y = 0; y < h; y += s) {
    for (let x = 0; x < w; x += s) {
      const flip = rng() > 0.5;
      const d = flip
        ? `M ${x} ${y + s / 2} A ${s / 2} ${s / 2} 0 0 1 ${x + s / 2} ${y} M ${x + s / 2} ${y + s} A ${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s / 2}`
        : `M ${x + s / 2} ${y} A ${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s / 2} M ${x} ${y + s / 2} A ${s / 2} ${s / 2} 0 0 1 ${x + s / 2} ${y + s}`;
      out.push(`<path d="${d}" stroke="${palette.ink}" stroke-width="2" stroke-opacity="${f(0.14 * opacity)}"/>`);
    }
  }
  return out.join('');
});

reg('sound-bars', '声波频谱柱状', 'basic', { tech: 0.65, drama: 0.45, geometric: 0.7 }, ({ w, h, palette, opacity, rng }) => {
  const bars = 36;
  const bw = w / bars;
  const out = [];
  for (let i = 0; i < bars; i++) {
    const bh = 24 + Math.abs(Math.sin(i * 0.42 + rng() * 0.8)) * (h * 0.24);
    out.push(`<rect x="${f(i * bw + 3)}" y="${f(h - bh)}" width="${f(bw - 6)}" height="${f(bh)}" rx="3" fill="${i % 2 ? palette.accent1 : palette.accent2}" fill-opacity="${f(0.22 * opacity)}"/>`);
  }
  return out.join('');
});

// =========================================================================
// GROUP 2: MODERN VISUAL & PARTICLES (20 layers)
// =========================================================================
reg('perspective-grid', '复古透视地平网格', 'modern', { tech: 0.85, retro: 0.75, drama: 0.65 }, ({ w, h, palette, opacity }) => {
  const hy = h * 0.56;
  const lines = [];
  for (let i = 0; i <= 10; i++) {
    const t = Math.pow(i / 10, 1.85);
    const y = hy + t * (h - hy);
    lines.push(`<line x1="0" y1="${f(y)}" x2="${w}" y2="${f(y)}" stroke="${palette.accent1}" stroke-width="1.3" stroke-opacity="${f(0.32 * opacity)}"/>`);
  }
  for (let i = -8; i <= 8; i++) {
    const bx = w * 0.5 + i * (w * 0.14);
    lines.push(`<line x1="${f(w * 0.5 + i * 18)}" y1="${f(hy)}" x2="${f(bx)}" y2="${h}" stroke="${palette.accent2}" stroke-width="1.2" stroke-opacity="${f(0.28 * opacity)}"/>`);
  }
  return lines.join('');
});

reg('meteor-streaks', 'Magic UI 流星划痕', 'modern', { tech: 0.75, drama: 0.7 }, ({ w, h, uid, palette, opacity, rng }) => {
  const defs = `<defs><linearGradient id="met-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${palette.accent1}" stop-opacity="0"/><stop offset="100%" stop-color="${palette.accent1}" stop-opacity="0.85"/></linearGradient></defs>`;
  const streaks = [];
  for (let i = 0; i < 14; i++) {
    const x1 = rng() * w;
    const y1 = rng() * h * 0.8;
    const len = 60 + rng() * 110;
    streaks.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x1 + len)}" y2="${f(y1 + len * 0.72)}" stroke="url(#met-${uid})" stroke-width="${f(1.5 + rng() * 1.8)}" stroke-linecap="round" opacity="${f(0.65 * opacity)}"/>`);
    streaks.push(`<circle cx="${f(x1 + len)}" cy="${f(y1 + len * 0.72)}" r="2.6" fill="${palette.accent2}" opacity="${f(0.8 * opacity)}"/>`);
  }
  return defs + streaks.join('');
});

reg('border-beam', '流光霓虹边框光束', 'modern', { tech: 0.8, minimalism: 0.35, drama: 0.5 }, ({ w, h, uid, palette, opacity }) => `
  <defs><linearGradient id="bb-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${palette.accent1}" stop-opacity="0.9"/>
    <stop offset="50%" stop-color="${palette.accent2}" stop-opacity="0.25"/>
    <stop offset="100%" stop-color="${palette.accent3}" stop-opacity="0.9"/>
  </linearGradient></defs>
  <rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="18" stroke="url(#bb-${uid})" stroke-width="3.2" opacity="${f(0.75 * opacity)}"/>
`);

reg('vanta-net', 'Vanta 拓扑星空连线', 'modern', { tech: 0.9, geometric: 0.65 }, ({ w, h, palette, opacity, rng }) => {
  const pts = [];
  for (let i = 0; i < 28; i++) pts.push([rng() * w, rng() * h]);
  const out = [];
  const maxD = Math.min(w, h) * 0.3;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (d < maxD) {
        out.push(`<line x1="${f(pts[i][0])}" y1="${f(pts[i][1])}" x2="${f(pts[j][0])}" y2="${f(pts[j][1])}" stroke="${palette.accent1}" stroke-width="1.1" stroke-opacity="${f((1 - d / maxD) * 0.42 * opacity)}"/>`);
      }
    }
    out.push(`<circle cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="2.8" fill="${palette.accent2}" fill-opacity="${f(0.55 * opacity)}"/>`);
  }
  return out.join('');
});

reg('confetti-burst', '派对几何纸屑', 'modern', { drama: 0.7, saturation: 0.55 }, ({ w, h, palette, opacity, rng }) => {
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  const out = [];
  for (let i = 0; i < 34; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const c = cols[i % 3];
    const rot = Math.floor(rng() * 180);
    if (i % 3 === 0) out.push(`<rect x="${f(x)}" y="${f(y)}" width="12" height="6" rx="1.5" fill="${c}" fill-opacity="${f(0.45 * opacity)}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`);
    else if (i % 3 === 1) out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="4.5" fill="${c}" fill-opacity="${f(0.42 * opacity)}"/>`);
    else out.push(`<polygon points="${f(x)},${f(y - 6)} ${f(x + 6)},${f(y + 5)} ${f(x - 6)},${f(y + 5)}" fill="${c}" fill-opacity="${f(0.42 * opacity)}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`);
  }
  return out.join('');
});

reg('comic-sparkles', '漫画闪耀星芒', 'modern', { drama: 0.65, organic: 0.25 }, ({ w, h, palette, opacity, rng }) => {
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  const out = [];
  for (let i = 0; i < 16; i++) {
    const x = 26 + rng() * (w - 52);
    const y = 26 + rng() * (h - 52);
    const r = 7 + rng() * 14;
    out.push(`<path d="M ${f(x)} ${f(y - r)} Q ${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Q ${f(x)} ${f(y)} ${f(x)} ${f(y + r)} Q ${f(x)} ${f(y)} ${f(x - r)} ${f(y)} Q ${f(x)} ${f(y)} ${f(x)} ${f(y - r)} Z" fill="${cols[i % 3]}" stroke="${palette.ink}" stroke-width="1.4" opacity="${f(0.45 * opacity)}"/>`);
  }
  return out.join('');
});

reg('doodle-scribbles', '随性涂鸦草稿笔触', 'modern', { organic: 0.9, retro: 0.2 }, ({ w, h, palette, opacity, rng }) => {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const x = 30 + rng() * (w - 100);
    const y = 30 + rng() * (h - 100);
    const d = roughLinePath(x, y, x + 40 + rng() * 60, y + (rng() - 0.5) * 40, { rng, roughness: 1.8 });
    out.push(`<path d="${d}" stroke="${i % 2 ? palette.accent1 : palette.accent2}" stroke-width="2.4" stroke-linecap="round" stroke-opacity="${f(0.32 * opacity)}"/>`);
  }
  return out.join('');
});

reg('risograph-blocks', 'Riso 专色叠印几何', 'modern', { tactile: 0.75, retro: 0.65, geometric: 0.7 }, ({ w, h, palette, opacity, rng }) => {
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  const out = [];
  for (let i = 0; i < 6; i++) {
    const x = rng() * w * 0.7;
    const y = rng() * h * 0.7;
    const rw = 80 + rng() * 160;
    const rh = 60 + rng() * 140;
    out.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(rw)}" height="${f(rh)}" fill="${cols[i % 3]}" fill-opacity="${f(0.18 * opacity)}" style="mix-blend-mode:multiply;"/>`);
  }
  return out.join('');
});

reg('dot-matrix', '精工点阵打孔', 'modern', { minimalism: 0.55, tech: 0.55, symmetry: 0.85 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="dm-${uid}" width="18" height="18" patternUnits="userSpaceOnUse">
    <circle cx="9" cy="9" r="1.7" fill="${palette.ink}" fill-opacity="${f(0.20 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#dm-${uid})"/>
`);

reg('spotlight-cone', '剧场聚光灯光锥', 'modern', { drama: 0.8, minimalism: 0.3 }, ({ w, h, uid, palette, opacity }) => `
  <defs><radialGradient id="spot-${uid}" cx="50%" cy="18%" r="72%">
    <stop offset="0%" stop-color="${palette.accent1}" stop-opacity="${f(0.36 * opacity)}"/>
    <stop offset="100%" stop-color="${palette.accent1}" stop-opacity="0"/>
  </radialGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#spot-${uid})"/>
`);

reg('barcode-strip', '条形码标尺刻度', 'modern', { tech: 0.65, retro: 0.35, geometric: 0.85 }, ({ w, h, palette, opacity, rng }) => {
  const out = [];
  let x = 18;
  while (x < w - 18) {
    const bw = 2 + Math.floor(rng() * 5);
    out.push(`<rect x="${f(x)}" y="${h - 24}" width="${bw}" height="14" fill="${palette.ink}" fill-opacity="${f(0.22 * opacity)}"/>`);
    x += bw + 2 + Math.floor(rng() * 5);
  }
  return out.join('');
});

reg('corner-brackets', '取景器四角标线', 'modern', { tech: 0.75, minimalism: 0.6, symmetry: 0.9 }, ({ w, h, palette, opacity }) => {
  const m = 18, l = 28;
  const d = `M ${m} ${m + l} V ${m} H ${m + l} M ${w - m - l} ${m} H ${w - m} V ${m + l} M ${m} ${h - m - l} V ${h - m} H ${m + l} M ${w - m - l} ${h - m} H ${w - m} V ${h - m - l}`;
  return `<path d="${d}" stroke="${palette.ink}" stroke-width="2.4" stroke-opacity="${f(0.34 * opacity)}"/>`;
});

reg('trianglify-mesh', 'Trianglify 低多边形网格', 'modern', { geometric: 0.9, tech: 0.45 }, ({ w, h, palette, opacity, rng }) => {
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  const nx = 6, ny = 7;
  const pts = [];
  for (let j = 0; j <= ny; j++) {
    const row = [];
    for (let i = 0; i <= nx; i++) {
      row.push([
        (i / nx) * w + (i > 0 && i < nx ? (rng() - 0.5) * 42 : 0),
        (j / ny) * h + (j > 0 && j < ny ? (rng() - 0.5) * 42 : 0),
      ]);
    }
    pts.push(row);
  }
  const out = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = pts[j][i], b = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
      const t = (i / nx + j / ny) * 0.5;
      const col = cols[Math.floor(t * 2.99)];
      out.push(`<polygon points="${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])} ${f(c[0])},${f(c[1])}" fill="${col}" fill-opacity="${f((0.06 + t * 0.14) * opacity)}"/>`);
      out.push(`<polygon points="${f(a[0])},${f(a[1])} ${f(c[0])},${f(c[1])} ${f(d[0])},${f(d[1])}" fill="${col}" fill-opacity="${f((0.09 + (1 - t) * 0.1) * opacity)}"/>`);
    }
  }
  return out.join('');
});

reg('flow-field', '佩林流场丝线', 'modern', { organic: 0.85, drama: 0.35 }, ({ w, h, palette, opacity, rng }) => {
  const out = [];
  const freq = 0.004 + rng() * 0.004;
  for (let i = 0; i < 36; i++) {
    let x = rng() * w;
    let y = rng() * h;
    let d = `M ${f(x)} ${f(y)}`;
    for (let s = 0; s < 16; s++) {
      const ang = Math.sin(x * freq) * Math.PI + Math.cos(y * freq) * Math.PI;
      x += Math.cos(ang) * 14;
      y += Math.sin(ang) * 14;
      d += ` L ${f(x)} ${f(y)}`;
    }
    out.push(`<path d="${d}" stroke="${i % 2 ? palette.accent1 : palette.accent2}" stroke-width="1.5" stroke-opacity="${f(0.24 * opacity)}" stroke-linecap="round"/>`);
  }
  return out.join('');
});

reg('geo-hexagon', '蜂巢六边形矩阵', 'modern', { geometric: 0.9, tech: 0.5, symmetry: 0.8 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="hex-${uid}" width="42" height="36.4" patternUnits="userSpaceOnUse">
    <polygon points="10.5,0 31.5,0 42,18.2 31.5,36.4 10.5,36.4 0,18.2" stroke="${palette.ink}" stroke-width="1.1" stroke-opacity="${f(0.15 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#hex-${uid})"/>
`);

reg('geo-chevron', '几何人字形织纹', 'modern', { geometric: 0.85, retro: 0.4, symmetry: 0.85 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="chev-${uid}" width="40" height="24" patternUnits="userSpaceOnUse">
    <path d="M 0 18 L 20 6 L 40 18" stroke="${palette.accent1}" stroke-width="2.2" stroke-opacity="${f(0.20 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#chev-${uid})"/>
`);

reg('bayer-dither', '复古 Bayer 像素抖动', 'modern', { retro: 0.85, tech: 0.75, geometric: 0.8 }, ({ w, h, palette, opacity }) => {
  const bayer4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const cell = 10;
  const rects = [];
  for (let gy = 0; gy < Math.ceil(h / cell); gy++) {
    const grad = gy / (h / cell);
    if (grad < 0.45) continue;
    const thresh = ((grad - 0.45) / 0.55) * 16;
    for (let gx = 0; gx < Math.ceil(w / cell); gx++) {
      if (bayer4[gy % 4][gx % 4] < thresh) {
        rects.push(`<rect x="${gx * cell}" y="${gy * cell}" width="${cell - 1}" height="${cell - 1}" fill="${palette.accent1}" fill-opacity="${f(0.22 * opacity)}"/>`);
      }
    }
  }
  return rects.join('');
});

reg('organic-blobs', '液态有机柔边气泡', 'modern', { organic: 0.9, minimalism: 0.25 }, ({ w, h, palette, opacity, rng }) => {
  const cols = [palette.accent1, palette.accent2, palette.accent3];
  const out = [];
  for (let b = 0; b < 3; b++) {
    const cx = w * (0.2 + rng() * 0.6);
    const cy = h * (0.2 + rng() * 0.6);
    const r = Math.min(w, h) * (0.2 + rng() * 0.18);
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rr = r * (0.76 + rng() * 0.42);
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    let d = `M ${f((pts[7][0] + pts[0][0]) / 2)} ${f((pts[7][1] + pts[0][1]) / 2)}`;
    for (let i = 0; i < 8; i++) {
      const next = pts[(i + 1) % 8];
      d += ` Q ${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + next[0]) / 2)} ${f((pts[i][1] + next[1]) / 2)}`;
    }
    out.push(`<path d="${d} Z" fill="${cols[b]}" fill-opacity="${f(0.18 * opacity)}"/>`);
  }
  return out.join('');
});

reg('grainy-mesh', '弥散颗粒极光渐变', 'modern', { organic: 0.55, tactile: 0.6, drama: 0.45 }, ({ w, h, uid, palette, opacity }) => `
  <defs>
    <radialGradient id="gm1-${uid}" cx="15%" cy="15%" r="65%"><stop offset="0%" stop-color="${palette.accent1}" stop-opacity="${f(0.42 * opacity)}"/><stop offset="100%" stop-color="${palette.accent1}" stop-opacity="0"/></radialGradient>
    <radialGradient id="gm2-${uid}" cx="85%" cy="80%" r="65%"><stop offset="0%" stop-color="${palette.accent2}" stop-opacity="${f(0.40 * opacity)}"/><stop offset="100%" stop-color="${palette.accent2}" stop-opacity="0"/></radialGradient>
    <filter id="gmn-${uid}"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#gm1-${uid})"/>
  <rect width="${w}" height="${h}" fill="url(#gm2-${uid})"/>
  <rect width="${w}" height="${h}" filter="url(#gmn-${uid})" opacity="${f(0.12 * opacity)}" style="mix-blend-mode:overlay;"/>
`);

reg('dual-dither-wave', '双色像素抖动海浪', 'modern', { retro: 0.7, organic: 0.4, tech: 0.55 }, ({ w, h, palette, opacity }) => {
  const out = [];
  for (let y = h * 0.58; y < h; y += 12) {
    for (let x = 0; x < w; x += 12) {
      const wave = h * 0.68 + Math.sin(x * 0.018) * 32 + Math.cos(x * 0.009) * 18;
      if (y > wave) {
        const alt = ((Math.floor(x / 12) + Math.floor(y / 12)) % 2) === 0;
        out.push(`<rect x="${x}" y="${f(y)}" width="9" height="9" fill="${alt ? palette.accent1 : palette.accent2}" fill-opacity="${f(0.24 * opacity)}"/>`);
      }
    }
  }
  return out.join('');
});

// =========================================================================
// GROUP 3: NATURE, EASTERN CRAFT & MATHEMATICAL PHYSICS (19 layers)
// =========================================================================
reg('voronoi-glass', 'Voronoi 彩窗晶格', 'math', { geometric: 0.85, tactile: 0.55 }, ({ w, h, palette, opacity, rng }) => {
  const sites = [];
  for (let i = 0; i < 16; i++) sites.push([rng() * w, rng() * h]);
  const out = [];
  // Draw dual Delaunay-like nearest neighbor polygons / cell rays cleanly
  for (let i = 0; i < sites.length; i++) {
    const [x, y] = sites[i];
    const r = 34 + rng() * 54;
    const sides = 5 + (i % 3);
    const pts = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2 + rng() * 0.3;
      pts.push(`${f(x + r * Math.cos(a))},${f(y + r * Math.sin(a))}`);
    }
    const cols = [palette.accent1, palette.accent2, palette.accent3];
    out.push(`<polygon points="${pts.join(' ')}" fill="${cols[i % 3]}" fill-opacity="${f(0.11 * opacity)}" stroke="${palette.ink}" stroke-width="1.2" stroke-opacity="${f(0.18 * opacity)}"/>`);
  }
  return out.join('');
});

reg('lsystem-branch', 'L-System 分形植物枝桠', 'math', { organic: 0.95, eastern: 0.6 }, ({ w, h, palette, opacity, rng }) => {
  const segs = [];
  const grow = (x, y, len, ang, depth) => {
    if (depth <= 0 || len < 8) return;
    const nx = x + Math.cos(ang) * len;
    const ny = y + Math.sin(ang) * len;
    segs.push(`<line x1="${f(x)}" y1="${f(y)}" x2="${f(nx)}" y2="${f(ny)}" stroke="${palette.ink}" stroke-width="${f(depth * 0.7)}" stroke-opacity="${f(0.24 * opacity)}" stroke-linecap="round"/>`);
    const spread = 0.34 + rng() * 0.22;
    grow(nx, ny, len * 0.72, ang - spread, depth - 1);
    grow(nx, ny, len * 0.7, ang + spread * 0.9, depth - 1);
  };
  grow(w * 0.86, h, h * 0.16, -Math.PI * 0.62, 6);
  return segs.join('');
});

reg('braille-ascii', '盲文点阵密码矩阵', 'math', { tech: 0.85, minimalism: 0.4, geometric: 0.7 }, ({ w, h, palette, opacity, rng }) => {
  const out = [];
  for (let y = 20; y < h - 20; y += 26) {
    for (let x = 20; x < w - 20; x += 20) {
      const mask = Math.floor(rng() * 64);
      for (let bit = 0; bit < 6; bit++) {
        if ((mask >> bit) & 1) {
          const dx = (bit >= 3 ? 6 : 0);
          const dy = (bit % 3) * 6;
          out.push(`<circle cx="${x + dx}" cy="${y + dy}" r="1.5" fill="${palette.ink}" fill-opacity="${f(0.18 * opacity)}"/>`);
        }
      }
    }
  }
  return out.join('');
});

reg('lissajous-scope', '示波器利萨如谐波曲线', 'math', { tech: 0.8, symmetry: 0.85, geometric: 0.75 }, ({ w, h, palette, opacity, rng }) => {
  const cx = w * 0.5, cy = h * 0.5;
  const rx = w * 0.38, ry = h * 0.34;
  const a = 3 + Math.floor(rng() * 4);
  const b = 2 + Math.floor(rng() * 5);
  const delta = Math.PI * (0.25 + rng() * 0.5);
  let d = '';
  for (let i = 0; i <= 220; i++) {
    const t = (i / 220) * Math.PI * 2;
    const x = cx + rx * Math.sin(a * t + delta);
    const y = cy + ry * Math.sin(b * t);
    d += (i === 0 ? 'M ' : ' L ') + `${f(x)} ${f(y)}`;
  }
  return `<path d="${d}" stroke="${palette.accent1}" stroke-width="1.8" stroke-opacity="${f(0.36 * opacity)}"/>`;
});

reg('crosshatch-etch', '铜版画手工排线', 'math', { retro: 0.8, tactile: 0.75, organic: 0.55 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="xh-${uid}" width="16" height="16" patternUnits="userSpaceOnUse">
    <path d="M 0 16 L 16 0 M -4 4 L 4 -4 M 12 20 L 20 12" stroke="${palette.ink}" stroke-width="0.9" stroke-opacity="${f(0.15 * opacity)}"/>
    <path d="M 0 0 L 16 16" stroke="${palette.ink}" stroke-width="0.7" stroke-opacity="${f(0.09 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#xh-${uid})"/>
`);

reg('guilloche-lace', '纸币防伪扭索雕花', 'math', { retro: 0.7, symmetry: 0.95, geometric: 0.85 }, ({ w, h, palette, opacity, rng }) => {
  const cx = w * 0.5, cy = h * 0.5;
  const R = Math.min(w, h) * 0.34;
  const r = R * (0.24 + rng() * 0.16);
  const pen = r * 1.45;
  const curves = [];
  for (let layer = 0; layer < 2; layer++) {
    let d = '';
    const steps = 260;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 10;
      const x = cx + (R - r) * Math.cos(t) + (pen + layer * 14) * Math.cos(((R - r) / r) * t);
      const y = cy + (R - r) * Math.sin(t) - (pen + layer * 14) * Math.sin(((R - r) / r) * t);
      d += (i === 0 ? 'M ' : ' L ') + `${f(x)} ${f(y)}`;
    }
    curves.push(`<path d="${d}" stroke="${layer === 0 ? palette.accent1 : palette.ink}" stroke-width="1.05" stroke-opacity="${f(0.24 * opacity)}"/>`);
  }
  return curves.join('');
});

reg('penrose-tiling', '彭罗斯非周期黄金镶嵌', 'math', { geometric: 0.95, symmetry: 0.9, tech: 0.35 }, ({ w, h, palette, opacity }) => {
  // Robinson triangle deflation (3 generations) around center
  const PHI = (1 + Math.sqrt(5)) / 2;
  const cx = w * 0.5, cy = h * 0.5;
  const rad = Math.hypot(w, h) * 0.52;
  let tris = [];
  for (let i = 0; i < 10; i++) {
    const a1 = ((2 * i - 1) * Math.PI) / 10;
    const a2 = ((2 * i + 1) * Math.PI) / 10;
    const B = [cx + rad * Math.cos(a1), cy + rad * Math.sin(a1)];
    const C = [cx + rad * Math.cos(a2), cy + rad * Math.sin(a2)];
    tris.push(i % 2 === 0 ? [0, [cx, cy], B, C] : [0, [cx, cy], C, B]);
  }
  for (let gen = 0; gen < 3; gen++) {
    const next = [];
    for (const [color, A, B, C] of tris) {
      if (color === 0) {
        const P = [A[0] + (B[0] - A[0]) / PHI, A[1] + (B[1] - A[1]) / PHI];
        next.push([0, C, P, B], [1, P, C, A]);
      } else {
        const Q = [B[0] + (A[0] - B[0]) / PHI, B[1] + (A[1] - B[1]) / PHI];
        const R = [B[0] + (C[0] - B[0]) / PHI, B[1] + (C[1] - B[1]) / PHI];
        next.push([1, R, C, A], [1, Q, R, B], [0, R, Q, A]);
      }
    }
    tris = next;
  }
  return tris.map(([c, A, B, C]) =>
    `<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(C[0])},${f(C[1])}" fill="${c ? palette.accent1 : palette.accent2}" fill-opacity="${f(0.08 * opacity)}" stroke="${palette.ink}" stroke-width="0.9" stroke-opacity="${f(0.18 * opacity)}"/>`
  ).join('');
});

reg('sashiko-seigaiha', '青海波 · 东方刺子绣', 'math', { eastern: 0.95, symmetry: 0.8, retro: 0.45 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="sg-${uid}" width="56" height="28" patternUnits="userSpaceOnUse">
    <circle cx="28" cy="28" r="26" stroke="${palette.ink}" stroke-width="1.2" stroke-opacity="${f(0.18 * opacity)}"/>
    <circle cx="28" cy="28" r="19" stroke="${palette.ink}" stroke-width="1.1" stroke-opacity="${f(0.15 * opacity)}"/>
    <circle cx="28" cy="28" r="12" stroke="${palette.accent1}" stroke-width="1.1" stroke-opacity="${f(0.24 * opacity)}"/>
    <circle cx="0" cy="14" r="26" stroke="${palette.ink}" stroke-width="1.2" stroke-opacity="${f(0.18 * opacity)}"/>
    <circle cx="56" cy="14" r="26" stroke="${palette.ink}" stroke-width="1.2" stroke-opacity="${f(0.18 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#sg-${uid})"/>
`);

reg('sashiko-asanoha', '麻叶纹 · 东方几何绣', 'math', { eastern: 0.95, geometric: 0.85, symmetry: 0.9 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="as-${uid}" width="48" height="41.6" patternUnits="userSpaceOnUse">
    <path d="M 24 0 L 48 13.9 L 48 41.6 L 24 27.7 L 0 41.6 L 0 13.9 Z M 24 0 V 27.7 M 0 13.9 L 24 27.7 L 48 13.9 M 24 27.7 L 24 41.6" stroke="${palette.ink}" stroke-width="1.1" stroke-opacity="${f(0.18 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#as-${uid})"/>
`);

reg('kumiko-lattice', '日式组子木格花窗', 'math', { eastern: 0.9, tactile: 0.65, symmetry: 0.95 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="km-${uid}" width="60" height="52" patternUnits="userSpaceOnUse">
    <polygon points="30,0 60,17.3 60,52 30,34.7 0,52 0,17.3" stroke="${palette.ink}" stroke-width="1.4" stroke-opacity="${f(0.18 * opacity)}"/>
    <path d="M 30 0 L 30 34.7 M 0 17.3 L 60 52 M 60 17.3 L 0 52" stroke="${palette.accent1}" stroke-width="1.0" stroke-opacity="${f(0.24 * opacity)}"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#km-${uid})"/>
`);

reg('islamic-girih', '伊斯兰八角星形花砖', 'math', { geometric: 0.95, symmetry: 1.0, retro: 0.5 }, ({ w, h, uid, palette, opacity }) => `
  <defs><pattern id="ig-${uid}" width="64" height="64" patternUnits="userSpaceOnUse">
    <polygon points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24" stroke="${palette.accent1}" stroke-width="1.3" stroke-opacity="${f(0.26 * opacity)}"/>
    <rect x="16" y="16" width="32" height="32" stroke="${palette.ink}" stroke-width="1.1" stroke-opacity="${f(0.16 * opacity)}" transform="rotate(45 32 32)"/>
  </pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#ig-${uid})"/>
`);

reg('chladni-resonance', '克拉尼沙盘声波共振', 'math', { symmetry: 1.0, tech: 0.6, geometric: 0.8 }, ({ w, h, palette, opacity, rng }) => {
  const n = 2 + Math.floor(rng() * 4);
  const m = 3 + Math.floor(rng() * 5);
  const dots = [];
  const step = 12;
  for (let y = 10; y < h - 10; y += step) {
    const ny = (y / h) * 2 - 1;
    for (let x = 10; x < w - 10; x += step) {
      const nx = (x / w) * 2 - 1;
      const val = Math.cos(n * Math.PI * nx) * Math.cos(m * Math.PI * ny) - Math.cos(m * Math.PI * nx) * Math.cos(n * Math.PI * ny);
      if (Math.abs(val) < 0.22) {
        dots.push(`<circle cx="${x}" cy="${y}" r="1.9" fill="${palette.accent1}" fill-opacity="${f(0.36 * opacity)}"/>`);
      }
    }
  }
  return dots.join('');
});

reg('phyllotaxis-spiral', '向日葵 137.5° 黄金叶序', 'math', { organic: 0.75, symmetry: 0.85, geometric: 0.65 }, ({ w, h, palette, opacity }) => {
  const cx = w * 0.5, cy = h * 0.5;
  const golden = 137.507764 * (Math.PI / 180);
  const scale = Math.min(w, h) * 0.025;
  const dots = [];
  for (let i = 1; i <= 210; i++) {
    const r = scale * Math.sqrt(i);
    const a = i * golden;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    const dotR = 1.6 + (i / 210) * 3.4;
    dots.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(dotR)}" fill="${i % 3 === 0 ? palette.accent1 : palette.accent2}" fill-opacity="${f(0.28 * opacity)}"/>`);
  }
  return dots.join('');
});

reg('clifford-attractor', 'Clifford 混沌奇异吸引子', 'math', { tech: 0.7, organic: 0.55, drama: 0.6 }, ({ w, h, palette, opacity, rng }) => {
  const presets = [[-1.4, 1.6, 1.0, 0.7], [-1.7, 1.3, -0.1, -1.2], [1.5, -1.8, 1.6, 0.9]];
  const [a, b, c, d] = presets[Math.floor(rng() * presets.length)];
  let x = 0.1, y = 0.1;
  const pts = [];
  for (let i = 0; i < 650; i++) {
    const nx = Math.sin(a * y) + c * Math.cos(a * x);
    const ny = Math.sin(b * x) + d * Math.cos(b * y);
    x = nx; y = ny;
    if (i > 20) {
      const px = w * 0.5 + x * (w * 0.19);
      const py = h * 0.5 + y * (h * 0.19);
      pts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="1.4" fill="${i % 2 ? palette.accent1 : palette.accent2}" fill-opacity="${f(0.32 * opacity)}"/>`);
    }
  }
  return pts.join('');
});

reg('wolfram-automata', 'Wolfram Rule-30 元胞自动机', 'math', { tech: 0.9, geometric: 0.9, retro: 0.55 }, ({ w, h, palette, opacity, rng }) => {
  const rules = [30, 90, 110, 150];
  const rule = rules[Math.floor(rng() * rules.length)];
  const cols = 45;
  const rows = 36;
  const cw = w / cols;
  const ch = h / rows;
  let state = Array.from({ length: cols }, (_, i) => (i === Math.floor(cols / 2) ? 1 : 0));
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (state[c]) {
        out.push(`<rect x="${f(c * cw)}" y="${f(r * ch)}" width="${f(cw - 1)}" height="${f(ch - 1)}" fill="${palette.accent1}" fill-opacity="${f(0.16 * opacity)}"/>`);
      }
    }
    state = state.map((_, c) => {
      const pat = (state[(c - 1 + cols) % cols] << 2) | (state[c] << 1) | state[(c + 1) % cols];
      return (rule >> pat) & 1;
    });
  }
  return out.join('');
});

reg('circular-labyrinth', '古希腊圆环迷宫', 'math', { symmetry: 0.9, retro: 0.6, geometric: 0.85 }, ({ w, h, palette, opacity, rng }) => {
  const cx = w * 0.5, cy = h * 0.5;
  const maxR = Math.min(w, h) * 0.44;
  const rings = 7;
  const out = [];
  for (let i = 1; i <= rings; i++) {
    const r = (i / rings) * maxR;
    const gap = rng() * Math.PI * 2;
    const x1 = cx + r * Math.cos(gap + 0.18);
    const y1 = cy + r * Math.sin(gap + 0.18);
    const x2 = cx + r * Math.cos(gap - 0.18);
    const y2 = cy + r * Math.sin(gap - 0.18);
    out.push(`<path d="M ${f(x1)} ${f(y1)} A ${f(r)} ${f(r)} 0 1 1 ${f(x2)} ${f(y2)}" stroke="${palette.ink}" stroke-width="1.6" stroke-opacity="${f(0.20 * opacity)}"/>`);
  }
  return out.join('');
});

reg('ridgeline-waves', 'Joy Division 脉冲山脊波纹', 'math', { retro: 0.75, drama: 0.65, minimalism: 0.3 }, ({ w, h, palette, opacity, rng }) => {
  const out = [];
  const lines = 16;
  for (let i = 0; i < lines; i++) {
    const baseY = h * 0.25 + (i / lines) * (h * 0.68);
    let d = `M 0 ${f(baseY)}`;
    for (let x = 0; x <= w; x += 12) {
      const normX = (x / w) * 2 - 1;
      const env = Math.exp(-normX * normX * 4.5);
      const peak = env * (22 + Math.abs(Math.sin(x * 0.045 + i * 1.1) + Math.cos(x * 0.09 - i)) * 24 * (0.5 + rng() * 0.5));
      d += ` L ${f(x)} ${f(baseY - peak)}`;
    }
    out.push(`<path d="${d}" stroke="${palette.ink}" stroke-width="1.5" stroke-opacity="${f(0.25 * opacity)}"/>`);
  }
  return out.join('');
});

reg('ghibli-clouds', '吉卜力夏日蓬松积云', 'math', { organic: 0.95, warmth: 0.5, minimalism: 0.2 }, ({ w, h, palette, opacity, rng }) => {
  const clouds = [];
  const makeCloud = (cx, cy, scale, col, op) => {
    const puffs = [
      [-0.85, 0.12, 0.42], [-0.42, -0.18, 0.56], [0.05, -0.32, 0.65],
      [0.54, -0.12, 0.52], [0.92, 0.14, 0.38], [0, 0.16, 0.62],
    ];
    return puffs.map(([dx, dy, r]) =>
      `<circle cx="${f(cx + dx * scale)}" cy="${f(cy + dy * scale)}" r="${f(r * scale)}" fill="${col}" fill-opacity="${f(op)}"/>`
    ).join('');
  };
  clouds.push(makeCloud(w * 0.24, h * (0.76 + rng() * 0.06), Math.min(w, h) * 0.26, '#FFFFFF', 0.58 * opacity));
  clouds.push(makeCloud(w * 0.78, h * (0.72 + rng() * 0.08), Math.min(w, h) * 0.3, '#FFFFFF', 0.65 * opacity));
  clouds.push(makeCloud(w * 0.52, h * 0.86, Math.min(w, h) * 0.22, palette.accent1, 0.18 * opacity));
  return clouds.join('');
});

reg('shan-shui-mist', '纯矢量烟雨叠山长卷', 'math', { eastern: 1.0, organic: 0.9, minimalism: 0.5 }, ({ w, h, uid, palette, opacity, rng }) => {
  const layers = [];
  for (let m = 0; m < 4; m++) {
    const baseY = h * (0.58 + m * 0.1);
    let d = `M 0 ${h} L 0 ${f(baseY)}`;
    const freq = 0.006 + m * 0.0025;
    const amp = (42 - m * 7) * (h / 720);
    const phase = rng() * 10 + m * 2.1;
    for (let x = 0; x <= w; x += 14) {
      const ridge = Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 - phase) * amp * 0.45;
      d += ` L ${f(x)} ${f(baseY - Math.abs(ridge))}`;
    }
    d += ` L ${w} ${h} Z`;
    const col = m === 3 ? palette.ink : m === 2 ? palette.accent1 : palette.ink;
    layers.push(`<path d="${d}" fill="${col}" fill-opacity="${f((0.06 + m * 0.05) * opacity)}"/>`);
  }
  return `
    <defs><linearGradient id="mist-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${palette.bg}" stop-opacity="0"/><stop offset="100%" stop-color="${palette.bg}" stop-opacity="0.7"/></linearGradient></defs>
    ${layers.join('')}
    <rect x="0" y="${f(h * 0.72)}" width="${w}" height="${f(h * 0.28)}" fill="url(#mist-${uid})"/>
  `;
});
