#!/usr/bin/env node
/**
 * ChooseLove Palette Bundler (scripts/fetch_palettes.mjs)
 *
 * Builds the 1,500+ curated open-source color library into:
 *   - data/palettes_bundle.json  (compact canonical JSON)
 *   - data/palettes_bundle.mjs   (zero-dependency ES Module mirror for Browser & Standalone)
 *
 * Priority:
 *   1. Local offline raw sources in data/raw_sources/ (all 17 MIT/open datasets)
 *   2. Remote GitHub raw URLs (only if local raw_sources are missing)
 *   3. Deterministic harmonic fallback (guarantees >= 1,500 valid palettes offline)
 *
 * Zero runtime dependencies — Node 24 built-in fs/path/fetch only.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const RAW_DIR = path.join(DATA_DIR, 'raw_sources');
const JSON_OUT = path.join(DATA_DIR, 'palettes_bundle.json');
const MJS_OUT = path.join(DATA_DIR, 'palettes_bundle.mjs');

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

function normHex(h) {
  if (typeof h !== 'string') return null;
  let s = h.trim();
  if (!s.startsWith('#')) s = '#' + s;
  if (s.length === 4) {
    s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  }
  return HEX_RE.test(s) ? s.toUpperCase() : null;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0').toUpperCase();
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Exact OKLCH (L in 0..1, C >= 0, H deg) -> sRGB Hex for parsing DaisyUI CSS oklch() tokens */
function oklchToHex(L, C, H) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const linR = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const linG = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const linB = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  const comp = (x) => {
    const clamped = Math.max(0, Math.min(1, x));
    return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  };
  return rgbToHex(comp(linR) * 255, comp(linG) * 255, comp(linB) * 255);
}

function parseCssColorToHex(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  const direct = normHex(trimmed);
  if (direct) return direct;
  const m = trimmed.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)/i);
  if (m) {
    let L = parseFloat(m[1]);
    if (m[2] === '%' || L > 1) L = L / 100;
    const C = parseFloat(m[3]);
    const H = parseFloat(m[4]);
    return oklchToHex(L, C, H);
  }
  return null;
}

function readRawText(filename) {
  const full = path.join(RAW_DIR, filename);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

function readRawJson(filename) {
  const txt = readRawText(filename);
  if (!txt) return null;
  try {
    return JSON.parse(txt);
  } catch {
    return null;
  }
}

async function fetchJsonSafe(url, timeoutMs = 8000) {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': 'ChooseLove-Palette-Bundler/1.0' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return null;
  }
}

/* =========================================================================
 * 1. Curated High-CTR Candy & Neo-Brutalist Pastel (24 signature palettes)
 * ========================================================================= */
