/**
 * ChooseLove v1.0 Channel A: Local Inspiration Blind TrueSkill + 16-Feature OKLab/Sobel Mood Analyzer
 * (core/inspiration_analyzer.mjs)
 *
 * Pure ES Module (0 DOM, 0 upload, 0 pixel copying — 100% copyright-safe, < 5ms per image):
 *  - Bayesian TrueSkill pairwise ranker for user's local inspiration folder images
 *  - Pure-math 96x96 OKLab/OKLCH + Sobel + Laplacian visual feature extractor (all 12 dimensions, A5!):
 *      symmetry, geometric, organic, tactile, tech, retro, eastern + minimalism/warmth/saturation/darkness/drama
 *  - Self-calibrated 17x12 Ridge Regression projection matrix W = (F^T F + lambda I)^(-1) F^T Y
 *  - Vibrant 6-Slot Semantic Mood Palette Extractor
 *  - Recommended prior injection strength = 0.30 (accounting for photo-vs-vector domain gap)
 */

import { rgbToOklch, rgbToHex, oklchToHex } from './color_engine.mjs';
import { DIM_COUNT } from './genome.mjs';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const sigmoid = (z) => 1 / (1 + Math.exp(-clamp(z, -24, 24)));

// Fast 256-entry sRGB -> linear LUT for < 3ms 96x96 OKLab extraction
const SRGB_LIN_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_LIN_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/* =========================================================================
 * 1. TrueSkill-Style Bayesian Pairwise Ranker for Local Inspiration Images
 * ========================================================================= */
export function createInspirationRanker(items = []) {
  return {
    rounds: 0,
    items: items.map((item, idx) => ({
      id: item.id || `img_${idx}`,
      name: item.name || `Image ${idx + 1}`,
      url: item.url || '',
      mu: Number(item.mu ?? 25.0),
      sigma: Number(item.sigma ?? 8.333),
      wins: Number(item.wins ?? 0),
      matches: Number(item.matches ?? 0),
      mood: item.mood || null,
    })),
  };
}

export function pickInspirationDuel(ranker) {
  const n = ranker.items.length;
  if (n < 2) return null;
  let bestPair = [ranker.items[0], ranker.items[1]];
  let bestScore = -Infinity;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = ranker.items[i];
      const b = ranker.items[j];
      const c2 = 2 * 4.167 * 4.167 + a.sigma * a.sigma + b.sigma * b.sigma;
      const closeness = Math.exp(-Math.pow(a.mu - b.mu, 2) / (2 * c2));
      const uncertainty = (a.sigma + b.sigma) * 0.5;
      const freshness = 1 / (1 + 0.35 * (a.matches + b.matches));
      const score = closeness * (0.45 + uncertainty * 0.14) * freshness;
      if (score > bestScore) {
        bestScore = score;
        bestPair = [a, b];
      }
    }
  }
  return { left: bestPair[0], right: bestPair[1] };
}

export function recordInspirationPick(ranker, winnerId, loserId) {
  const win = ranker.items.find((x) => x.id === winnerId);
  const lose = ranker.items.find((x) => x.id === loserId);
  if (!win || !lose || win.id === lose.id) return ranker;

  const beta = 4.167;
  const c = Math.sqrt(2 * beta * beta + win.sigma * win.sigma + lose.sigma * lose.sigma);
  const t = (win.mu - lose.mu) / c;
  const pdf = Math.exp(-0.5 * t * t) / Math.sqrt(2 * Math.PI);
  const cdf = 1 / (1 + Math.exp(-1.702 * t));
  const v = pdf / Math.max(1e-6, cdf);
  const w = v * (v + t);

  const winVar = win.sigma * win.sigma;
  const loseVar = lose.sigma * lose.sigma;

  win.mu += (winVar / c) * v;
  lose.mu -= (loseVar / c) * v;
  win.sigma = Math.max(1.2, Math.sqrt(Math.max(1.4, winVar * (1 - (winVar / (c * c)) * w))));
  lose.sigma = Math.max(1.2, Math.sqrt(Math.max(1.4, loseVar * (1 - (loseVar / (c * c)) * w))));

  win.wins += 1;
  win.matches += 1;
  lose.matches += 1;
  ranker.rounds += 1;
  return ranker;
}

export function getInspirationLeaderboard(ranker) {
  return [...ranker.items]
    .map((item) => ({ ...item, conservativeScore: Number((item.mu - 2 * item.sigma).toFixed(2)) }))
    .sort((a, b) => b.conservativeScore - a.conservativeScore);
}

/* =========================================================================
 * 2. 96x96 Pure-Math OKLab / Sobel / Laplacian 16-Feature Extractor (A5)
 * ========================================================================= */
function pearsonMirror(arr, W, H) {
  const half = W >> 1;
  let sumA = 0, sumB = 0;
  const n = H * half;
  if (n <= 1) return 0;
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < half; x++) {
      sumA += arr[row + x];
      sumB += arr[row + (W - 1 - x)];
    }
  }
  const mA = sumA / n;
  const mB = sumB / n;
  let num = 0, dA = 0, dB = 0;
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < half; x++) {
      const a = arr[row + x] - mA;
      const b = arr[row + (W - 1 - x)] - mB;
      num += a * b;
      dA += a * a;
      dB += b * b;
    }
  }
  const denom = Math.sqrt(dA * dB);
  return denom > 1e-9 ? num / denom : 1.0; // flat uniform canvas is perfectly symmetric
}

/**
 * Extracts 16 low-level perceptual OKLab/Sobel/Laplacian features on a 96x96 resampled grid in < 5ms.
 */
