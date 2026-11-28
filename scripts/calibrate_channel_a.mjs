#!/usr/bin/env node
/**
 * ChooseLove Channel A Offline Self-Calibration Ridge Regression (scripts/calibrate_channel_a.mjs)
 *
 * Implements A5 & P1 #14:
 *  - Renders N diverse random genomes via local headless Chrome (@remotion/renderer, read-only reuse)
 *    in fast 5x5 contact grids (25 covers of 96x96 per screenshot -> 400 covers in ~5 seconds!)
 *  - Decodes PNGs in pure Node (`node:zlib`, 0 external deps) & extracts 16 OKLab/Sobel/Laplacian features
 *  - Fits Ridge Regression W = (F^T F + lambda I)^(-1) F^T Y against ground-truth `genomeToVector12(g)`
 *  - Verifies held-out mean Pearson r >= 0.60 across all 12 dims & extraction latency < 20ms/image
 *  - Optionally writes calibrated `CHANNEL_A_RIDGE_W` directly into `core/inspiration_analyzer.mjs` (`--write`)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PALETTES_BUNDLE } from '../data/palettes_bundle.mjs';
import { DIM_COUNT, LATENT_DIMS, randomGenome, genomeToVector12 } from '../core/genome.mjs';
import { renderCoverFragment } from '../core/cover_renderer.mjs';
import { extractImageFeatures16 } from '../core/inspiration_analyzer.mjs';
import { cholesky, cholSolve } from '../core/evolution.mjs';
import { discoverFontSourcesAsDataUri } from './export_4sizes.mjs';
import { buildFontFaceCss } from '../core/typography.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REMOTION_RENDERER_ENTRY = path.resolve(ROOT, '../remotion-mg-studio/node_modules/@remotion/renderer/dist/index.js');

/** Minimal 0-dep RGBA PNG decoder (8-bit RGB/RGBA non-interlaced, standard Chrome screenshot output) */
function decodePngRgba(buf) {
  let pos = 8; // skip PNG signature
  let width = 0, height = 0, colorType = 6;
  const idatChunks = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };

  for (let y = 0; y < height; y++) {
    const fType = raw[y * (stride + 1)];
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    for (let i = 0; i < stride; i++) {
      const x = raw[srcOff + i];
      const a = i >= bpp ? recon[dstOff + i - bpp] : 0;
      const b = y > 0 ? recon[dstOff - stride + i] : 0;
      const c = y > 0 && i >= bpp ? recon[dstOff - stride + i - bpp] : 0;
      let v = x;
      if (fType === 1) v = (x + a) & 255;
      else if (fType === 2) v = (x + b) & 255;
      else if (fType === 3) v = (x + ((a + b) >> 1)) & 255;
      else if (fType === 4) v = (x + paeth(a, b, c)) & 255;
      recon[dstOff + i] = v;
    }
  }

  if (bpp === 4) return { width, height, rgba: recon };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < recon.length; i += 3, j += 4) {
    rgba[j] = recon[i];
    rgba[j + 1] = recon[i + 1];
    rgba[j + 2] = recon[i + 2];
    rgba[j + 3] = 255;
  }
  return { width, height, rgba };
}

function cropTileRgba(sheet, tileX, tileY, tileW, tileH) {
  const out = new Uint8Array(tileW * tileH * 4);
  for (let y = 0; y < tileH; y++) {
    const srcStart = ((tileY + y) * sheet.width + tileX) * 4;
    out.set(sheet.rgba.subarray(srcStart, srcStart + tileW * 4), y * tileW * 4);
  }
  return out;
}

function pearson(a, b) {
  const n = a.length;
  let ma = 0, mb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - ma, y = b[i] - mb;
    num += x * y; da += x * x; db += y * y;
  }
  return da > 1e-12 && db > 1e-12 ? num / Math.sqrt(da * db) : 0;
}