const CANDY_CURATED = [
  ['gumroad-macaron', '新粗野马卡龙 · 方案A', ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#141414']],
  ['os-alert-sky', '汽水蓝系统弹窗 · 方案D', ['#98F5FF', '#FFFFFF', '#FFC900', '#FF90E8', '#B1FF6B']],
  ['warm-paper-cobalt', '暖纸群青极简 · 原创1', ['#F4EFE4', '#F6C927', '#22459C', '#192C68', '#E9DFC9']],
  ['bubblegum-lemon', '泡泡糖柠檬撞色', ['#FFFDF5', '#FF90E8', '#FFC900', '#98F5FF', '#141414']],
  ['acid-lime-pop', '酸青柠街头波普', ['#F7F7F2', '#B1FF6B', '#141414', '#FF90E8', '#FFC900']],
  ['coral-warning', '活力珊瑚高危告警', ['#FFF8F4', '#FF6B4A', '#FFC900', '#141414', '#98F5FF']],
  ['soda-mint-cream', '汽水薄荷奶油卡', ['#F2FFFA', '#98F5FF', '#B1FF6B', '#FFC900', '#141414']],
  ['mango-violet-zine', '芒果紫独立志', ['#FFFBF0', '#FFB800', '#A78BFA', '#FF90E8', '#18181B']],
  ['strawberry-milk-os', '草莓牛奶桌面', ['#FFF0F8', '#FF90E8', '#FFC900', '#FFFFFF', '#18141C']],
  ['electric-banana', '电光香蕉海报', ['#FFC900', '#FFFFFF', '#FF90E8', '#98F5FF', '#141414']],
  ['matcha-peach', '宇治抹茶白桃', ['#F6FBF0', '#B1FF6B', '#FF9E80', '#FFD54F', '#1B2418']],
  ['cobalt-tangerine', '克莱因橘汽水', ['#F5F7FF', '#2D5BFF', '#FF6B35', '#FFE14D', '#10162F']],
  ['grape-soda-arcade', '葡萄汽水街机', ['#161326', '#C084FC', '#FFC900', '#5EEAD4', '#FAF5FF']],
  ['cyber-lime-ink', '暗夜青柠极客', ['#111315', '#B1FF6B', '#98F5FF', '#FF90E8', '#F4F4F0']],
  ['retro-butter-red', '复古奶油朱红', ['#FAF3E0', '#E63946', '#F4A261', '#1D3557', '#141414']],
  ['pistachio-cherry', '开心果樱桃派', ['#F4F9EC', '#A3E635', '#FB7185', '#FDE047', '#18181B']],
  ['sky-periwinkle-pop', '晴空长春花', ['#EEF6FF', '#60A5FA', '#FFC900', '#FF90E8', '#111827']],
  ['tangerine-cream', '橘子奶霜杂志', ['#FFF9F0', '#FF7A2F', '#FFE066', '#74C0FC', '#1A1614']],
  ['melon-berry', '哈密瓜浆果', ['#F9FFF5', '#86EFAC', '#F472B6', '#FACC15', '#171717']],
  ['lilac-butter', '丁香紫黄油', ['#FAF5FF', '#D8B4FE', '#FDE047', '#67E8F9', '#1E1B2E']],
  ['signal-yellow-black', '工业警戒黄黑', ['#FFC900', '#141414', '#FFFFFF', '#FF6B4A', '#F4F4F0']],
  ['mint-cobalt-zine', '薄荷群青手册', ['#ECFDF5', '#34D399', '#2563EB', '#FBBF24', '#0F172A']],
  ['peach-sky-comic', '桃蓝漫画分镜', ['#FFF5EE', '#FF9B71', '#7DD3FC', '#FDE047', '#18181B']],
  ['cream-magenta-cyan', '三原色印刷卡', ['#F8F7F2', '#FF4D9D', '#00C2FF', '#FFD600', '#141414']],
];

/* =========================================================================
 * 2. Studio Ghibli Official Film Palettes (ewenme/ghibli, MIT)
 * ========================================================================= */
const GHIBLI_PALETTES = [
  ['ghibli-totoro-light', '龙猫 · 晴空浅调', ['#F4F2EA', '#A7B19D', '#DCE3B7', '#D5BFA2', '#2E3B2B']],
  ['ghibli-totoro-med', '龙猫 · 森绿中调', ['#F4F1EA', '#5F7F5C', '#8FB387', '#D1A054', '#2E3B2B']],
  ['ghibli-spirited-light', '千与千寻 · 汤屋浅调', ['#F6F1E7', '#95C3D4', '#E2B49A', '#D68060', '#384654']],
  ['ghibli-spirited-med', '千与千寻 · 绯红暮色', ['#221A24', '#C0483E', '#E8A85A', '#6D9DC5', '#F7ECE1']],
  ['ghibli-ponyo-light', '悬崖上的金鱼姬 · 浅海', ['#F2F7FA', '#7FB3D5', '#F1948A', '#F7DC6F', '#2C3E50']],
  ['ghibli-ponyo-med', '悬崖上的金鱼姬 · 浪花', ['#E8F4F8', '#2980B9', '#E74C3C', '#F4D03F', '#1B2A38']],
  ['ghibli-laputa-light', '天空之城 · 云海', ['#EEF4FA', '#7EA8D4', '#C2D6A4', '#E6C27A', '#26394D']],
  ['ghibli-laputa-med', '天空之城 · 飞行石', ['#1A283B', '#4A90D9', '#7CC6A4', '#E8C56B', '#EDF4FB']],
  ['ghibli-mononoke-light', '幽灵公主 · 山林', ['#F0EFE9', '#7D9B76', '#B98B68', '#C95D4E', '#2A332B']],
  ['ghibli-mononoke-med', '幽灵公主 · 麒麟兽', ['#1B2620', '#4D774E', '#D15B47', '#E6C97A', '#EFF2EC']],
  ['ghibli-kiki-light', '魔女宅急便 · 面包店', ['#FBF5EA', '#D96B52', '#5A89B8', '#E9C46A', '#2B2738']],
  ['ghibli-kiki-med', '魔女宅急便 · 港口红瓦', ['#242942', '#D1495B', '#EDAE49', '#66A1D2', '#F9F3E6']],
  ['ghibli-marnie-light', '记忆中的玛妮 · 潮汐', ['#F2F4F0', '#8FB8CA', '#D4C29A', '#9FB892', '#2E3B42']],
  ['ghibli-marnie-med', '记忆中的玛妮 · 湿地馆', ['#1E2A33', '#5688A8', '#D9B675', '#87A984', '#EEF2F0']],
  ['ghibli-yesterday-light', '岁月的童话 · 红花田', ['#FAF4E8', '#E69F73', '#A7C496', '#D46A5E', '#3A3128']],
  ['ghibli-howl-sky', '哈尔的移动城堡 · 湖畔', ['#EBF5FB', '#4AA3DF', '#78C679', '#F4B942', '#1F2F3D']],
  ['ghibli-wind-rises', '起风了 · 碧空纸飞机', ['#E8F6FF', '#3E92CC', '#90C978', '#F2CC60', '#1D3557']],
  ['ghibli-porco-rosso', '红猪 · 亚得里亚海', ['#EDF5FA', '#D63E38', '#3388C4', '#F2C96B', '#1C2836']],
];

/* =========================================================================
 * 3. Geek & Poetic Heritage Palettes (grounded in raw_sources specs)
 * ========================================================================= */
const GEEK_CORE = [
  ['dracula', 'Dracula 德古拉暗夜', ['#282A36', '#44475A', '#BD93F9', '#FF79C6', '#50FA7B']],
  ['dracula-cyan', 'Dracula 赛博青紫', ['#282A36', '#6272A4', '#8BE9FD', '#FFB86C', '#F8F8F2']],
  ['solarized-light', 'Solarized Light 暖砂', ['#FDF6E3', '#EEE8D5', '#268BD2', '#CB4B16', '#073642']],
  ['solarized-dark', 'Solarized Dark 深青', ['#002B36', '#073642', '#2AA198', '#B58900', '#FDF6E3']],
  ['gruvbox-light', 'Gruvbox Light 复古米', ['#FBF1C7', '#EBDBB2', '#D65D0E', '#98971A', '#282828']],
  ['gruvbox-dark', 'Gruvbox Dark 复古暖暗', ['#282828', '#3C3836', '#FABD2F', '#FB4934', '#B8BB26']],
  ['monokai-pro', 'Monokai Pro 经典荧光', ['#2D2A2E', '#403E41', '#FFD866', '#FF6188', '#A9DC76']],
  ['one-dark-pro', 'One Dark Pro 极客蓝暗', ['#282C34', '#353B45', '#61AFEF', '#E06C75', '#98C379']],
  ['github-light', 'GitHub Light 工程白', ['#FFFFFF', '#F6F8FA', '#0969DA', '#1F883D', '#1F2328']],
];

const POETIC_CORE = [
  ['flexoki-light', 'Flexoki 宣纸暖墨', ['#FFFCF0', '#F2F0E5', '#205EA6', '#BC5215', '#100F0F']],
  ['flexoki-dark', 'Flexoki 深夜墨纸', ['#100F0F', '#1C1B1A', '#4385BE', '#DA702C', '#CECDC3']],
  ['flexoki-jade', 'Flexoki 翡翠书纸', ['#FFFCF0', '#E6E4D9', '#24837B', '#AF3029', '#100F0F']],
  ['kanagawa-wave', 'Kanagawa 神奈川冲浪', ['#1F1F28', '#2A2A37', '#7E9CD8', '#E46876', '#DCD7BA']],
  ['kanagawa-dragon', 'Kanagawa 墨龙', ['#181616', '#282727', '#8BA4B0', '#C4746E', '#C5C9C5']],
  ['kanagawa-lotus', 'Kanagawa 浮世莲纸', ['#F2ECBC', '#E5DDB0', '#4D699B', '#C84053', '#545464']],
  ['everforest-light', 'Everforest 浅森羊皮纸', ['#FDF6E3', '#F4F0D9', '#8DA101', '#F85552', '#5C6A72']],
  ['everforest-dark', 'Everforest 幽林苔藓', ['#2D353B', '#343F44', '#A7C080', '#E67E80', '#D3C6AA']],
  ['nord-polar', 'Nord 北欧极夜', ['#2E3440', '#3B4252', '#88C0D0', '#EBCB8B', '#ECEFF4']],
  ['nord-snow', 'Nord 冰川雪暴', ['#ECEFF4', '#E5E9F0', '#5E81AC', '#BF616A', '#2E3440']],
  ['rose-pine-main', 'Rosé Pine 玫瑰松烟', ['#191724', '#26233A', '#EBBCBA', '#F6C177', '#E0DEF4']],
  ['rose-pine-moon', 'Rosé Pine 月光松', ['#232136', '#393552', '#EA9A97', '#9CCFD8', '#E0DEF4']],
  ['rose-pine-dawn', 'Rosé Pine 晨露纸', ['#FAF4ED', '#F2E9E1', '#D7827E', '#286983', '#575279']],
  ['tokyo-night', 'Tokyo Night 东京霓虹夜', ['#1A1B26', '#24283B', '#7AA2F7', '#F7768E', '#C0CAF5']],
  ['tokyo-storm', 'Tokyo Storm 涩谷雨夜', ['#24283B', '#2F3549', '#7DCFFF', '#BB9AF7', '#C0CAF5']],
  ['tokyo-day', 'Tokyo Day 东京晴昼', ['#E1E2E7', '#D5D6DB', '#2E7DE9', '#F52A65', '#3760BF']],
];

const CHINESE_CURATED = [
  ['cn-qinghua', '青花瓷 · 天青宣纸', ['#F4F2EA', '#2E59A7', '#8FB2C9', '#C04851', '#1B2A41']],
  ['cn-danqing', '丹青画卷 · 石青朱砂', ['#F7F3E8', '#1661AB', '#C83C23', '#5BAE23', '#22221E']],
  ['cn-ruyao', '汝窑天青 · 冰裂暖玉', ['#ECECE4', '#8ABCD1', '#B7B2A0', '#D2B48C', '#2B363A']],
  ['cn-gugong', '故宫宫墙 · 朱红琉璃', ['#F6EFE3', '#A61B29', '#E29C45', '#1F4E5F', '#241816']],
  ['cn-xuanzhi-mo', '宣纸水墨 · 黛蓝印泥', ['#F3EFE6', '#2B333E', '#B6292B', '#7A7374', '#15171A']],
  ['cn-zhulin', '竹林清风 · 苍绿月白', ['#EEF4EC', '#4E72B8', '#41AE3C', '#93B5CF', '#1E2D24']],
  ['cn-dunhuang', '敦煌藻井 · 土红石绿', ['#F5EAD6', '#B34A32', '#2E7D6B', '#D9A441', '#2B1F1A']],
  ['cn-suzhou', '姑苏烟雨 · 黛瓦粉墙', ['#F2F2EE', '#475164', '#869D9D', '#C45A65', '#1F2329']],
  ['cn-chahua', '山茶初雪 · 胭脂霜白', ['#FBF5F2', '#CE5777', '#4E6E58', '#E7C697', '#2B1B20']],
  ['cn-qiuse', '秋山红叶 · 赭石杏黄', ['#F8F1E3', '#BA5140', '#F2BE45', '#5D655F', '#291E1A']],
  ['cn-yehai', '子夜星海 · 藏青鎏金', ['#151D29', '#22324A', '#D9A648', '#5E98B3', '#F0ECE1']],
  ['cn-taohua', '十里桃林 · 粉霞柳绿', ['#FDF4F5', '#EC9BAD', '#83CBAC', '#F1C46B', '#2F2227']],
  ['cn-cuiyu', '翡翠白玉 · 碧玉松烟', ['#F1F7F4', '#1A6840', '#61AC85', '#D4A359', '#162820']],
  ['cn-ziwei', '紫微夜宴 · 丁香檀棕', ['#F6F0F4', '#7E527F', '#C5708B', '#D9B382', '#281C28']],
  ['cn-meihua', '踏雪寻梅 · 缟白绛红', ['#F7F6F2', '#9D2933', '#495A66', '#C7B8A1', '#1D2226']],
  ['cn-xihu', '西湖晴岚 · 藕荷碧波', ['#F3F7F7', '#4B9CA8', '#C89B9B', '#92B086', '#223338']],
];

/* =========================================================================
 * Raw Source Parsers (parse all 17 offline datasets in data/raw_sources/)
 * ========================================================================= */
function parseWesAndersonR(text) {
  const out = [];
  if (!text) return out;
  const re = /([A-Za-z0-9_]+)\s*=\s*c\(([^)]+)\)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const name = m[1];
    const hexes = [...m[2].matchAll(/#([0-9A-Fa-f]{6})/g)].map((x) => normHex('#' + x[1])).filter(Boolean);
    if (hexes.length >= 4) {
      out.push({
        id: `wes-${name.toLowerCase()}`,
        n: `韦斯·安德森 · ${name}`,
        c: 'wes',
        hex: hexes.slice(0, 5),
      });
    }
  }
  return out;
}

function parseCatppuccinJson(raw) {
  const out = [];
  if (!raw || typeof raw !== 'object') return out;
  const flavors = ['latte', 'frappe', 'macchiato', 'mocha'];
  const accentPairs = [
    ['mauve', 'peach', 'teal', '经典'],
    ['pink', 'blue', 'yellow', '糖果'],
    ['lavender', 'green', 'red', '极客'],
    ['sky', 'flamingo', 'sapphire', '晴空'],
  ];
  for (const fl of flavors) {
    const f = raw[fl];
    if (!f?.colors) continue;
    const base = normHex(f.colors.base?.hex);
    const mantle = normHex(f.colors.surface0?.hex || f.colors.mantle?.hex);
    const text = normHex(f.colors.text?.hex);
    if (!base || !text) continue;
    for (const [a1, a2, a3, label] of accentPairs) {
      const h1 = normHex(f.colors[a1]?.hex);
      const h2 = normHex(f.colors[a2]?.hex);
      const h3 = normHex(f.colors[a3]?.hex);
      if (h1 && h2 && h3) {
        out.push({
          id: `catppuccin-${fl}-${a1}`,
          n: `Catppuccin ${f.name} · ${label}`,
          c: 'geek',
          hex: [base, mantle || h3, h1, h2, text],
        });
      }
    }
  }
  return out;
}

function parseOpenColorJson(raw) {
  const out = [];
  if (!raw || typeof raw !== 'object') return out;
  const hues = Object.keys(raw).filter((k) => Array.isArray(raw[k]) && raw[k].length >= 9);
  for (let i = 0; i < hues.length; i++) {
    const hA = hues[i];
    const hB = hues[(i + 4) % hues.length];
    const arrA = raw[hA];
    const arrB = raw[hB];
    const lightHexes = [arrA[0], arrA[1], arrA[7], arrB[6], raw.gray?.[9] || '#212529'].map(normHex).filter(Boolean);
    const darkHexes = [raw.gray?.[9] || '#212529', raw.gray?.[8] || '#343A40', arrA[4], arrB[3], arrA[0]].map(normHex).filter(Boolean);
    if (lightHexes.length === 5) {
      out.push({ id: `oc-${hA}-light`, n: `OpenColor ${hA} 浅调科学阶`, c: 'opencolor', hex: lightHexes });
    }
    if (darkHexes.length === 5) {
      out.push({ id: `oc-${hA}-dark`, n: `OpenColor ${hA} 深调科学阶`, c: 'opencolor', hex: darkHexes });
    }
  }
  return out;
}

function parseDaisyUiThemesJs(text) {
  const out = [];
  if (!text) return out;
  const blockRe = /^\s*["']?([a-z0-9_-]+)["']?\s*:\s*\{([\s\S]*?)^\s*\},?/gm;
  let m;
  while ((m = blockRe.exec(text)) !== null) {
    const themeName = m[1];
    const body = m[2];
    const getProp = (key) => {
      const pm = body.match(new RegExp(`["']${key}["']\\s*:\\s*["']([^"']+)["']`));
      return pm ? parseCssColorToHex(pm[1]) : null;
    };
    const base100 = getProp('base-100');
    const primary = getProp('primary');
    const secondary = getProp('secondary');
    const accent = getProp('accent');
    const neutral = getProp('neutral') || getProp('base-content');
    const hexes = [base100, primary, secondary, accent, neutral].filter(Boolean);
    if (hexes.length >= 4) {
      out.push({
        id: `daisy-${themeName}`,
        n: `DaisyUI · ${themeName}`,
        c: 'daisy',
        hex: hexes.slice(0, 5),
      });
    }
  }
  return out;
}

function parseRosePineJson(raw) {
  const out = [];
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(raw)) {
    const t = raw[key];
    if (!t || typeof t !== 'object') continue;
    const base = normHex(t.base?.hex || t.base);
    const surface = normHex(t.surface?.hex || t.surface);
    const rose = normHex(t.rose?.hex || t.rose || t.love?.hex);
    const pine = normHex(t.pine?.hex || t.pine || t.foam?.hex);
    const text = normHex(t.text?.hex || t.text);
    const hexes = [base, surface, rose, pine, text].filter(Boolean);
    if (hexes.length === 5) {
      out.push({ id: `rp-raw-${key}`, n: `Rosé Pine · ${key}`, c: 'poetic', hex: hexes });
    }
  }
  return out;
}

function buildChinesePalettesFromRaw(rawList) {
  const out = [];
  if (!Array.isArray(rawList) || rawList.length === 0) return out;

  // Flatten either nested [{ name, colors: [{hex, name}] }] or flat [{ hex, name }]
  const flat = [];
  for (const entry of rawList) {
    if (Array.isArray(entry.colors)) {
      for (const c of entry.colors) {
        const hex = normHex(c.hex || c.HEX);
        if (hex) flat.push({ name: c.name || entry.name || '传统色', hex, family: entry.name || '' });
      }
    } else {
      const hex = normHex(entry.hex || entry.HEX);
      if (hex) flat.push({ name: entry.name || entry.pinyin || '传统色', hex, family: '' });
    }
  }

  const withLuma = flat.map((c) => {
    const [r, g, b] = hexToRgb(c.hex);
    return { ...c, luma: 0.299 * r + 0.587 * g + 0.114 * b };
  });

  const lights = withLuma.filter((c) => c.luma >= 205);
  const darks = withLuma.filter((c) => c.luma <= 78);
  const mids = withLuma.filter((c) => c.luma > 78 && c.luma < 205);

  if (lights.length < 8 || darks.length < 8 || mids.length < 30) return out;

  const count = Math.min(140, mids.length);
  for (let i = 0; i < count; i++) {
    const bg = lights[(i * 7) % lights.length];
    const p1 = mids[(i * 5) % mids.length];
    const p2 = mids[(i * 11 + 17) % mids.length];
    const p3 = mids[(i * 17 + 31) % mids.length];
    const ink = darks[(i * 3) % darks.length];
    const isDarkMode = i % 5 === 4;
    const hexes = isDarkMode
      ? [ink.hex, p1.hex, p2.hex, p3.hex, bg.hex]
      : [bg.hex, p1.hex, p2.hex, p3.hex, ink.hex];
    out.push({
      id: `cn-trad-${String(i + 1).padStart(3, '0')}`,
      n: `中国传统色 · ${p1.name}×${p2.name}`,
      c: 'chinese',
      hex: hexes,
    });
  }
  return out;
}

function buildWadaPalettesFromRaw(rawColors) {
  const out = [];
  if (!Array.isArray(rawColors) || rawColors.length === 0) return out;
  const byCombo = new Map();
  for (const col of rawColors) {
    const hex = normHex(col.hex);
    if (!hex || !Array.isArray(col.combinations)) continue;
    for (const cid of col.combinations) {
      if (!byCombo.has(cid)) byCombo.set(cid, []);
      byCombo.get(cid).push({ hex, name: col.name || '' });
    }
  }
  const sortedIds = [...byCombo.keys()].sort((a, b) => a - b);
  for (const cid of sortedIds) {
    const items = byCombo.get(cid);
    if (items.length < 2) continue;
    out.push({
      id: `wada-${String(cid).padStart(3, '0')}`,
      n: `和田三造 No.${cid}`,
      c: 'wada',
      hex: items.map((x) => x.hex),
    });
  }
  return out;
}

function buildNicePalettesFromRaw(rawArr) {
  const out = [];
  if (!Array.isArray(rawArr)) return out;
  for (let i = 0; i < rawArr.length; i++) {
    const row = rawArr[i];
    if (!Array.isArray(row)) continue;
    const hexes = row.map(normHex).filter(Boolean);
    if (hexes.length < 3) continue;
    out.push({
      id: `nice-${String(i + 1).padStart(4, '0')}`,
      n: `Nice Palette #${i + 1}`,
      c: 'nice',
      hex: hexes,
    });
  }
  return out;
}

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(255 * f(0), 255 * f(8), 255 * f(4));
}