export function extractImageFeatures16(rgba, width, height) {
  const W = 96;
  const H = 96;
  const N = W * H;

  const Larr = new Float32Array(N);
  const Carr = new Float32Array(N);
  const Harr = new Float32Array(N);
  const bArr = new Float32Array(N);
  const aArr = new Float32Array(N);

  let lSum = 0, lSqSum = 0, cSum = 0, warmSum = 0, warmW = 1e-4;
  let darkCount = 0, deepDarkCount = 0, neonCount = 0, vermilionCount = 0;
  let neutralBSum = 0, neutralCount = 0;
  const hueBins = new Float32Array(12);
  let hueTotal = 0;

  // Fast bilinear/nearest 96x96 downsample into OKLab/OKLCH
  const sxStep = width / W;
  const syStep = height / H;
  for (let y = 0; y < H; y++) {
    const sy = Math.min(height - 1, Math.floor((y + 0.5) * syStep));
    const sRow = sy * width;
    const dRow = y * W;
    for (let x = 0; x < W; x++) {
      const sx = Math.min(width - 1, Math.floor((x + 0.5) * sxStep));
      const idx = (sRow + sx) * 4;
      const lr = SRGB_LIN_LUT[rgba[idx]];
      const lg = SRGB_LIN_LUT[rgba[idx + 1]];
      const lb = SRGB_LIN_LUT[rgba[idx + 2]];

      const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
      const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
      const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

      const L = clamp(0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 0, 1);
      const oa = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
      const ob = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
      const C = Math.hypot(oa, ob);
      let h = (Math.atan2(ob, oa) * 180) / Math.PI;
      if (h < 0) h += 360;

      const p = dRow + x;
      Larr[p] = L;
      Carr[p] = C;
      Harr[p] = h;
      aArr[p] = oa;
      bArr[p] = ob;

      lSum += L;
      lSqSum += L * L;
      cSum += C;
      const rad = ((h - 45) * Math.PI) / 180;
      const ww = 0.15 + C * 3.5;
      warmSum += Math.cos(rad) * ww;
      warmW += ww;

      if (L < 0.42) darkCount += 1;
      if (L < 0.30) deepDarkCount += 1;
      if (C > 0.15 && L > 0.60 && h >= 140 && h <= 330) neonCount += 1;
      if (C > 0.12 && h >= 20 && h <= 45) vermilionCount += 1;
      if (C < 0.04) {
        neutralBSum += ob;
        neutralCount += 1;
      } else {
        hueBins[Math.min(11, Math.floor(h / 30))] += C;
        hueTotal += C;
      }
    }
  }

  // Sobel gradients (Gx, Gy, mag, angle) & 4-neighbor Laplacian on Larr
  const magArr = new Float32Array(N);
  const lapArr = new Float32Array(N);
  const angArr = new Float32Array(N);
  let magSum = 0;
  let totalLapEnergy = 1e-8;

  for (let y = 1; y < H - 1; y++) {
    const r0 = (y - 1) * W;
    const r1 = y * W;
    const r2 = (y + 1) * W;
    for (let x = 1; x < W - 1; x++) {
      const p = r1 + x;
      const gx =
        -Larr[r0 + x - 1] + Larr[r0 + x + 1] -
        2 * Larr[r1 + x - 1] + 2 * Larr[r1 + x + 1] -
        Larr[r2 + x - 1] + Larr[r2 + x + 1];
      const gy =
        -Larr[r0 + x - 1] - 2 * Larr[r0 + x] - Larr[r0 + x + 1] +
        Larr[r2 + x - 1] + 2 * Larr[r2 + x] + Larr[r2 + x + 1];
      const mag = Math.hypot(gx, gy);
      magArr[p] = mag;
      magSum += mag;
      let deg = (Math.atan2(gy, gx) * 180) / Math.PI;
      if (deg < 0) deg += 180;
      angArr[p] = deg;

      const lap = Math.abs(
        4 * Larr[p] - Larr[r0 + x] - Larr[r2 + x] - Larr[r1 + x - 1] - Larr[r1 + x + 1]
      );
      lapArr[p] = lap;
      totalLapEnergy += lap * lap;
    }
  }

  // Percentiles via compact sampled sort (fast < 0.2ms!)
  const sampleStep = 4;
  const magSamp = [];
  const lSamp = [];
  const cSamp = [];
  for (let i = 0; i < N; i += sampleStep) {
    magSamp.push(magArr[i]);
    lSamp.push(Larr[i]);
    cSamp.push(Carr[i]);
  }
  magSamp.sort((a, b) => a - b);
  lSamp.sort((a, b) => a - b);
  cSamp.sort((a, b) => a - b);

  const p40Mag = magSamp[Math.floor(magSamp.length * 0.40)] || 0;
  const p80Mag = Math.max(0.04, magSamp[Math.floor(magSamp.length * 0.80)] || 0.04);
  const lP2 = lSamp[Math.floor(lSamp.length * 0.02)] || 0;
  const maxC = cSamp[Math.floor(cSamp.length * 0.95)] || 0;

  // Strong-edge orientation histogram (16 bins over 0..180 deg) + axis-aligned energy ratio R + flat tactile T
  const oriBins = new Float64Array(16);
  let strongEnergy = 1e-8;
  let axisAlignedEnergy = 0;
  let flatLapEnergy = 0;

  for (let y = 1; y < H - 1; y++) {
    const row = y * W;
    for (let x = 1; x < W - 1; x++) {
      const p = row + x;
      const mag = magArr[p];
      if (mag <= p40Mag) {
        flatLapEnergy += lapArr[p] * lapArr[p];
      }
      if (mag >= p80Mag) {
        const ang = angArr[p];
        const bin = Math.min(15, Math.floor((ang / 180) * 16));
        oriBins[bin] += mag;
        strongEnergy += mag;
        // 0 deg / 90 deg / 180 deg +/- 10 deg
        const near0 = ang <= 10 || ang >= 170;
        const near90 = Math.abs(ang - 90) <= 10;
        if (near0 || near90) axisAlignedEnergy += mag;
      }
    }
  }

  const R = axisAlignedEnergy / strongEnergy;
  let hOri = 0;
  for (let b = 0; b < 16; b++) {
    const prob = oriBins[b] / strongEnergy;
    if (prob > 1e-9) hOri -= prob * Math.log(prob);
  }
  const hThetaNorm = hOri / Math.log(16);

  let hHue = 0;
  if (hueTotal > 1e-6) {
    for (let b = 0; b < 12; b++) {
      const prob = hueBins[b] / hueTotal;
      if (prob > 1e-9) hHue -= prob * Math.log(prob);
    }
  }
  const hueEntropy = hHue / Math.log(12);

  // Core + all 7 A5 explicit visual dimensions
  const avgL = lSum / N;
  const lStd = Math.sqrt(Math.max(0, lSqSum / N - avgL * avgL));
  const avgC = cSum / N;
  const warmth = clamp(warmSum / warmW, -1, 1);
  const darknessRatio = darkCount / N;
  const complexity = clamp((magSum / N) * 2.2, 0, 1);
  const whitespace = 1 - complexity;

  // A5 Exact Formulas:
  const symL = pearsonMirror(Larr, W, H);
  const symG = pearsonMirror(magArr, W, H);
  const symmetry = 2 * clamp(0.5 * (symL + symG), 0, 1) - 1;
  const geometric = clamp((R - 0.22) / 0.35, 0, 1) * 2 - 1;
  const organic = Math.tanh(2 * (hThetaNorm - 0.75) - 1.5 * (R - 0.22));
  const T = flatLapEnergy / totalLapEnergy;
  const tactile = Math.tanh(6 * T - 1);
  const darkShare = deepDarkCount / N;
  const neonShare = neonCount / N;
  const tech = Math.tanh(40 * darkShare * neonShare * (1 + R)) * 2 - 1;
  const neutralB = neutralCount > 20 ? neutralBSum / neutralCount : 0;
  const retroRaw = neutralB * 18 + (lP2 - 0.08) * 3.5 + 0.5 * tactile;
  const retro = sigmoid(retroRaw) * 2 - 1;
  const vermilionShare = vermilionCount / N;
  const sealBonus = vermilionShare >= 0.002 && vermilionShare <= 0.03 ? 0.3 : 0;
  const easternRaw = 0.4 * whitespace + 0.3 * clamp(1 - avgC / 0.1, -1, 1) + 0.3 * (neutralB > 0.01 ? 1 : 0) + sealBonus;
  const eastern = clamp(easternRaw * 2 - 0.85, -1, 1);

  // Additional high-SNR visual descriptors (border bgL, vertical vs horizontal edges, flat area,
  // warm paper share, color dominance, top/bottom asymmetry, dark-vivid tech contrast) — still < 3ms!
  let borderLSum = 0, borderCSum = 0, borderCount = 0;
  let warmPaperCount = 0, highSatCount = 0, mutedCount = 0, midDarkCount = 0;
  let coolBlueCount = 0, warmHueCount = 0;
  let topLSum = 0, botLSum = 0;
  let horizEdge = 0, vertEdge = 0, diagEdge = 0;
  let flatCount = 0;
  const quantCounts = new Map();

  for (let y = 0; y < H; y++) {
    const row = y * W;
    const isBorderY = y < 5 || y >= H - 5;
    for (let x = 0; x < W; x++) {
      const p = row + x;
      const L = Larr[p], C = Carr[p], h = Harr[p], ob = bArr[p];
      if (isBorderY || x < 5 || x >= W - 5) {
        borderLSum += L;
        borderCSum += C;
        borderCount += 1;
      }
      if (y < (H >> 1)) topLSum += L;
      else botLSum += L;
      if (L > 0.78 && C < 0.065 && ob > 0.005) warmPaperCount += 1;
      if (C > 0.14) highSatCount += 1;
      if (C >= 0.025 && C <= 0.09) mutedCount += 1;
      if (L >= 0.18 && L <= 0.42) midDarkCount += 1;
      if (C > 0.04 && h >= 180 && h <= 290) coolBlueCount += 1;
      if (C > 0.04 && (h <= 95 || h >= 330)) warmHueCount += 1;
      if (magArr[p] < 0.045) flatCount += 1;
      // 6x4x3 coarse color dominance histogram
      const qk = (Math.min(5, (L * 6) | 0) << 5) | (Math.min(3, (C * 14) | 0) << 3) | Math.min(7, (h / 45) | 0);
      quantCounts.set(qk, (quantCounts.get(qk) || 0) + 1);
    }
  }
  for (let y = 1; y < H - 1; y++) {
    const row = y * W;
    for (let x = 1; x < W - 1; x++) {
      const p = row + x;
      const m = magArr[p];
      if (m < p80Mag) continue;
      const ang = angArr[p];
      if (ang <= 15 || ang >= 165) vertEdge += m; // vertical stroke -> horizontal gradient
      else if (Math.abs(ang - 90) <= 15) horizEdge += m; // horizontal stroke -> vertical gradient
      else diagEdge += m;
    }
  }
  const qVals = [...quantCounts.values()].sort((a, b) => b - a);
  const top1ColorShare = (qVals[0] || 0) / N;
  const top2ColorShare = ((qVals[0] || 0) + (qVals[1] || 0)) / N;
  const borderL = borderLSum / Math.max(1, borderCount);
  const borderC = borderCSum / Math.max(1, borderCount);
  const flatShare = flatCount / N;
  const warmPaperShare = warmPaperCount / N;
  const highSatShare = highSatCount / N;
  const mutedShare = mutedCount / N;
  const vertToHoriz = (vertEdge - horizEdge) / (vertEdge + horizEdge + 1e-6);
  const diagRatio = diagEdge / (vertEdge + horizEdge + diagEdge + 1e-6);
  const coolWarmDiff = (warmHueCount - coolBlueCount) / N;
  const topBotDiff = (topLSum - botLSum) / (N * 0.5);
  const edgeSharpness = (magSamp[Math.floor(magSamp.length * 0.96)] || 0) / ((magSamp[Math.floor(magSamp.length * 0.50)] || 0) + 0.02);

  // 3x3 Spatial Pyramid (mean L, C, mag, lap per cell = 36 features) + 8-bin hue + 4-bin L + OKLab stats
  const cellL = new Float64Array(9);
  const cellC = new Float64Array(9);
  const cellM = new Float64Array(9);
  const cellLap = new Float64Array(9);
  const cellCnt = new Float64Array(9);
  const hue8 = new Float64Array(8);
  const l4 = new Float64Array(4);
  let meanA = 0, meanB = 0;
  let borderA = 0, borderB = 0, centerL = 0, centerC = 0, centerA = 0, centerB = 0, centerCnt = 0;

  for (let y = 0; y < H; y++) {
    const cy = Math.min(2, ((y * 3) / H) | 0);
    const row = y * W;
    const isBorderY = y < 6 || y >= H - 6;
    const isCenterY = y >= 24 && y < 72;
    for (let x = 0; x < W; x++) {
      const cx = Math.min(2, ((x * 3) / W) | 0);
      const cell = cy * 3 + cx;
      const p = row + x;
      const L = Larr[p], C = Carr[p], oa = aArr[p], ob = bArr[p], h = Harr[p];
      cellL[cell] += L;
      cellC[cell] += C;
      cellM[cell] += magArr[p];
      cellLap[cell] += lapArr[p];
      cellCnt[cell] += 1;

      meanA += oa;
      meanB += ob;
      l4[Math.min(3, (L * 4) | 0)] += 1;
      if (C > 0.03) hue8[Math.min(7, (h / 45) | 0)] += C;

      if (isBorderY || x < 6 || x >= W - 6) {
        borderA += oa;
        borderB += ob;
      }
      if (isCenterY && x >= 24 && x < 72) {
        centerL += L; centerC += C; centerA += oa; centerB += ob; centerCnt += 1;
      }
    }
  }
  const p50C = cSamp[Math.floor(cSamp.length * 0.50)] || 0;
  const p75C = cSamp[Math.floor(cSamp.length * 0.75)] || 0;
  const p90C = cSamp[Math.floor(cSamp.length * 0.90)] || 0;
  const p50L = lSamp[Math.floor(lSamp.length * 0.50)] || 0;
  const p90L = lSamp[Math.floor(lSamp.length * 0.90)] || 0;
  const p10L = lSamp[Math.floor(lSamp.length * 0.10)] || 0;
  const bcSafe = Math.max(1, borderCount);
  const ccSafe = Math.max(1, centerCnt);

  const features16 = [
    whitespace,
    warmth,
    avgC,
    maxC,
    avgL,
    darknessRatio,
    complexity,
    lStd,
    symmetry,
    geometric,
    organic,
    tactile,
    tech,
    retro,
    eastern,
    hueEntropy,
    // Extended high-SNR descriptors
    borderL,
    borderC,
    flatShare,
    warmPaperShare,
    highSatShare,
    mutedShare,
    top1ColorShare,
    top2ColorShare,
    vertToHoriz,
    diagRatio,
    coolWarmDiff,
    clamp(edgeSharpness * 0.1, 0, 2),
    topBotDiff,
    midDarkCount / N,
    // Global & border/center OKLab + quantiles
    meanA / N,
    meanB / N,
    borderA / bcSafe,
    borderB / bcSafe,
    centerL / ccSafe,
    centerC / ccSafe,
    centerA / ccSafe,
    centerB / ccSafe,
    p50C, p75C, p90C,
    p10L, p50L, p90L,
    l4[0] / N, l4[1] / N, l4[2] / N, l4[3] / N,
    ...Array.from(hue8, (v) => v / (N * 0.05 + 1e-6)),
    // 3x3 Spatial Pyramid (L, C, mag, lap)
    ...Array.from(cellL, (v, i) => v / Math.max(1, cellCnt[i])),
    ...Array.from(cellC, (v, i) => v / Math.max(1, cellCnt[i])),
    ...Array.from(cellM, (v, i) => v / Math.max(1, cellCnt[i])),
    ...Array.from(cellLap, (v, i) => v / Math.max(1, cellCnt[i])),
  ];

  return {
    features16,
    metrics: {
      avgLightness: Number(avgL.toFixed(3)),
      avgChroma: Number(avgC.toFixed(3)),
      warmth: Number(warmth.toFixed(3)),
      darknessRatio: Number(darknessRatio.toFixed(3)),
      whitespaceScore: Number(whitespace.toFixed(3)),
      complexity: Number(complexity.toFixed(3)),
      symmetry: Number(symmetry.toFixed(3)),
      geometric: Number(geometric.toFixed(3)),
      organic: Number(organic.toFixed(3)),
      tactile: Number(tactile.toFixed(3)),
      tech: Number(tech.toFixed(3)),
      retro: Number(retro.toFixed(3)),
      eastern: Number(eastern.toFixed(3)),
    },
  };
}