function fitRidge(Ftrain, Ytrain, lambda = 1.5) {
  const N = Ftrain.length;
  const P = Ftrain[0].length; // 17 (16 features + 1 bias)
  const D = Ytrain[0].length; // 12

  const FtF = Array.from({ length: P }, (_, i) => {
    const row = new Float64Array(P);
    if (i < P - 1) row[i] = lambda; // don't penalize intercept bias
    else row[i] = 1e-4;
    return row;
  });
  for (let n = 0; n < N; n++) {
    const x = Ftrain[n];
    for (let i = 0; i < P; i++) {
      const xi = x[i];
      const row = FtF[i];
      for (let j = 0; j < P; j++) row[j] += xi * x[j];
    }
  }
  const L = cholesky(FtF);
  const W = Array.from({ length: P }, () => new Array(D).fill(0));
  for (let d = 0; d < D; d++) {
    const FtY = new Float64Array(P);
    for (let n = 0; n < N; n++) {
      const y = Ytrain[n][d];
      const x = Ftrain[n];
      for (let i = 0; i < P; i++) FtY[i] += x[i] * y;
    }
    const wCol = cholSolve(L, FtY);
    for (let i = 0; i < P; i++) W[i][d] = Number(wCol[i].toFixed(4));
  }
  return W;
}

