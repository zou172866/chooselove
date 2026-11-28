#!/usr/bin/env node
/**
 * ChooseLove 4-Size @2x Lossless PNG Exporter & 180px Thumbnail Sheet Generator
 * (scripts/export_4sizes.mjs)
 *
 * Strictly read-only reuse of local @remotion/renderer CDP Chromium & open-source Geist Mono font
 * (never modifies anything in ../remotion-mg-studio/).
 *
 * Exports:
 *   - 封面_信息流3比4_小红书视频号版.png   (1080 x 1440 @2x)
 *   - 封面_竖屏9比16_抖音视频号版.png       (1080 x 1920 @2x)
 *   - 封面_横版4比3_B站抖音推荐版.png       (1440 x 1080 @2x)
 *   - 封面_横屏16比9_B站双封面版.png        (1920 x 1080 @2x)
 *   - 封面_手机双列180px缩略图检验表.png    (Mobile 180px contact sheet)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALETTES_BUNDLE } from '../data/palettes_bundle.mjs';
import { createGenome, decodeSrefCode } from '../core/genome.mjs';
import { renderCoverDocument, ASPECT_SPECS, DEFAULT_COVER_COPY } from '../core/cover_renderer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REMOTION_RENDERER_ENTRY = path.resolve(ROOT, '../remotion-mg-studio/node_modules/@remotion/renderer/dist/index.js');
const REMOTION_GEIST_FONT = path.resolve(ROOT, '../remotion-mg-studio/public/fonts/geist-mono-variable.woff2');
const LOCAL_FONTS_DIR = path.join(ROOT, 'fonts');

function toDataUri(filePath, mime) {
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

export function discoverFontSourcesAsDataUri() {
  const sources = [];
  if (fs.existsSync(REMOTION_GEIST_FONT)) {
    sources.push({
      family: 'Geist Mono',
      url: toDataUri(REMOTION_GEIST_FONT, 'font/woff2'),
      format: 'woff2',
      weight: '100 900',
    });
  }
  if (fs.existsSync(LOCAL_FONTS_DIR)) {
    const matchers = [
      [/sourcehansans|notosanssc/i, 'Source Han Sans CN'],
      [/sourcehanserif|notoserifsc/i, 'Source Han Serif CN'],
      [/smileysans/i, 'Smiley Sans'],
      [/lxgwwenkai/i, 'LXGW WenKai'],
      [/maplemono/i, 'Maple Mono CN'],
      [/geistmono/i, 'Geist Mono'],
    ];
    for (const file of fs.readdirSync(LOCAL_FONTS_DIR)) {
      const ext = path.extname(file).toLowerCase();
      if (!['.woff2', '.ttf', '.otf'].includes(ext)) continue;
      const hit = matchers.find(([re]) => re.test(file));
      if (!hit) continue;
      const mime = ext === '.woff2' ? 'font/woff2' : ext === '.ttf' ? 'font/ttf' : 'font/otf';
      const fmt = ext === '.woff2' ? 'woff2' : ext === '.ttf' ? 'truetype' : 'opentype';
      sources.push({
        family: hit[1],
        url: toDataUri(path.join(LOCAL_FONTS_DIR, file), mime),
        format: fmt,
        weight: '100 900',
      });
    }
  }
  return sources;
}

async function loadOpenBrowser() {
  if (!fs.existsSync(REMOTION_RENDERER_ENTRY)) {
    throw new Error(`Cannot locate @remotion/renderer at ${REMOTION_RENDERER_ENTRY}`);
  }
  const mod = await import(pathToFileURL(REMOTION_RENDERER_ENTRY).href);
  return mod.openBrowser;
}

/**
 * Renders 4 aspect-ratio @2x PNGs + 180px mobile contact sheet for a single genome.
 */