/* =========================================================================
 * 3. Self-Calibrated 17x12 Ridge Regression Matrix W (16 features + bias -> 12D latent)
 *    Updated offline via `node scripts/calibrate_channel_a.mjs` on real Chrome-rendered covers.
 * ========================================================================= */
// __CALIBRATED_W_START__
export const CHANNEL_A_RIDGE_W = [
  [ 0.0562,  0.0036, -0.1106,  0.0422,  0.0075, -0.0719, -0.0894,  0.1762, -0.0103, -0.0728,  0.0363,  0.0248],
  [ 0.0055,  0.2838, -0.0624,  0.0816,  0.0120, -0.0254,  0.0116,  0.0002, -0.0056,  0.0054,  0.0259, -0.0095],
  [ 0.1463, -0.0657,  0.1468, -0.4287, -0.2473,  0.0764, -0.2899,  0.0661,  0.0096, -0.0631, -0.2846,  0.0760],
  [-0.4909,  0.4141,  2.5821, -0.0496, -0.3765,  0.7280, -0.3408, -0.2074,  0.2336,  0.1080,  0.0705,  0.1696],
  [-0.0243, -0.0786,  0.0398, -0.1331,  0.0344,  0.0713, -0.1339, -0.0978, -0.0099, -0.0063, -0.0282,  0.0158],
  [ 0.0032, -0.1956,  0.2570,  0.2046, -0.1299,  0.2680, -0.3822,  0.2010, -0.0532, -0.0915, -0.2717,  0.0041],
  [-0.0562, -0.0035,  0.1101, -0.0412, -0.0068,  0.0713,  0.0903, -0.1762,  0.0110,  0.0736, -0.0352, -0.0246],
  [-0.3356,  0.3151,  0.0324, -0.0643,  0.9490,  0.1988, -1.4983, -0.0830,  0.0912, -0.6956,  0.0829,  0.6679],
  [-0.0728,  0.0360,  0.0573, -0.0090,  0.0580, -0.1396,  0.0548,  0.2591,  0.0459, -0.0177,  0.0312,  0.0246],
  [-0.1306,  0.0287,  0.0003, -0.1518,  0.2260, -0.1129,  0.0014,  0.0749, -0.0320, -0.1393,  0.1551,  0.0208],
  [-0.4646, -0.2066, -0.0567, -0.2750,  0.3545, -0.1396,  0.4723, -0.0863,  0.1422,  0.0687,  0.5879, -0.1908],
  [ 0.0376,  0.0925,  0.0432,  0.0302,  0.1679, -0.0597, -0.1826,  0.1231, -0.0009, -0.0395, -0.0657,  0.1295],
  [-0.0126, -0.0265,  0.0036,  0.0240, -0.0196,  0.0409, -0.0124, -0.0009,  0.0016, -0.0235,  0.0099,  0.0214],
  [-0.0393, -0.0120,  0.0047, -0.0665,  0.0057,  0.1292, -0.0897,  0.0262, -0.0178, -0.1838, -0.0301,  0.0738],
  [ 0.0211,  0.0757,  0.0427,  0.0672,  0.0547, -0.1020,  0.0588, -0.0194, -0.0104,  0.0757,  0.0297, -0.0537],
  [-0.0751,  0.1410,  0.1448, -0.0016,  0.0439,  0.0180,  0.0098, -0.0070,  0.0666,  0.0502,  0.0489, -0.0354],
  [ 0.0941,  0.3453,  0.2331, -0.6478, -0.2915, -0.1845,  0.0780,  0.2502,  0.1214, -0.0352,  0.1257,  0.0134],
  [-0.1866,  0.8493,  0.6633,  0.7383, -0.6528,  0.4345, -0.3108,  0.6713, -0.0586, -0.5191, -0.4524, -0.2496],
  [-0.0894,  0.1080,  0.0607, -0.0204, -0.0408, -0.1499, -0.0168, -0.0780, -0.1361,  0.1177, -0.3257, -0.1841],
  [-0.0094, -0.0524,  0.0241, -0.0434, -0.0246,  0.0678, -0.0489,  0.0342,  0.0005,  0.0010,  0.0166,  0.0265],
  [ 0.0768, -0.0283,  0.0634,  0.1928,  0.1866, -0.1419, -0.0018, -0.0890, -0.0631,  0.0133,  0.0464, -0.0514],
  [-0.0226, -0.0365, -0.0334,  0.0441, -0.0137,  0.0003,  0.0064,  0.0157,  0.0035, -0.0004, -0.0363,  0.0064],
  [-0.0617,  0.0129,  0.0018,  0.0481,  0.0135, -0.1043,  0.1771,  0.0852, -0.0480,  0.1048,  0.0015, -0.0553],
  [ 0.1694, -0.0262, -0.0563,  0.0585,  0.0427,  0.2111, -0.2306, -0.1406,  0.0078, -0.1384, -0.1251,  0.1490],
  [ 0.0375,  0.0137, -0.1009,  0.0816, -0.2236,  0.0257,  0.0180,  0.1925, -0.0289,  0.0489, -0.0725,  0.0435],
  [ 0.8103,  0.5769,  0.0584,  0.1046, -0.8047,  0.2845, -0.8445,  0.9365, -0.3563, -0.7613, -0.8994,  0.2454],
  [ 0.0348,  0.0500,  0.0124, -0.1106, -0.0139,  0.0234,  0.0191,  0.0047,  0.0034,  0.0130, -0.0225, -0.0262],
  [ 0.0115, -0.0406, -0.0308,  0.0781, -0.0610,  0.0903, -0.0240,  0.0623, -0.0193, -0.0786,  0.0712,  0.0552],
  [-0.0708,  0.3737, -0.0611, -0.3727, -0.6114, -0.4363,  0.5186,  0.0381, -0.0923,  0.3329,  0.3028,  0.0499],
  [-0.0652,  0.0283, -0.0197, -0.1168,  0.2095, -0.1016,  0.1263, -0.0502,  0.0007, -0.0945,  0.1063,  0.0659],
  [ 0.1909,  0.2156,  0.2929,  0.4176,  0.2101,  0.1935, -0.1833, -0.0681, -0.0129, -0.1795, -0.0274,  0.2986],
  [-0.1118, -0.4043,  0.0103,  0.3110,  0.3985, -0.4711,  0.5537, -0.1627,  0.3294,  0.1635,  0.0589, -0.3031],
  [-0.2852, -0.6287,  0.1874,  0.1692, -0.2040,  0.1226, -0.0056, -0.3157,  0.0472, -0.1472,  0.0392,  0.0697],
  [ 0.0523, -0.4338, -0.1102,  0.3525,  0.0585, -0.1790,  0.4187, -0.4342, -0.0235,  0.1964,  0.0460, -0.1576],
  [ 0.3404,  0.2928, -0.0376,  0.3351, -0.4571, -0.6586,  1.5944,  0.3052, -0.1020,  0.1112,  0.1832, -0.4990],
  [-0.4352, -0.0578,  0.1086, -0.1479, -1.0284,  0.2061,  0.3764, -0.7272,  0.5380,  0.5693,  0.0545, -0.1772],
  [ 0.3037,  1.2601,  0.2721,  0.4266,  0.0542,  0.1171, -0.4395,  0.3700, -0.4796, -0.4425, -0.1395,  0.0149],
  [-0.0463,  1.0873,  0.0274,  0.2589,  0.2769,  0.1962, -0.2589, -0.3924,  0.2574,  0.0144, -0.2394, -0.2738],
  [-0.8542,  0.3570,  0.0534,  0.3770,  1.0175, -0.6542,  0.6918, -0.5889,  0.2715,  0.7731,  0.8749, -0.2479],
  [-0.3487,  0.3442,  0.2133,  0.1840, -0.9862,  0.5905, -0.0824, -0.6719,  0.1924, -0.1857, -0.6525,  0.0163],
  [ 0.2303, -0.1545, -0.7555, -0.3871,  0.4193, -1.0548,  1.0046,  0.1677, -0.2431,  0.3333,  0.1758, -0.1844],
  [-0.1805,  0.0910,  0.1845, -0.3860,  0.0864,  0.4627, -0.8127,  0.4306, -0.0668, -0.2433, -0.1420,  0.4191],
  [ 0.0053, -0.1404, -0.0426, -0.1607, -0.0275,  0.3442, -0.4277,  0.3125,  0.0239, -0.1033, -0.1832,  0.2658],
  [ 0.0762, -0.0740, -0.3005,  0.1113,  0.0587, -0.5812,  0.9471, -0.4344,  0.0432,  0.5177,  0.1098, -0.5647],
  [ 0.0557,  0.0041,  0.1231, -0.6964, -0.0110,  0.0032,  0.0692, -0.0184,  0.0365,  0.0447,  0.0239,  0.0018],
  [ 0.0508,  0.0017, -0.0156, -0.0318, -0.0985,  0.0111,  0.0139, -0.0019, -0.0106,  0.0731,  0.0279, -0.0349],
  [-0.0764, -0.0163, -0.0805,  0.3560, -0.0697,  0.0028,  0.0083, -0.1027,  0.0454,  0.0134, -0.0601, -0.0270],
  [-0.0301,  0.0107, -0.0276,  0.3732,  0.1800, -0.0177, -0.0904,  0.1230, -0.0708, -0.1303,  0.0094,  0.0603],
  [ 0.0453,  0.0006, -0.0254,  0.0729,  0.1317, -0.0636,  0.0526,  0.0342, -0.0276,  0.0019,  0.0959,  0.0279],
  [ 0.0195, -0.0625, -0.0764,  0.0621,  0.1184, -0.0125, -0.0111,  0.0790, -0.0347, -0.0349,  0.1006,  0.0963],
  [ 0.0369, -0.0466, -0.0543,  0.0590,  0.1312,  0.0000,  0.0057,  0.0690, -0.0379, -0.0511,  0.1146,  0.0833],
  [ 0.0523, -0.0717, -0.0012,  0.1241,  0.1239, -0.0360,  0.0267,  0.0303, -0.0564, -0.0384,  0.1032,  0.0448],
  [ 0.0635, -0.0954, -0.0666,  0.1201,  0.1936, -0.0318,  0.0432, -0.0672, -0.0136, -0.0105,  0.1067,  0.0094],
  [ 0.0906, -0.0204, -0.0880, -0.0302,  0.1832, -0.0426,  0.1351, -0.0410, -0.0563, -0.0201,  0.0996, -0.0580],
  [ 0.0650, -0.1105, -0.0362,  0.1112,  0.1476, -0.0760,  0.1147, -0.0128, -0.0080,  0.0451,  0.0705, -0.0428],
  [ 0.0316, -0.0750, -0.0146,  0.1400,  0.1447, -0.0396,  0.0972,  0.0413, -0.0131,  0.0152,  0.1363,  0.0016],
  [-0.1652, -0.0891,  0.1147, -0.3959, -0.0002,  0.3939, -0.1159, -0.1971,  0.0108, -0.1271, -0.0504,  0.3579],
  [-0.1381, -0.6227,  0.2886,  0.3401,  0.7131, -0.0616,  0.0295,  0.0549,  0.1458, -0.2810,  0.6119, -0.0834],
  [ 0.1971, -0.0389, -0.2807, -0.3720, -0.2414,  0.8759, -0.8303,  0.0059,  0.0231, -0.0837, -0.9185, -0.0338],
  [ 0.1970,  0.0433,  0.0951, -0.0072,  0.1550, -0.3842, -0.4744, -0.0028, -0.3207, -0.3952, -0.1956,  0.0074],
  [-0.2754,  0.1166,  0.0782, -0.2616,  0.3189,  0.2525, -0.5795, -0.1593,  0.2985,  0.5803, -0.0679,  0.2256],
  [-0.0044, -0.1274,  0.0283, -0.1756, -0.3220, -0.1219,  0.0869, -0.2494, -0.1676,  0.0007, -0.0367, -0.2328],
  [-0.1743, -0.1198, -0.0940, -0.2796,  0.6325, -0.5535,  0.8223, -0.2567, -0.0342,  0.3046,  0.6784, -0.1462],
  [ 0.2688,  0.2271,  0.1604, -0.1953, -0.9589,  0.3239, -0.4533,  0.0876, -0.1906, -0.2559, -0.2242,  0.0487],
  [-0.1245, -0.0964, -0.0323,  0.1492,  0.0124, -0.0832,  0.3099, -0.1632,  0.1458,  0.2005, -0.0506, -0.0011],
  [-0.6106, -0.4142,  0.8144,  0.1909,  0.9354,  1.1652, -1.2707,  1.0797,  0.0671, -0.7505, -0.4661,  0.0825],
  [-0.2655,  0.1975,  0.1119, -0.1707,  0.8234, -1.9476,  0.4402, -1.0030, -0.1971,  1.1103,  0.0178, -0.3604],
  [ 0.8496,  0.2546,  0.1650, -1.1746, -2.1318,  0.8515,  0.7952,  0.1801, -0.4295,  0.1194, -0.0780, -0.5005],
  [ 0.4527,  0.4129,  0.2507,  0.9470, -0.9339, -0.2275,  0.8041, -0.1430, -0.1864,  0.4254,  0.8549, -0.0193],
  [ 0.0362, -0.7131,  0.4024, -0.7855, -1.8134,  1.6090, -0.5188,  0.2661,  0.0862, -0.8865, -1.1026,  0.4399],
  [ 0.0769, -0.0973, -0.4099, -1.2501,  0.0926,  0.9770, -1.9862, -0.3558,  0.4195, -1.0200, -1.4620,  0.9029],
  [ 1.0906, -0.2607,  0.1835,  0.1844, -0.3009, -0.8064, -0.8513, -0.3386,  0.0011,  0.5105, -0.6806, -0.0810],
  [ 0.1216,  0.1098,  0.4534, -1.1395,  0.8921,  0.0936, -1.5253,  1.0907,  0.5354, -1.3880, -0.5547,  0.6342],
  [-0.4342, -0.0805, -0.6501, -0.6598,  0.2111, -1.0276,  1.5036, -0.1812, -0.2103,  1.3115,  0.9103, -0.4139],
  [-0.3006, -0.3034, -0.1478,  0.1765,  0.3175, -0.0983, -0.6464, -0.1743, -0.1585,  0.0896, -0.1110,  0.2493],
  [ 0.1562, -0.0575, -0.2339,  0.0438,  0.0292,  0.3866, -0.1474,  0.1507, -0.0397,  0.0140, -0.0839, -0.0559],
  [ 0.1288, -0.0530, -0.1659,  0.0732, -0.6341,  0.9019, -0.4621,  0.2450, -0.2229, -0.8512,  0.0352,  0.1270],
  [-0.2109, -0.0777,  0.4016,  0.0802, -0.2572,  0.6057, -0.3550,  0.2876,  0.1563, -0.4170, -0.0214,  0.2471],
  [ 0.2350, -0.0774, -0.3325, -0.0212, -0.4103,  1.0823, -0.8742,  0.4079, -0.2031, -0.3907, -0.4105,  0.2279],
  [-0.0924,  0.0287,  0.1024,  0.1160,  0.0250,  0.0670, -0.5686, -0.0406,  0.2456, -0.7572, -0.1042,  0.3138],
  [ 0.1309, -0.0339,  0.0628, -0.1404, -0.2940, -0.0380,  0.0168,  0.2104, -0.2252,  0.3547, -0.3882,  0.0046],
  [-0.0785,  0.2337, -0.0923, -0.2283,  0.1072, -0.4493, -0.1535,  0.4157, -0.0263, -0.0192, -0.0479,  0.1127],
  [-0.0074,  0.0190, -0.0516, -0.0136, -0.0943,  0.3627,  0.0914,  0.0069,  0.0987,  0.2488,  0.1843, -0.1163],
  [ 0.0974,  0.7096,  0.5784, -0.8979, -1.7541,  1.0616,  0.9422, -0.1735,  0.4043, -0.8515, -0.1631, -0.5372],
  [-0.0566,  0.0815,  0.4703,  0.3359, -0.1604,  0.0335, -0.3687,  0.7072,  0.4384, -0.5933, -0.2077,  0.8216],
  [ 0.0950,  0.1277,  0.3190,  0.0851,  2.3873, -2.4660,  0.7487, -0.3280,  0.2559,  1.6529,  0.6201, -0.8517],
  [-0.0941, -0.1523, -0.8851,  0.2427, -0.0591,  0.3555, -0.9362, -0.6123, -0.2064, -0.4220, -0.1351,  0.2672],
  [-0.5286,  0.6412,  0.9141, -0.3178,  1.6395, -2.6637,  2.4553, -0.6720,  0.2435,  1.1351,  1.2076, -0.7074],
  [-0.4719, -0.0261,  0.0675, -0.8769,  0.4972, -1.1021,  2.4584, -0.8142,  0.0837,  2.2680,  0.1970, -1.2351],
  [-0.1257, -0.1035, -0.2043,  0.1435, -0.0442,  0.3182, -0.2302,  1.0996,  0.1101, -0.5063,  0.0754, -0.0625],
  [-0.1494, -0.6986,  0.0719,  0.3687, -0.5858,  0.1573,  0.8417, -1.9747,  0.3048, -0.1692,  0.0711, -0.3814],
  [ 0.0309,  0.0348, -0.2012,  0.4052,  0.9960, -0.3642, -0.4019,  0.3481, -0.2504, -0.3615,  0.3172,  0.0737],
  [-0.0137,  0.0881, -0.4978,  0.9869,  0.7459, -0.6094,  0.9092, -0.0586,  0.6244,  0.8361,  1.0844,  0.1751],
];
// __CALIBRATED_W_END__