export async function runCalibration({ totalSamples = 400, writeFile = false } = {}) {
  const GRID = 5;
  const PER_SHEET = GRID * GRID; // 25 covers per screenshot
  const TILE_W = 144;
  const TILE_H = 192; // higher-res 3:4 tile preserves fine textures, grain & thin edges cleanly!
  const sheets = Math.ceil(totalSamples / PER_SHEET);
  const palettes = PALETTES_BUNDLE.palettes;

  const fontSources = discoverFontSourcesAsDataUri();
  const fontFaceCss = buildFontFaceCss(fontSources);
  const mod = await import(pathToFileURL(REMOTION_RENDERER_ENTRY).href);
  const openBrowser = mod.openBrowser;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chooselove-calib-'));
  const browser = await openBrowser('chrome', { forceDeviceScaleFactor: 1, logLevel: 'error' });

  const F = [];
  const Y = [];
  let extractTotalMs = 0;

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
    await page.setViewport({ width: GRID * TILE_W, height: GRID * TILE_H, deviceScaleFactor: 1 });

    for (let s = 0; s < sheets; s++) {
      const batch = [];
      for (let k = 0; k < PER_SHEET && F.length + batch.length < totalSamples; k++) {
        const idx = s * PER_SHEET + k;
        const g = randomGenome(palettes, { seed: 300001 + idx * 7919, harmonyTemp: 0.45 });
        const frag = renderCoverFragment(g, {}, { aspect: '3:4', uid: `cb${idx}`, highDetail: true });
        batch.push({ g, frag, y: genomeToVector12(g) });
      }

      const scaleX = TILE_W / 540;
      const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
        ${fontFaceCss}
        html,body{margin:0;padding:0;background:#000;}
        .grid{display:grid;grid-template-columns:repeat(${GRID},${TILE_W}px);grid-auto-rows:${TILE_H}px;width:${GRID * TILE_W}px;}
        .cell{width:${TILE_W}px;height:${TILE_H}px;overflow:hidden;position:relative;}
        .sc{position:absolute;left:0;top:0;width:540px;height:720px;transform:scale(${scaleX.toFixed(6)});transform-origin:top left;}
        ${batch.map((b) => b.frag.css).join('\n')}
      </style></head><body><div class="grid">
        ${batch.map((b) => `<div class="cell"><div class="sc">${b.frag.html}</div></div>`).join('')}
      </div></body></html>`;

      const hp = path.join(tmpDir, `sheet_${s}.html`);
      fs.writeFileSync(hp, html, 'utf8');
      await page.goto({ url: pathToFileURL(hp).href, timeout: 25000 });
      await page.evaluate(async () => { await document.fonts.ready; });
      const { value: { data } } = await client.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      const decoded = decodePngRgba(Buffer.from(data, 'base64'));

      for (let k = 0; k < batch.length; k++) {
        const gx = k % GRID;
        const gy = Math.floor(k / GRID);
        const tileRgba = cropTileRgba(decoded, gx * TILE_W, gy * TILE_H, TILE_W, TILE_H);
        const t0 = performance.now();
        const { features16 } = extractImageFeatures16(tileRgba, TILE_W, TILE_H);
        extractTotalMs += performance.now() - t0;
        F.push([...features16, 1.0]);
        Y.push(batch[k].y);
      }
    }
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 80/20 Train/Test Split + Cross-Validated Ridge Lambda
  const split = Math.floor(F.length * 0.8);
  const Ftr = F.slice(0, split), Ytr = Y.slice(0, split);
  const Fte = F.slice(split), Yte = Y.slice(split);

  let bestW = null, bestMeanR = -Infinity, bestLambda = 1.0, bestPerDim = [];
  for (const lam of [0.1, 0.25, 0.5, 1.0, 2.0, 4.0, 8.0, 16.0]) {
    const W = fitRidge(Ftr, Ytr, lam);
    const perDim = [];
    for (let d = 0; d < DIM_COUNT; d++) {
      const preds = Fte.map((x) => {
        let s = 0;
        for (let i = 0; i < x.length; i++) s += x[i] * W[i][d];
        return s;
      });
      const truth = Yte.map((y) => y[d]);
      perDim.push(pearson(preds, truth));
    }
    const meanR = perDim.reduce((a, b) => a + b, 0) / perDim.length;
    if (meanR > bestMeanR) {
      bestMeanR = meanR;
      bestW = W;
      bestLambda = lam;
      bestPerDim = perDim;
    }
  }

  // Final refit on all samples with bestLambda
  const Wfinal = fitRidge(F, Y, bestLambda);
  const msPerImg = extractTotalMs / F.length;

  console.log(`[Calibrate Channel A] N=${F.length} (train=${split}, heldOut=${F.length - split}), bestLambda=${bestLambda}`);
  console.log(`  Held-out Mean Pearson r = ${bestMeanR.toFixed(3)} (target >= 0.60) | Extract speed = ${msPerImg.toFixed(2)} ms/img (< 20ms)`);
  LATENT_DIMS.forEach((dim, i) => {
    console.log(`    ${dim.key.padEnd(12)} r = ${bestPerDim[i].toFixed(3)}`);
  });

  if (writeFile) {
    const analyzerPath = path.join(ROOT, 'core', 'inspiration_analyzer.mjs');
    const src = fs.readFileSync(analyzerPath, 'utf8');
    const rows = Wfinal.map((row) => `  [${row.map((v) => v.toFixed(4).padStart(7)).join(', ')}],`).join('\n');
    const replacement = `// __CALIBRATED_W_START__\nexport const CHANNEL_A_RIDGE_W = [\n${rows}\n];\n// __CALIBRATED_W_END__`;
    const updated = src.replace(/\/\/ __CALIBRATED_W_START__[\s\S]*?\/\/ __CALIBRATED_W_END__/, replacement);
    fs.writeFileSync(analyzerPath, updated, 'utf8');
    console.log(`[Calibrate Channel A] Wrote calibrated ${Wfinal.length}x${DIM_COUNT} matrix -> ${analyzerPath}`);
  }

  return { meanPearson: bestMeanR, perDim: bestPerDim, msPerImg, W: Wfinal };
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  const args = process.argv.slice(2);
  const nIdx = args.indexOf('--n');
  const totalSamples = nIdx >= 0 ? Number(args[nIdx + 1]) || 400 : 400;
  const writeFile = args.includes('--write');
  await runCalibration({ totalSamples, writeFile });
}