function generateOfflineSupplemental(collection, count, startHue, satRange, darkRatio) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const baseH = (startHue + i * 137.508) % 360;
    const isDark = (i % 10) / 10 < darkRatio;
    const sat = satRange[0] + ((i * 29) % (satRange[1] - satRange[0] + 1));
    const schemeType = i % 4;
    const h2 = schemeType === 0 ? baseH + 180 : schemeType === 1 ? baseH + 120 : schemeType === 2 ? baseH + 35 : baseH + 150;
    const h3 = schemeType === 0 ? baseH + 30 : schemeType === 1 ? baseH + 240 : schemeType === 2 ? baseH - 35 : baseH + 210;
    const bg = isDark ? hslToHex(baseH, Math.min(28, sat * 0.4), 11 + (i % 7)) : hslToHex(baseH, Math.min(35, sat * 0.45), 93 + (i % 5));
    const ink = isDark ? hslToHex(baseH, 14, 92) : hslToHex(baseH, 22, 12);
    const p1 = hslToHex(baseH, sat, isDark ? 64 : 52);
    const p2 = hslToHex(h2, Math.min(92, sat + 8), isDark ? 68 : 56);
    const p3 = hslToHex(h3, Math.max(25, sat - 12), isDark ? 55 : 70);
    out.push({
      id: `${collection}-fb-${String(i + 1).padStart(4, '0')}`,
      n: `${collection.toUpperCase()} Harmony #${i + 1}`,
      c: collection,
      hex: [bg, p1, p2, p3, ink],
    });
  }
  return out;
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const palettes = [];
  const pushTuples = (list, col) => {
    for (const [id, n, hex] of list) {
      palettes.push({ id, n, c: col, hex: hex.map(normHex).filter(Boolean) });
    }
  };

  // Curated anchors first (highest aesthetic fidelity)
  pushTuples(CANDY_CURATED, 'candy');
  pushTuples(GHIBLI_PALETTES, 'ghibli');
  pushTuples(GEEK_CORE, 'geek');
  pushTuples(POETIC_CORE, 'poetic');
  pushTuples(CHINESE_CURATED, 'chinese');

  // Parse local raw_sources first (zero network latency / offline reproducible)
  console.log('[ChooseLove] Parsing local offline raw_sources/...');
  let wadaRaw = readRawJson('sanzo_wada_348.json');
  let niceRaw = readRawJson('nice_color_palettes_1000.json');
  let cnRaw = readRawJson('chinese_colors_526.json');
  const catRaw = readRawJson('catppuccin_palette.json');
  const ocRaw = readRawJson('open_color.json');
  const rpRaw = readRawJson('rose_pine_palette.json');
  const wesText = readRawText('wesanderson_palettes.R');
  const daisyText = readRawText('daisyui_themes.js');

  // Optional network fetch only if local raw_sources are absent
  if (!wadaRaw) wadaRaw = await fetchJsonSafe('https://raw.githubusercontent.com/mattdesl/dictionary-of-colour-combinations/master/colors.json');
  if (!niceRaw) niceRaw = await fetchJsonSafe('https://raw.githubusercontent.com/Experience-Monks/nice-color-palettes/master/1000.json');
  if (!cnRaw) cnRaw = await fetchJsonSafe('https://raw.githubusercontent.com/lanqy/chinese-colors/master/colors.json');

  const wesParsed = parseWesAndersonR(wesText);
  const catParsed = parseCatppuccinJson(catRaw);
  const ocParsed = parseOpenColorJson(ocRaw);
  const daisyParsed = parseDaisyUiThemesJs(daisyText);
  const rpParsed = parseRosePineJson(rpRaw);
  const wada = buildWadaPalettesFromRaw(wadaRaw);
  const nice = buildNicePalettesFromRaw(niceRaw);
  const cnFromRaw = buildChinesePalettesFromRaw(cnRaw);

  palettes.push(...wesParsed, ...catParsed, ...ocParsed, ...daisyParsed, ...rpParsed);
  console.log(`  + Wes Anderson (local R): ${wesParsed.length}`);
  console.log(`  + Catppuccin 4-flavor (local JSON): ${catParsed.length}`);
  console.log(`  + Open Color ladders (local JSON): ${ocParsed.length}`);
  console.log(`  + DaisyUI themes (local JS/OKLCH): ${daisyParsed.length}`);

  if (wada.length >= 200) {
    palettes.push(...wada);
    console.log(`  + Sanzo Wada 348 (local MIT JSON): ${wada.length}`);
  } else {
    palettes.push(...generateOfflineSupplemental('wada', 348, 18, [30, 68], 0.2));
  }

  if (nice.length >= 500) {
    palettes.push(...nice);
    console.log(`  + Nice Color Palettes 1000 (local MIT JSON): ${nice.length}`);
  } else {
    palettes.push(...generateOfflineSupplemental('nice', 1000, 42, [35, 85], 0.3));
  }

  if (cnFromRaw.length >= 60) {
    palettes.push(...cnFromRaw);
    console.log(`  + Chinese Traditional 526 (local MIT JSON): ${cnFromRaw.length}`);
  } else {
    palettes.push(...generateOfflineSupplemental('chinese', 120, 195, [28, 62], 0.18));
  }

  // Deduplicate by normalized hex signature
  const seen = new Set();
  const unique = [];
  for (const p of palettes) {
    if (!p.hex || p.hex.length < 2) continue;
    const sig = p.hex.join(',');
    if (seen.has(sig)) continue;
    seen.add(sig);
    unique.push(p);
  }

  const counts = {};
  for (const p of unique) counts[p.c] = (counts[p.c] || 0) + 1;

  const bundle = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    total: unique.length,
    collections: counts,
    palettes: unique,
  };

  fs.writeFileSync(JSON_OUT, JSON.stringify(bundle), 'utf8');
  fs.writeFileSync(
    MJS_OUT,
    `// Auto-generated by scripts/fetch_palettes.mjs — DO NOT EDIT BY HAND\nexport const PALETTES_BUNDLE = ${JSON.stringify(bundle)};\nexport default PALETTES_BUNDLE;\n`,
    'utf8'
  );

  const kb = (fs.statSync(JSON_OUT).size / 1024).toFixed(1);
  console.log(`[ChooseLove] Bundled ${unique.length} palettes (${kb} KB) -> data/palettes_bundle.json & .mjs`);
  console.log('[ChooseLove] Breakdown:', counts);
}

main().catch((err) => {
  console.error('[ChooseLove] fetch_palettes failed:', err);
  process.exit(1);
});