export function predictVector12FromFeatures(features16) {
  const out = new Array(DIM_COUNT).fill(0);
  const f = [...features16, 1.0];
  for (let d = 0; d < DIM_COUNT; d++) {
    let s = 0;
    for (let i = 0; i < f.length; i++) {
      s += f[i] * (CHANNEL_A_RIDGE_W[i]?.[d] ?? 0);
    }
    out[d] = Number(clamp(s, -1, 1).toFixed(4));
  }
  return out;
}

/* =========================================================================
 * 4. Full Pixel Buffer Mood Analyzer (Vibrant 6 Slots + 16 Features + 12D Vector)
 * ========================================================================= */
export function analyzePixelBuffer(rgba, width, height) {
  const totalPixels = Math.max(1, width * height);
  const buckets = new Map();
  let sampleCount = 0;
  const stride = Math.max(1, Math.floor(Math.sqrt(totalPixels / 2500)));

  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const idx = (y * width + x) * 4;
      const a = rgba[idx + 3] ?? 255;
      if (a < 128) continue;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const ok = rgbToOklch(r, g, b);
      sampleCount += 1;

      const hBin = Math.floor((ok.H % 360) / 20);
      const lBin = Math.min(5, Math.floor(ok.L * 6));
      const cBin = Math.min(3, Math.floor(ok.C * 12));
      const key = `${hBin}:${lBin}:${cBin}`;
      let bk = buckets.get(key);
      if (!bk) {
        bk = { count: 0, r: 0, g: 0, b: 0, L: 0, C: 0, H: 0 };
        buckets.set(key, bk);
      }
      bk.count += 1;
      bk.r += r;
      bk.g += g;
      bk.b += b;
      bk.L += ok.L;
      bk.C += ok.C;
      bk.H += ok.H;
    }
  }

  const swatches = [...buckets.values()].map((bk) => ({
    hex: rgbToHex(bk.r / bk.count, bk.g / bk.count, bk.b / bk.count),
    L: bk.L / bk.count,
    C: bk.C / bk.count,
    H: bk.H / bk.count,
    population: bk.count / Math.max(1, sampleCount),
  }));

  const pickSlot = (targetL, targetC, fallbackL, fallbackC) => {
    let best = null;
    let bestScore = -Infinity;
    for (const sw of swatches) {
      const lDist = 1 - Math.abs(sw.L - targetL) * 1.65;
      const cDist = 1 - Math.abs(sw.C - targetC) * 4.2;
      const popBoost = Math.min(1, sw.population * 6) * 0.35;
      const score = lDist * 0.45 + cDist * 0.4 + popBoost;
      if (score > bestScore) {
        bestScore = score;
        best = sw;
      }
    }
    if (best) return best.hex;
    const baseHue = swatches[0]?.H ?? 210;
    return oklchToHex(fallbackL, fallbackC, baseHue);
  };

  const slots = {
    Vibrant: pickSlot(0.66, 0.22, 0.66, 0.20),
    DarkVibrant: pickSlot(0.32, 0.17, 0.32, 0.15),
    LightVibrant: pickSlot(0.84, 0.14, 0.84, 0.12),
    Muted: pickSlot(0.60, 0.06, 0.60, 0.05),
    DarkMuted: pickSlot(0.26, 0.04, 0.26, 0.04),
    LightMuted: pickSlot(0.90, 0.03, 0.90, 0.03),
  };

  const { features16, metrics } = extractImageFeatures16(rgba, width, height);
  const vector12 = predictVector12FromFeatures(features16);

  return {
    slots,
    palette: {
      id: `insp-${Math.round(metrics.avgLightness * 100)}-${Math.round(metrics.avgChroma * 1000)}`,
      n: '本地灵感语义色板',
      c: 'inspiration',
      hex: metrics.darknessRatio > 0.55
        ? [slots.DarkMuted, slots.Vibrant, slots.LightVibrant, slots.Muted, slots.LightMuted]
        : [slots.LightMuted, slots.Vibrant, slots.DarkVibrant, slots.LightVibrant, slots.DarkMuted],
    },
    metrics,
    features16,
    vector12,
  };
}