export async function exportFourSizes({ genome, copy = DEFAULT_COVER_COPY, outDir, titlePrefix = '' }) {
  fs.mkdirSync(outDir, { recursive: true });
  const fontSources = discoverFontSourcesAsDataUri();
  const openBrowser = await loadOpenBrowser();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chooselove-4sizes-'));
  const browser = await openBrowser('chrome', {
    forceDeviceScaleFactor: 2,
    logLevel: 'error',
  });

  const outputs = [];
  try {
    const page = await browser.newPage({
      context: () => null,
      logLevel: 'error',
      indent: false,
      pageIndex: 0,
      onBrowserLog: null,
      onLog: () => {},
    });
    const client = page._client();

    const captureHtml = async (html, w, h, outPath) => {
      const htmlPath = path.join(tmpDir, `${path.basename(outPath, '.png')}.html`);
      fs.writeFileSync(htmlPath, html, 'utf8');
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
      await page.goto({ url: pathToFileURL(htmlPath).href, timeout: 25000 });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const { value: { data } } = await client.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
      });
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    };

    const ratios = ['9:16', '3:4', '4:3', '16:9'];
    for (const aspect of ratios) {
      const spec = ASPECT_SPECS[aspect];
      const fileName = `封面_${spec.fileSuffix}.png`;
      const outPath = path.join(outDir, fileName);
      const html = renderCoverDocument(genome, copy, { aspect, fontSources });
      await captureHtml(html, spec.w, spec.h, outPath);
      outputs.push({ aspect, fileName, outPath, pixelWidth: spec.w * 2, pixelHeight: spec.h * 2 });
    }

    // 180px mobile dual-column thumbnail inspection sheet
    const sheetHtml = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
      body { margin: 0; padding: 20px; background: #191B20; color: #F4F4F0; font-family: "Source Han Sans CN", "Noto Sans SC", sans-serif; }
      h2 { font-size: 18px; margin: 0 0 14px; font-weight: 900; }
      .row { display: flex; gap: 14px; align-items: flex-start; flex-wrap: nowrap; }
      .card { background: #262932; padding: 10px; border-radius: 12px; text-align: center; }
      .card img { width: 180px; height: auto; display: block; border-radius: 8px; }
      .cap { margin-top: 8px; font-size: 12px; color: #D8DCE6; white-space: nowrap; }
    </style></head><body>
      <h2>ChooseLove · 手机双列 180px 缩略图检验表 ${titlePrefix ? `(${titlePrefix})` : `(${genome.archetypeId} · ${genome.skinId})`}</h2>
      <div class="row">
        ${outputs.map((item) => {
          const uri = toDataUri(item.outPath, 'image/png');
          return `<div class="card"><img src="${uri}"/><div class="cap">${item.aspect} · ${item.pixelWidth}x${item.pixelHeight}</div></div>`;
        }).join('')}
      </div>
    </body></html>`;

    const sheetName = '封面_手机双列180px缩略图检验表.png';
    const sheetPath = path.join(outDir, sheetName);
    await captureHtml(sheetHtml, 900, 440, sheetPath);
    outputs.push({ aspect: 'sheet', fileName: sheetName, outPath: sheetPath, pixelWidth: 1800, pixelHeight: 880 });
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  return outputs;
}

/**
 * Renders a multi-universe QA showcase contact sheet + full 4-size sample for visual inspection.
 */
export async function exportShowcaseGallery(items, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const fontSources = discoverFontSourcesAsDataUri();
  const openBrowser = await loadOpenBrowser();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chooselove-showcase-'));
  const browser = await openBrowser('chrome', { forceDeviceScaleFactor: 2, logLevel: 'error' });

  const rendered = [];
  try {
    const page = await browser.newPage({
      context: () => null,
      logLevel: 'error',
      indent: false,
      pageIndex: 0,
      onBrowserLog: null,
      onLog: () => {},
    });
    const client = page._client();

    const capture = async (html, w, h, outPath) => {
      const hp = path.join(tmpDir, `${path.basename(outPath, '.png')}.html`);
      fs.writeFileSync(hp, html, 'utf8');
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
      await page.goto({ url: pathToFileURL(hp).href, timeout: 25000 });
      await page.evaluate(async () => { await document.fonts.ready; });
      const { value: { data } } = await client.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
    };

    for (const item of items) {
      const aspect = item.aspect || '3:4';
      const spec = ASPECT_SPECS[aspect];
      const outPath = path.join(outDir, `${item.fileBase}.png`);
      const html = renderCoverDocument(item.genome, item.copy || DEFAULT_COVER_COPY, { aspect, fontSources });
      await capture(html, spec.w, spec.h, outPath);
      rendered.push({ ...item, outPath });
    }

    // Build a 4-column visual QA grid sheet
    const gridHtml = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
      body { margin: 0; padding: 24px; background: #14161B; color: #F4F4F0; font-family: "Source Han Sans CN", sans-serif; }
      h2 { margin: 0 0 18px; font-size: 20px; font-weight: 900; }
      .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
      .tile { background: #21242C; border-radius: 14px; padding: 10px; text-align: center; }
      .tile img { width: 100%; height: auto; display: block; border-radius: 8px; }
      .lbl { margin-top: 8px; font-size: 13px; font-weight: 800; color: #E2E6F0; }
    </style></head><body>
      <h2>ChooseLove · 多宇宙高颜值实图目检画廊（8 大代表风格 @2x）</h2>
      <div class="grid">
        ${rendered.map((r) => `<div class="tile"><img src="${toDataUri(r.outPath, 'image/png')}"/><div class="lbl">${r.label}</div></div>`).join('')}
      </div>
    </body></html>`;
    const gridOut = path.join(outDir, 'showcase_8universes_qa.png');
    await capture(gridHtml, 1120, 820, gridOut);
    rendered.push({ label: 'QA Grid', outPath: gridOut });
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  return rendered;
}

// CLI Execution Entry
const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  const args = process.argv.slice(2);
  const getArg = (flag, fallback) => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
  };

  if (args.includes('--showcase')) {
    const outDir = path.resolve(ROOT, getArg('--out', 'out/qa_showcase'));
    const findPal = (id) => PALETTES_BUNDLE.palettes.find((p) => p.id === id) || PALETTES_BUNDLE.palettes[0];

    const samples = [
      { fileBase: '01_os_alert', label: '系统弹窗 · os-alert', genome: createGenome({ archetypeId: 'os-alert', skinId: 'matte-clean', artLayerId: 'pixel-grid', palette: findPal('os-alert-sky'), fontId: 'source-sans', seed: 101 }) },
      { fileBase: '02_paper_peel', label: '卷纸掀角 · paper-peel', genome: createGenome({ archetypeId: 'paper-peel', skinId: 'matte-clean', artLayerId: 'paper-grain', palette: findPal('warm-paper-cobalt'), fontId: 'source-sans', seed: 202 }) },
      { fileBase: '03_ghibli_sky', label: '吉卜力晴空 · ghibli-sky', genome: createGenome({ archetypeId: 'ghibli-sky', skinId: 'aqua-watercolor', artLayerId: 'clean-none', palette: findPal('ghibli-howl-sky'), fontId: 'lxgw-wenkai', seed: 303 }) },
      { fileBase: '04_shan_shui', label: '水墨山水 · shan-shui', genome: createGenome({ archetypeId: 'shan-shui', skinId: 'riso-print', artLayerId: 'paper-grain', palette: findPal('cn-xuanzhi-mo'), fontId: 'source-serif', seed: 404 }) },
      { fileBase: '05_holo_candy', label: '全息闪卡 · candy-tilt + holo', genome: createGenome({ archetypeId: 'candy-tilt', skinId: 'holo-foil', artLayerId: 'speed-rays', palette: findPal('gumroad-macaron'), fontId: 'smiley-sans', seed: 505 }) },
      { fileBase: '06_bento_glass', label: '液态玻璃便当 · bento-grid', genome: createGenome({ archetypeId: 'bento-grid', skinId: 'liquid-glass', artLayerId: 'grainy-mesh', palette: findPal('catppuccin-latte-mauve'), fontId: 'source-sans', seed: 606 }) },
      { fileBase: '07_excalidraw', label: '手绘白板 · excalidraw-board', genome: createGenome({ archetypeId: 'excalidraw-board', skinId: 'rough-sketch', artLayerId: 'dot-matrix', palette: findPal('flexoki-light'), fontId: 'lxgw-wenkai', seed: 707 }) },
      { fileBase: '08_braun_rams', label: '博朗精工 · braun-rams', genome: createGenome({ archetypeId: 'braun-rams', skinId: 'sunlit-blinds', artLayerId: 'clean-none', palette: findPal('retro-butter-red'), fontId: 'geist-mono', seed: 808 }) },
    ];

    console.log('[ChooseLove] Rendering 8-Universe Visual QA Showcase...');
    const res = await exportShowcaseGallery(samples, outDir);
    for (const r of res) console.log(`  [OK] ${r.label} -> ${r.outPath}`);

    // Also render full 4-size + 180px sheet for os-alert and paper-peel
    const dir4 = path.join(outDir, '4sizes_os_alert');
    const four = await exportFourSizes({ genome: samples[0].genome, outDir: dir4, titlePrefix: 'os-alert' });
    for (const f of four) console.log(`  [4SIZE OK] ${f.fileName} (${f.pixelWidth}x${f.pixelHeight})`);

    const dir4b = path.join(outDir, '4sizes_paper_peel');
    const fourB = await exportFourSizes({ genome: samples[1].genome, outDir: dir4b, titlePrefix: 'paper-peel' });
    for (const f of fourB) console.log(`  [4SIZE OK] ${f.fileName} (${f.pixelWidth}x${f.pixelHeight})`);
  } else {
    const sref = getArg('--sref', null);
    const outDir = path.resolve(ROOT, getArg('--out', `out/export_${Date.now()}`));
    let genome;
    if (sref) {
      genome = decodeSrefCode(sref);
    } else {
      const arch = getArg('--archetype', 'os-alert');
      const skin = getArg('--skin', 'matte-clean');
      const palId = getArg('--palette', 'os-alert-sky');
      const pal = PALETTES_BUNDLE.palettes.find((p) => p.id === palId) || PALETTES_BUNDLE.palettes[0];
      genome = createGenome({ archetypeId: arch, skinId: skin, palette: pal });
    }
    const res = await exportFourSizes({ genome, outDir });
    for (const r of res) console.log(`[EXPORT OK] ${r.fileName} (${r.pixelWidth}x${r.pixelHeight}) -> ${r.outPath}`);
  }
}