/**
 * Converts top-ranked analyzed inspiration images into a full 12D Bayesian prior vector + extracted palettes.
 * Default prior injection strength is 0.30 (A5 domain-gap calibration).
 */
export function buildPriorFromInspiration(rankedItems = []) {
  const valid = rankedItems.filter((x) => x.mood?.metrics).slice(0, 5);
  const prior = new Array(DIM_COUNT).fill(0);
  if (!valid.length) return { prior, palettes: [], defaultStrength: 0.3 };

  let totalW = 0;
  const palettes = [];
  valid.forEach((item, idx) => {
    const w = 1 / (idx + 1);
    totalW += w;
    const vec12 = item.mood.vector12 || (item.mood.features16 ? predictVector12FromFeatures(item.mood.features16) : null);
    if (vec12) {
      for (let d = 0; d < DIM_COUNT; d++) prior[d] += vec12[d] * w;
    } else {
      const m = item.mood.metrics;
      prior[0] += (m.whitespaceScore * 2 - 1) * w;
      prior[1] += m.warmth * w;
      prior[2] += clamp(m.avgChroma * 8 - 0.85, -1, 1) * w;
      prior[3] += clamp((0.52 - m.avgLightness) * 2.4, -1, 1) * w;
      prior[8] += clamp((m.complexity - 0.4) * 1.6, -1, 1) * w;
    }
    if (item.mood.palette) {
      palettes.push({
        ...item.mood.palette,
        id: `insp-${item.id}`,
        n: `灵感抽色 · ${item.name}`,
      });
    }
  });

  for (let i = 0; i < DIM_COUNT; i++) {
    prior[i] = Number(clamp(prior[i] / Math.max(1e-6, totalW), -1, 1).toFixed(3));
  }
  return { prior, palettes, defaultStrength: 0.3 };
}
