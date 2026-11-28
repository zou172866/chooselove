/**
 * ChooseLove v1.1 Unified Bayesian Aesthetic Evolution Brain (core/evolution.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies, < 3ms per round):
 *  1. Unified Multinomial-Logit / Plackett-Luce Top-1 Likelihood + Empty Option (both/neither)
 *     + Exact Schur-Complement Laplace MAP Refitting (zero ADF decay/clamping/floor hacks!)
 *  2. Hierarchical Sparse Categorical Residuals (archetype / skin / art / collection / font random effects)
 *  3. Multimodal RBF Prototype Kernel Features (up to K = 6 farthest-point taste centers)
 *  4. Exact 5-Point Gauss-Hermite BALD Active Information Gain + 35% Harmony-Filtered Random Floor
 *  5. Randomized Left/Right Placement + Learned Position Bias b_pos + Reaction-Time Weighting
 *  6. CUSUM Surprise Concept-Drift Detection + Adaptive lambda = 0.95 Time Discount + Exact Undo
 *  7. Dual-Track SIGGRAPH 1D Slider (Continuous Refine Jacobian PCA + Single-Gene Crossbreed) + 9-Frame PL
 *  8. P2 Davidson Tie Likelihood & 2x2 Quad (K = 4) Plackett-Luce Fast Blind-Pick Mode
 */

import {
  createMulberry32,
  blendPalettesOklch,
  mutatePaletteOklch,
  generatePolinePalette,
  hexToOklch,
  oklchToHex,
  normalizeHex,
} from './color_engine.mjs';
import { ALL_ARCHETYPES, ARCHETYPE_FAMILIES, getArchetype } from './archetypes/index.mjs';
import {
  isSynthArchetypeId,
  decodeSynthSpec,
  crossbreedSynthIds,
  mutateSynthId,
} from './layout_synthesizer.mjs';
import {
  isLayoutCatalogId,
  decodeLayoutCatalogId,
  crossbreedLayoutCatalogIds,
  mutateLayoutCatalogId,
  randomLayoutCatalogId,
} from './layout_catalog.mjs';
import { MATERIAL_SKINS, ANNOTATION_STYLES } from './rough_riso.mjs';
import { listArtLayers } from './generative_art.mjs';
import { FONT_PERSONALITIES, TYPO_MODES } from './typography.mjs';
import {
  DIM_COUNT,
  ART_PLACEMENTS,
  createGenome,
  randomGenome,
  genomeToVector12,
  genomeToVector12WithArch,
} from './genome.mjs';
import { evaluateHarmony, harmonyAcceptProb } from './harmony.mjs';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const sigmoid = (z) => 1 / (1 + Math.exp(-clamp(z, -30, 30)));

// Core feature indices:
//   0..11 : 12D latent vector x(g)
//   12    : constant 1.0 acceptance threshold bias b (0 for empty option)
//   13    : soft harmony score H(g) * 0.5 (explaining away Frankenstein clashes)
//   14    : left-slot indicator (1 for left in 1v1 duel, 0 otherwise) -> b_pos
//   15..  : K <= 6 RBF prototype basis values exp(-||x - c_k||^2 / (2 * ell^2))
const BASE_CORE_DIM = DIM_COUNT + 3; // 15
const IDX_BIAS = DIM_COUNT;          // 12
const IDX_HARMONY = DIM_COUNT + 1;   // 13
const IDX_POS = DIM_COUNT + 2;       // 14
const RBF_MAX = 6;
const RBF_ELL = 0.85;
const RBF_TWO_ELL2 = 2 * RBF_ELL * RBF_ELL;

// 5-Point Gauss-Hermite Quadrature Nodes & Normalized Weights (A2.2)
const GH_X = [-2.0201828705, -0.9585724646, 0, 0.9585724646, 2.0201828705];
const GH_W = [0.0199532421, 0.3936193232, 0.9453087205, 0.3936193232, 0.0199532421].map(
  (w) => w / Math.sqrt(Math.PI)
);

// Prior variances
const PRIOR_VAR_LATENT = 1.5625; // 1.25^2
const PRIOR_VAR_BIAS = 2.25;
const PRIOR_VAR_HARMONY = 1.0;
const PRIOR_VAR_POS = 1.0;
const PRIOR_VAR_RBF = 0.72;
const PRIOR_VAR_RES_TOPO = 0.30;
const PRIOR_VAR_RES_ARCH = 0.25;
const PRIOR_VAR_RES_OTHER = 0.08;

// CUSUM Drift Detection Parameters (A2.3)
const CUSUM_KAPPA = 0.1;
const CUSUM_THRESHOLD = 2.8;
const DRIFT_COOLDOWN_ROUNDS = 15;
const DRIFT_LAMBDA = 0.95;

// Max stored observation turns (keeps JSON compact ~20KB and refit < 1.5ms)
const MAX_OBSERVATIONS = 220;

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function sqDist12(a, b) {
  let s = 0;
  for (let i = 0; i < DIM_COUNT; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return s;
}

function identityMatrix(n, scale = 1) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? scale : 0))
  );
}

/** Cholesky decomposition L where M = L * L^T (Float64Array rows for speed) */
export function cholesky(M) {
  const n = M.length;
  const L = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    const Li = L[i];
    const Mi = M[i];
    for (let j = 0; j <= i; j++) {
      let sum = Mi[j];
      const Lj = L[j];
      for (let k = 0; k < j; k++) sum -= Li[k] * Lj[k];
      if (i === j) {
        Li[j] = Math.sqrt(Math.max(1e-10, sum));
      } else {
        Li[j] = sum / Lj[j];
      }
    }
  }
  return L;
}

/** Solve (L * L^T) x = b given lower-triangular Cholesky factor L */
export function cholSolve(L, b) {
  const n = L.length;
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = b[i];
    const Li = L[i];
    for (let k = 0; k < i; k++) s -= Li[k] * y[k];
    y[i] = s / Li[i];
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = y[i];
    for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k];
    x[i] = s / L[i][i];
  }
  return x;
}

/** Compute exact inverse (L * L^T)^{-1} */
export function cholInverse(L) {
  const n = L.length;
  const inv = Array.from({ length: n }, () => new Float64Array(n));
  const y = new Float64Array(n);
  for (let c = 0; c < n; c++) {
    for (let i = 0; i < n; i++) {
      let s = i === c ? 1 : 0;
      const Li = L[i];
      for (let k = 0; k < i; k++) s -= Li[k] * y[k];
      y[i] = s / Li[i];
    }
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i];
      for (let k = i + 1; k < n; k++) s -= L[k][i] * inv[k][c];
      inv[i][c] = s / L[i][i];
    }
  }
  return inv;
}

function randNormal(rng) {
  const u1 = Math.max(1e-10, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function binaryEntropy(p) {
  const q = clamp(p, 1e-12, 1 - 1e-12);
  return -(q * Math.log(q) + (1 - q) * Math.log(1 - q));
}

/**
 * Exact 5-point Gauss-Hermite BALD Mutual Information (in nats, A2.2).
 * Strictly approaches 0 as variance v -> 0.
 */
export function baldGH(mu, v) {
  if (v <= 1e-12) return 0;
  const s = Math.sqrt(2 * v);
  let pBar = 0;
  let eH = 0;
  for (let k = 0; k < 5; k++) {
    const p = sigmoid(mu + s * GH_X[k]);
    pBar += GH_W[k] * p;
    eH += GH_W[k] * binaryEntropy(p);
  }
  return Math.max(0, binaryEntropy(pBar) - eH);
}

/**
 * Reaction-time weighting from drift-diffusion decision theory (Part 3 #3):
 * Fast confident clicks receive up to 1.3x weight; hesitant clicks down to 0.6x.
 */
export function reactionTimeWeight(rtMs) {
  if (!Number.isFinite(rtMs) || rtMs <= 0) return 1.0;
  const sec = Math.max(0.15, rtMs / 1000);
  return clamp(1.3 - 0.3 * Math.log2(sec / 1.5), 0.6, 1.3);
}

/* =========================================================================
 * Feature Extraction Helpers (Core Dense + RBF + Sparse Categorical Keys)
 * ========================================================================= */
function residualPriorVar(key) {
  if (key.startsWith('topo:')) return PRIOR_VAR_RES_TOPO;
  if (key.startsWith('lzone:')) return 0.26;
  if (key.startsWith('lhead:')) return 0.22;
  if (key.startsWith('lframe:')) return 0.14;
  if (key.startsWith('lspace:')) return 0.12;
  if (key.startsWith('lchrome:')) return 0.10;
  if (key.startsWith('synth-part:')) return 0.22;
  if (key.startsWith('synth-surf:')) return 0.18;
  if (key.startsWith('synth-frame:')) return 0.15;
  return key.startsWith('arch:') ? PRIOR_VAR_RES_ARCH : PRIOR_VAR_RES_OTHER;
}

function genomeResidualKeysResolved(genome, resolvedArch) {
  const topo = resolvedArch?.topology || 'top-title';
  if (isLayoutCatalogId(genome.archetypeId)) {
    const s = resolvedArch?.layoutSpec || decodeLayoutCatalogId(genome.archetypeId);
    return [
      `topo:${topo}`,
      `skin:${genome.skinId}`,
      `art:${genome.artLayerId}`,
      `col:${genome.palette?.c || 'custom'}`,
      `font:${genome.fontId}`,
      `lzone:${s.zone}`,
      `lhead:${s.headline}`,
      `lframe:${s.frame}`,
      `lchrome:${s.chrome}`,
      `lspace:${s.space}`,
    ];
  }
  if (isSynthArchetypeId(genome.archetypeId)) {
    const s = resolvedArch?.synthSpec || decodeSynthSpec(genome.archetypeId);
    return [
      `topo:${topo}`,
      `skin:${genome.skinId}`,
      `art:${genome.artLayerId}`,
      `col:${genome.palette?.c || 'custom'}`,
      `font:${genome.fontId}`,
      `synth-part:${s.partition}`,
      `synth-surf:${s.surface}`,
      `synth-frame:${s.frame}`,
    ];
  }
  return [
    `arch:${genome.archetypeId}`,
    `topo:${topo}`,
    `skin:${genome.skinId}`,
    `art:${genome.artLayerId}`,
    `col:${genome.palette?.c || 'custom'}`,
    `font:${genome.fontId}`,
  ];
}

function genomeResidualKeysWithArch(genome, arch) {
  if (!genome) return [];
  const resolvedArch =
    arch &&
    typeof arch === 'object' &&
    !Array.isArray(arch) &&
    typeof arch.id === 'string' &&
    arch.id === genome.archetypeId &&
    arch.traits &&
    typeof arch.traits === 'object'
      ? arch
      : getArchetype(genome.archetypeId);
  return genomeResidualKeysResolved(genome, resolvedArch);
}

export function genomeResidualKeys(genome) {
  if (!genome) return [];
  return genomeResidualKeysResolved(genome, getArchetype(genome.archetypeId));
}

function summarizeItem(genome, posIndicator = 0) {
  if (!genome) return null; // Empty option \emptyset -> \phi(\emptyset) = 0
  const arch = getArchetype(genome.archetypeId);
  const x = genomeToVector12WithArch(genome, arch);
  const h = evaluateHarmony(genome).score * 0.5;
  return {
    x,
    h: Number(h.toFixed(4)),
    keys: genomeResidualKeysWithArch(genome, arch),
    grammar: arch?.grammar || 'G1',
    topology: arch?.topology || 'top-title',
    pos: posIndicator ? 1 : 0,
  };
}

function buildCoreVector(item, rbfCenters) {
  const K = rbfCenters.length;
  const out = new Float64Array(BASE_CORE_DIM + K);
  if (!item) return out; // Empty option -> all zeros
  const x = item.x;
  for (let i = 0; i < DIM_COUNT; i++) out[i] = x[i];
  out[IDX_BIAS] = 1.0;
  out[IDX_HARMONY] = item.h || 0;
  out[IDX_POS] = item.pos || 0;
  for (let k = 0; k < K; k++) {
    out[BASE_CORE_DIM + k] = Math.exp(-sqDist12(x, rbfCenters[k]) / RBF_TWO_ELL2);
  }
  return out;
}

function corePriorVars(K, priorSigma = 1.25) {
  const n = BASE_CORE_DIM + K;
  const pv = new Float64Array(n);
  const latVar = priorSigma * priorSigma;
  for (let i = 0; i < DIM_COUNT; i++) pv[i] = latVar;
  pv[IDX_BIAS] = PRIOR_VAR_BIAS;
  pv[IDX_HARMONY] = PRIOR_VAR_HARMONY;
  pv[IDX_POS] = PRIOR_VAR_POS;
  for (let k = 0; k < K; k++) pv[BASE_CORE_DIM + k] = PRIOR_VAR_RBF;
  return pv;
}

function coreWeightVector(profile) {
  const K = (profile.rbfCenters || []).length;
  const w = new Float64Array(BASE_CORE_DIM + K);
  for (let i = 0; i < DIM_COUNT; i++) w[i] = profile.weights?.[i] || 0;
  w[IDX_BIAS] = profile.bias || 0;
  w[IDX_HARMONY] = profile.harmonyWeight || 0;
  w[IDX_POS] = profile.posBias || 0;
  for (let k = 0; k < K; k++) w[BASE_CORE_DIM + k] = profile.rbfWeights?.[k] || 0;
  return w;
}

function ensureCoreSigma(profile) {
  const K = (profile.rbfCenters || []).length;
  const n = BASE_CORE_DIM + K;
  if (Array.isArray(profile.coreSigma) && profile.coreSigma.length === n) {
    return profile.coreSigma;
  }
  const pv = corePriorVars(K, profile.priorSigma ?? 1.25);
  const S = Array.from({ length: n }, (_, i) => {
    const row = new Array(n).fill(0);
    row[i] = pv[i];
    return row;
  });
  if (Array.isArray(profile.sigma) && profile.sigma.length === DIM_COUNT) {
    for (let i = 0; i < DIM_COUNT; i++) {
      for (let j = 0; j < DIM_COUNT; j++) S[i][j] = profile.sigma[i][j];
    }
  }
  profile.coreSigma = S;
  return S;
}

/* =========================================================================
 * Profile State Factory & Serialization
 * ========================================================================= */
export function createTasteProfile(opts = {}) {
  const priorSigma = opts.priorSigma ?? 1.25;
  const rbfCenters = Array.isArray(opts.rbfCenters) ? opts.rbfCenters.map((c) => [...c]) : [];
  const rbfWeights = Array.isArray(opts.rbfWeights)
    ? [...opts.rbfWeights]
    : new Array(rbfCenters.length).fill(0);
  const K = rbfCenters.length;
  const nCore = BASE_CORE_DIM + K;
  const pv = corePriorVars(K, priorSigma);

  const coreSigma = Array.isArray(opts.coreSigma) && opts.coreSigma.length === nCore
    ? opts.coreSigma.map((r) => [...r])
    : Array.from({ length: nCore }, (_, i) => {
      const row = new Array(nCore).fill(0);
      row[i] = pv[i];
      return row;
    });

  const sigma = Array.isArray(opts.sigma) && opts.sigma.length === DIM_COUNT
    ? opts.sigma.map((r) => [...r])
    : identityMatrix(DIM_COUNT, priorSigma * priorSigma);

  // Sync top-left 12x12 when importing legacy sigma without coreSigma
  if (!opts.coreSigma && opts.sigma) {
    for (let i = 0; i < DIM_COUNT; i++) {
      for (let j = 0; j < DIM_COUNT; j++) coreSigma[i][j] = sigma[i][j];
    }
  }

  return {
    id: opts.id || `profile_${Date.now().toString(36)}`,
    name: opts.name || '默认品味档案',
    createdAt: opts.createdAt || new Date().toISOString(),
    priorSigma,
    rounds: opts.rounds || 0,
    weights: Array.isArray(opts.weights) && opts.weights.length === DIM_COUNT
      ? [...opts.weights]
      : new Array(DIM_COUNT).fill(0),
    sigma,
    bias: Number(opts.bias ?? 0),
    harmonyWeight: Number(opts.harmonyWeight ?? 0),
    posBias: Number(opts.posBias ?? 0),
    rbfCenters,
    rbfWeights,
    rbfPrototypes: Array.isArray(opts.rbfPrototypes)
      ? [...opts.rbfPrototypes]
      : new Array(rbfCenters.length).fill(null),
    coreSigma,
    residuals: opts.residuals && typeof opts.residuals === 'object' ? { ...opts.residuals } : {},
    residualVars: opts.residualVars && typeof opts.residualVars === 'object' ? { ...opts.residualVars } : {},
    priorMean: Array.isArray(opts.priorMean) && opts.priorMean.length === DIM_COUNT
      ? [...opts.priorMean]
      : new Array(DIM_COUNT).fill(0),
    tieLogNu: Number(opts.tieLogNu ?? 0),
    cusumS: Number(opts.cusumS ?? 0),
    recentSurprise: Array.isArray(opts.recentSurprise) ? opts.recentSurprise.map((r) => ({ ...r })) : [],
    driftCooldown: Number(opts.driftCooldown ?? 0),
    driftEvents: Number(opts.driftEvents ?? 0),
    driftAnchorRound: Number(opts.driftAnchorRound ?? 0),
    exploration: clamp(opts.exploration ?? 0.55, 0.05, 1.0),
    useResiduals: opts.useResiduals !== undefined ? Boolean(opts.useResiduals) : true,
    useRbf: opts.useRbf !== undefined ? Boolean(opts.useRbf) : true,
    constraints: {
      lockedArchetype: null,
      lockedTopology: null,
      lockedFamily: null,
      lockedSkin: null,
      lockedArt: null,
      lockedFont: null,
      lockedCollection: null,
      lockedPalette: null,
      blockedArchetypes: [],
      blockedFamilies: [],
      blockedSkins: [],
      blockedArts: [],
      ...(opts.constraints || {}),
    },
    champions: Array.isArray(opts.champions) ? [...opts.champions] : [],
    favorites: Array.isArray(opts.favorites) ? [...opts.favorites] : [],
    offspringQueue: Array.isArray(opts.offspringQueue) ? [...opts.offspringQueue] : [],
    observations: Array.isArray(opts.observations) ? opts.observations.map((o) => ({ ...o })) : [],
    guessHistory: Array.isArray(opts.guessHistory) ? [...opts.guessHistory] : [],
    history: Array.isArray(opts.history) ? [...opts.history] : [],
  };
}

/**
 * Applies a soft Channel-A inspiration prior vector into the Gaussian prior mean
 * (defaults to strength 0.30 per A5 domain-gap calibration) and immediately refits.
 */
export function applyPriorVector(profile, priorVec, strength = 0.3) {
  if (!Array.isArray(priorVec) || priorVec.length !== DIM_COUNT) return profile;
  if (!Array.isArray(profile.priorMean) || profile.priorMean.length !== DIM_COUNT) {
    profile.priorMean = new Array(DIM_COUNT).fill(0);
  }
  for (let i = 0; i < DIM_COUNT; i++) {
    profile.priorMean[i] = clamp(profile.priorMean[i] + priorVec[i] * strength, -2.5, 2.5);
    if (!profile.observations.length) {
      profile.weights[i] = profile.priorMean[i];
    }
  }
  if (profile.observations.length) refitProfileLaplace(profile, 4);
  return profile;
}

/* =========================================================================
 * 1. Unified Choice-Set Laplace Refitting (Pure Function + Profile Schur Refit)
 * ========================================================================= */

/**
 * Pure dense Multinomial-Logit / Plackett-Luce exact Laplace MAP refitter (matches Report Sec 1 API).
 * @param {Array<{ X: Array<Array<number>|Float64Array>, a: number }>} obs
 * @param {Array<number>|Float64Array} w0
 * @param {Array<number>|Float64Array} priorVar
 * @param {number} iters
 */
export function refitLaplace(obs, w0, priorVar, iters = 3, priorMean = null) {
  const n = w0.length;
  const w = Float64Array.from(w0);
  let Hm;
  for (let it = 0; it < iters; it++) {
    const g = new Float64Array(n);
    Hm = Array.from({ length: n }, (_, i) => {
      const r = new Float64Array(n);
      r[i] = 1 / priorVar[i];
      return r;
    });
    for (let i = 0; i < n; i++) {
      const m0 = priorMean ? priorMean[i] : 0;
      g[i] = -(w[i] - m0) / priorVar[i];
    }
    for (const o of obs) {
      const K = o.X.length;
      const p = new Float64Array(K);
      let m = -Infinity;
      let Z = 0;
      for (let k = 0; k < K; k++) {
        p[k] = dot(w, o.X[k]);
        if (p[k] > m) m = p[k];
      }
      for (let k = 0; k < K; k++) {
        p[k] = Math.exp(p[k] - m);
        Z += p[k];
      }
      const xbar = new Float64Array(n);
      for (let k = 0; k < K; k++) {
        p[k] /= Z;
        const x = o.X[k];
        for (let i = 0; i < n; i++) xbar[i] += p[k] * x[i];
      }
      const x0 = o.X[0];
      const a = o.a ?? 1.0;
      for (let i = 0; i < n; i++) g[i] += a * (x0[i] - xbar[i]);
      for (let k = 0; k < K; k++) {
        const x = o.X[k];
        const c = a * p[k];
        for (let i = 0; i < n; i++) {
          const di = x[i] - xbar[i];
          if (!di) continue;
          const row = Hm[i];
          const ci = c * di;
          for (let j = 0; j < n; j++) row[j] += ci * (x[j] - xbar[j]);
        }
      }
    }
    const L = cholesky(Hm);
    const step = cholSolve(L, g);
    let maxStep = 0;
    for (let i = 0; i < n; i++) if (Math.abs(step[i]) > maxStep) maxStep = Math.abs(step[i]);
    const scale = maxStep > 2.5 ? 2.5 / maxStep : 1.0;
    for (let i = 0; i < n; i++) w[i] += scale * step[i];
  }
  const Lfinal = cholesky(Hm);
  const sigma = cholInverse(Lfinal);
  return {
    w: Array.from(w),
    sigma: sigma.map((r) => Array.from(r)),
  };
}

/**
 * Matrix-Free Exact Joint Newton-PCG Laplace Refit for a ChooseLove Profile:
 *  - Jointly solves the exact coupled SPD Hessian over (wC, wR, tieEta) via Preconditioned Conjugate Gradient
 *    with exact block-diagonal preconditioner diag((L L^T)^{-1}, diag(H_RR)^{-1}, H_{eta,eta}^{-1})
 *  - Zero R x R matrix allocations; O(N * (nC + 12)) per CG matvec (~0.4ms for 120+ rounds)
 *  - Supports Plackett-Luce top-1 choice sets (K = 2, 4, 9, + empty option) & exact P2 Davidson tie cross-curvature
 *  - Supports CUSUM drift time-discounting lambda = 0.95 without ever modifying stored raw observations
 */
export function refitProfileLaplace(profile, iters = 3) {
  const obsList = profile.observations || [];
  const rbfCenters = profile.useRbf ? (profile.rbfCenters || []) : [];
  const K = rbfCenters.length;
  const nC = BASE_CORE_DIM + K;
  const pvC = corePriorVars(K, profile.priorSigma ?? 1.25);

  const priorMeanC = new Float64Array(nC);
  if (Array.isArray(profile.priorMean)) {
    for (let i = 0; i < DIM_COUNT; i++) priorMeanC[i] = profile.priorMean[i] || 0;
  }

  if (obsList.length === 0) {
    for (let i = 0; i < DIM_COUNT; i++) profile.weights[i] = priorMeanC[i];
    profile.bias = 0;
    profile.harmonyWeight = 0;
    profile.posBias = 0;
    profile.rbfWeights = new Array(K).fill(0);
    profile.residuals = {};
    profile.residualVars = {};
    const S = Array.from({ length: nC }, (_, i) => {
      const row = new Array(nC).fill(0);
      row[i] = pvC[i];
      return row;
    });
    profile.coreSigma = S;
    profile.sigma = S.slice(0, DIM_COUNT).map((r) => r.slice(0, DIM_COUNT));
    return profile;
  }

  // Build active residual index table only for keys seen in observations
  const resMap = new Map();
  const resKeys = [];
  const useRes = Boolean(profile.useResiduals);
  if (useRes) {
    for (const o of obsList) {
      for (const item of o.items) {
        if (!item || !item.keys) continue;
        for (const k of item.keys) {
          if (!resMap.has(k)) {
            resMap.set(k, resKeys.length);
            resKeys.push(k);
          }
        }
      }
    }
  }
  const R = resKeys.length;
  const pvR = new Float64Array(R);
  for (let r = 0; r < R; r++) pvR[r] = residualPriorVar(resKeys[r]);

  // Hoisted scratch buffers (zero per-observation typed-array allocations inside Newton/PCG loops)
  const gC = new Float64Array(nC);
  const A = Array.from({ length: nC }, () => new Float64Array(nC));
  const dCBuf = new Float64Array(nC);
  const cBar = new Float64Array(nC);
  const cholTmp = new Float64Array(nC);
  const gR = R > 0 ? new Float64Array(R) : null;
  const D = R > 0 ? new Float64Array(R) : null;
  const pSum = R > 0 ? new Float64Array(R) : null;
  const touched = R > 0 ? new Int32Array(R) : null;
  const seenFlag = R > 0 ? new Uint8Array(R) : null;
  const EMPTY_I32 = new Int32Array(0);
  const EMPTY_I8 = new Int8Array(0);

  // Precompute active observations once per refit:
  //   kind 0: binary Plackett-Luce (mK === 2) -> precomputed dC = c0 - c1 & cancelled sparse (rIdx, rSgn)
  //   kind 1: Davidson tie (mK >= 2)          -> precomputed dC = cA - cB & cancelled sparse (rIdx, rSgn)
  //   kind 2: multinomial Plackett-Luce (mK > 2) -> (vecs, idxSets)
  const precomp = [];
  let hasTieObs = false;
  let maxMK = 2;
  for (let oi = 0; oi < obsList.length; oi++) {
    const o = obsList[oi];
    const a = (o.alpha ?? 1.0) * (o.driftDecay ?? 1.0);
    if (a <= 1e-6) continue;
    const type = o.type || 'pl';
    const vecs = o.items.map((it) => buildCoreVector(it, rbfCenters));
    const idxSets = o.items.map((it) =>
      useRes && it && it.keys ? it.keys.map((k) => resMap.get(k)) : []
    );
    const mK = vecs.length;
    if (mK > maxMK) maxMK = mK;

    if ((type === 'tie' && mK >= 2) || (type !== 'tie' && mK === 2)) {
      const kind = type === 'tie' ? 1 : 0;
      if (kind === 1) hasTieObs = true;
      const dC = new Float64Array(nC);
      const c0 = vecs[0];
      const c1 = vecs[1];
      for (let i = 0; i < nC; i++) dC[i] = c0[i] - c1[i];
      let rIdx = EMPTY_I32;
      let rSgn = EMPTY_I8;
      if (R > 0) {
        const r0 = idxSets[0];
        const r1 = idxSets[1];
        let tCnt = 0;
        for (let t = 0; t < r0.length; t++) {
          const r = r0[t];
          if (!seenFlag[r]) { seenFlag[r] = 1; touched[tCnt++] = r; }
          pSum[r] += 1;
        }
        for (let t = 0; t < r1.length; t++) {
          const r = r1[t];
          if (!seenFlag[r]) { seenFlag[r] = 1; touched[tCnt++] = r; }
          pSum[r] -= 1;
        }
        let diffCnt = 0;
        for (let ti = 0; ti < tCnt; ti++) if (pSum[touched[ti]] !== 0) diffCnt++;
        if (diffCnt > 0) {
          rIdx = new Int32Array(diffCnt);
          rSgn = new Int8Array(diffCnt);
          let di = 0;
          for (let ti = 0; ti < tCnt; ti++) {
            const r = touched[ti];
            const dr = pSum[r];
            pSum[r] = 0;
            seenFlag[r] = 0;
            if (dr !== 0) {
              rIdx[di] = r;
              rSgn[di] = dr;
              di++;
            }
          }
        } else {
          for (let ti = 0; ti < tCnt; ti++) {
            const r = touched[ti];
            pSum[r] = 0;
            seenFlag[r] = 0;
          }
        }
      }
      precomp.push({ kind, a, dC, rIdx, rSgn });
    } else {
      precomp.push({ kind: 2, a, vecs, idxSets });
    }
  }

  const nObs = precomp.length;
  const obsH = new Float64Array(nObs);
  const obsCross = new Float64Array(nObs);
  const obsProbs = new Array(nObs);
  for (let oi = 0; oi < nObs; oi++) {
    if (precomp[oi].kind === 2) obsProbs[oi] = new Float64Array(precomp[oi].vecs.length);
  }
  const sKBuf = new Float64Array(maxMK);

  // Warm-start parameter vectors
  const wC = coreWeightVector(profile);
  const wR = new Float64Array(R);
  for (let r = 0; r < R; r++) wR[r] = profile.residuals?.[resKeys[r]] || 0;
  let tieEta = profile.tieLogNu || 0;

  const maxNTot = nC + R + (hasTieObs ? 1 : 0);
  const cgX = new Float64Array(maxNTot);
  const cgR = new Float64Array(maxNTot);
  const cgZ = new Float64Array(maxNTot);
  const cgP = new Float64Array(maxNTot);
  const cgAp = new Float64Array(maxNTot);

  function cholSolveInto(L, b, out, y) {
    for (let i = 0; i < nC; i++) {
      let s = b[i];
      const Li = L[i];
      for (let k = 0; k < i; k++) s -= Li[k] * y[k];
      y[i] = s / Li[i];
    }
    for (let i = nC - 1; i >= 0; i--) {
      let s = y[i];
      for (let k = i + 1; k < nC; k++) s -= L[k][i] * out[k];
      out[i] = s / L[i][i];
    }
  }

  function applyH(v, out, etaActive, hEta) {
    for (let i = 0; i < nC; i++) out[i] = (1 / pvC[i] + 1e-8) * v[i];
    for (let r = 0; r < R; r++) out[nC + r] = (1 / pvR[r]) * v[nC + r];
    const vEta = etaActive ? v[nC + R] : 0;
    if (etaActive) out[nC + R] = hEta * vEta;

    for (let oi = 0; oi < nObs; oi++) {
      const po = precomp[oi];
      if (po.kind === 0) {
        const h = obsH[oi];
        if (h <= 0) continue;
        const dC = po.dC;
        let s = 0;
        for (let i = 0; i < nC; i++) s += dC[i] * v[i];
        const rIdx = po.rIdx;
        const rSgn = po.rSgn;
        for (let t = 0; t < rIdx.length; t++) s += rSgn[t] * v[nC + rIdx[t]];
        const hs = h * s;
        for (let i = 0; i < nC; i++) out[i] += hs * dC[i];
        for (let t = 0; t < rIdx.length; t++) out[nC + rIdx[t]] += hs * rSgn[t];
      } else if (po.kind === 1) {
        const h = obsH[oi];
        const cx = etaActive ? obsCross[oi] : 0;
        const dC = po.dC;
        let s = 0;
        for (let i = 0; i < nC; i++) s += dC[i] * v[i];
        const rIdx = po.rIdx;
        const rSgn = po.rSgn;
        for (let t = 0; t < rIdx.length; t++) s += rSgn[t] * v[nC + rIdx[t]];
        const qDelta = h * s + cx * vEta;
        for (let i = 0; i < nC; i++) out[i] += qDelta * dC[i];
        for (let t = 0; t < rIdx.length; t++) out[nC + rIdx[t]] += qDelta * rSgn[t];
        if (etaActive) out[nC + R] += cx * s;
      } else {
        const p = obsProbs[oi];
        const a = po.a;
        const vecs = po.vecs;
        const idxSets = po.idxSets;
        const mK = vecs.length;
        let sBar = 0;
        for (let k = 0; k < mK; k++) {
          const ck = vecs[k];
          let sk = 0;
          for (let i = 0; i < nC; i++) sk += ck[i] * v[i];
          const rk = idxSets[k];
          for (let t = 0; t < rk.length; t++) sk += v[nC + rk[t]];
          sKBuf[k] = sk;
          sBar += p[k] * sk;
        }
        for (let k = 0; k < mK; k++) {
          const coef = a * p[k] * (sKBuf[k] - sBar);
          if (!coef) continue;
          const ck = vecs[k];
          for (let i = 0; i < nC; i++) out[i] += coef * ck[i];
          const rk = idxSets[k];
          for (let t = 0; t < rk.length; t++) out[nC + rk[t]] += coef;
        }
      }
    }
  }

  let lastL = null;
  const maxIters = Math.max(iters, 10);

  for (let it = 0; it < maxIters; it++) {
    for (let i = 0; i < nC; i++) {
      gC[i] = -(wC[i] - priorMeanC[i]) / pvC[i];
      const row = A[i];
      row.fill(0);
      row[i] = 1 / pvC[i];
    }
    for (let r = 0; r < R; r++) {
      const invPv = 1 / pvR[r];
      gR[r] = -wR[r] * invPv;
      D[r] = invPv;
    }

    let gEta = -tieEta / 2.25;
    let hEta = 1 / 2.25;
    const nu = Math.exp(clamp(tieEta, -5, 5));

    // Exact joint gradient, dense core block A = H_CC, diagonal D = diag(H_RR), and per-obs curvatures
    for (let oi = 0; oi < nObs; oi++) {
      const po = precomp[oi];
      const a = po.a;

      if (po.kind === 0) {
        const dC = po.dC;
        const rIdx = po.rIdx;
        const rSgn = po.rSgn;
        let delta = dot(wC, dC);
        for (let t = 0; t < rIdx.length; t++) delta += rSgn[t] * wR[rIdx[t]];
        const p0 = sigmoid(delta);
        const gScale = a * (1 - p0);
        const hScale = a * p0 * (1 - p0);
        obsH[oi] = hScale;
        for (let i = 0; i < nC; i++) gC[i] += gScale * dC[i];
        for (let i = 0; i < nC; i++) {
          const di = dC[i];
          if (!di) continue;
          const row = A[i];
          const wdi = hScale * di;
          for (let j = i; j < nC; j++) row[j] += wdi * dC[j];
        }
        for (let t = 0; t < rIdx.length; t++) {
          const r = rIdx[t];
          const dr = rSgn[t];
          gR[r] += gScale * dr;
          D[r] += hScale * dr * dr;
        }
      } else if (po.kind === 1) {
        const dC = po.dC;
        const rIdx = po.rIdx;
        const rSgn = po.rSgn;
        let rawDelta = dot(wC, dC);
        for (let t = 0; t < rIdx.length; t++) rawDelta += rSgn[t] * wR[rIdx[t]];
        const delta = clamp(rawDelta, -16, 16);
        const sp = Math.exp(delta * 0.5);
        const sm = Math.exp(-delta * 0.5);
        const Z = sp + sm + nu;
        const gDelta = -0.5 * ((sp - sm) / Z);
        const hDelta = 0.25 * ((4 + nu * (sp + sm)) / (Z * Z));
        const pTie = nu / Z;
        const ah = a * hDelta;
        obsH[oi] = ah;
        obsCross[oi] = a * (-0.5 * (sp - sm) * nu / (Z * Z));
        gEta += a * (1 - pTie);
        hEta += a * pTie * (1 - pTie);
        const ag = a * gDelta;
        for (let i = 0; i < nC; i++) gC[i] += ag * dC[i];
        for (let i = 0; i < nC; i++) {
          const di = dC[i];
          if (!di) continue;
          const row = A[i];
          const ahdi = ah * di;
          for (let j = i; j < nC; j++) row[j] += ahdi * dC[j];
        }
        for (let t = 0; t < rIdx.length; t++) {
          const r = rIdx[t];
          const dr = rSgn[t];
          gR[r] += ag * dr;
          D[r] += ah * dr * dr;
        }
      } else {
        const vecs = po.vecs;
        const idxSets = po.idxSets;
        const mK = vecs.length;
        const p = obsProbs[oi];
        let maxU = -Infinity;
        for (let k = 0; k < mK; k++) {
          let uk = dot(wC, vecs[k]);
          const rk = idxSets[k];
          for (let t = 0; t < rk.length; t++) uk += wR[rk[t]];
          sKBuf[k] = uk;
          if (uk > maxU) maxU = uk;
        }
        let Z = 0;
        for (let k = 0; k < mK; k++) {
          const ek = Math.exp(sKBuf[k] - maxU);
          p[k] = ek;
          Z += ek;
        }
        cBar.fill(0);
        for (let k = 0; k < mK; k++) {
          const pk = p[k] / Z;
          p[k] = pk;
          const ck = vecs[k];
          for (let i = 0; i < nC; i++) cBar[i] += pk * ck[i];
        }
        const c0 = vecs[0];
        for (let i = 0; i < nC; i++) gC[i] += a * (c0[i] - cBar[i]);
        for (let k = 0; k < mK; k++) {
          const ck = vecs[k];
          const apk = a * p[k];
          for (let i = 0; i < nC; i++) dCBuf[i] = ck[i] - cBar[i];
          for (let i = 0; i < nC; i++) {
            const di = dCBuf[i];
            if (!di) continue;
            const row = A[i];
            const wdi = apk * di;
            for (let j = i; j < nC; j++) row[j] += wdi * dCBuf[j];
          }
        }
        if (R > 0) {
          let tCnt = 0;
          for (let k = 0; k < mK; k++) {
            const pk = p[k];
            const rk = idxSets[k];
            for (let t = 0; t < rk.length; t++) {
              const r = rk[t];
              if (!seenFlag[r]) { seenFlag[r] = 1; touched[tCnt++] = r; }
              pSum[r] += pk;
            }
          }
          const r0 = idxSets[0];
          for (let ti = 0; ti < tCnt; ti++) {
            const r = touched[ti];
            const eBar = pSum[r];
            pSum[r] = 0;
            seenFlag[r] = 0;
            let e0 = 0;
            for (let t = 0; t < r0.length; t++) if (r0[t] === r) { e0 = 1; break; }
            gR[r] += a * (e0 - eBar);
            D[r] += a * eBar * (1 - eBar);
          }
        }
      }
    }

    // Mirror upper triangle of symmetric Hessian A to lower triangle and factor once per Newton iter
    for (let i = 0; i < nC; i++) {
      A[i][i] += 1e-8;
      for (let j = i + 1; j < nC; j++) A[j][i] = A[i][j];
    }
    lastL = cholesky(A);

    const etaClamped = (tieEta <= -3 + 1e-12 && gEta < 0) || (tieEta >= 3 - 1e-12 && gEta > 0);
    const etaActive = hasTieObs && !etaClamped && hEta > 1e-6;

    // Projected gradient convergence check (already at exact MAP -> lastL & D are exact!)
    let maxGrad = 0;
    for (let i = 0; i < nC; i++) {
      const ag = Math.abs(gC[i]);
      if (ag > maxGrad) maxGrad = ag;
    }
    for (let r = 0; r < R; r++) {
      const ag = Math.abs(gR[r]);
      if (ag > maxGrad) maxGrad = ag;
    }
    if (etaActive && Math.abs(gEta) > maxGrad) maxGrad = Math.abs(gEta);
    if (maxGrad < 1e-6) break;

    const nTot = nC + R + (etaActive ? 1 : 0);
    if (R === 0 && !etaActive) {
      // Pure core system: Cholesky solve is already the exact Newton step (0 PCG iters)
      cholSolveInto(lastL, gC, cgX, cholTmp);
    } else {
      // Exact coupled linear solve H * cgX = g via Matrix-Free Block-Preconditioned CG
      for (let i = 0; i < nC; i++) { cgX[i] = 0; cgR[i] = gC[i]; }
      for (let r = 0; r < R; r++) { cgX[nC + r] = 0; cgR[nC + r] = gR[r]; }
      if (etaActive) { cgX[nC + R] = 0; cgR[nC + R] = gEta; }

      cholSolveInto(lastL, cgR, cgZ, cholTmp);
      for (let r = 0; r < R; r++) cgZ[nC + r] = cgR[nC + r] / D[r];
      if (etaActive) cgZ[nC + R] = cgR[nC + R] / hEta;

      let rz = 0;
      let r0Norm2 = 0;
      for (let i = 0; i < nTot; i++) {
        cgP[i] = cgZ[i];
        rz += cgR[i] * cgZ[i];
        r0Norm2 += cgR[i] * cgR[i];
      }
      const cgTol2 = Math.max(1e-22, r0Norm2 * 1e-10);
      const maxCg = Math.min(25, nTot);

      for (let cg = 0; cg < maxCg; cg++) {
        applyH(cgP, cgAp, etaActive, hEta);
        let pAp = 0;
        for (let i = 0; i < nTot; i++) pAp += cgP[i] * cgAp[i];
        if (pAp <= 1e-24) break;
        const alpha = rz / pAp;
        let rNorm2 = 0;
        for (let i = 0; i < nTot; i++) {
          cgX[i] += alpha * cgP[i];
          const ri = cgR[i] - alpha * cgAp[i];
          cgR[i] = ri;
          rNorm2 += ri * ri;
        }
        if (rNorm2 <= cgTol2) break;

        cholSolveInto(lastL, cgR, cgZ, cholTmp);
        for (let r = 0; r < R; r++) cgZ[nC + r] = cgR[nC + r] / D[r];
        if (etaActive) cgZ[nC + R] = cgR[nC + R] / hEta;

        let rzNew = 0;
        for (let i = 0; i < nTot; i++) rzNew += cgR[i] * cgZ[i];
        if (rz <= 1e-30) break;
        const beta = rzNew / rz;
        for (let i = 0; i < nTot; i++) cgP[i] = cgZ[i] + beta * cgP[i];
        rz = rzNew;
      }
    }

    let maxStep = 0;
    for (let i = 0; i < nTot; i++) {
      const as = Math.abs(cgX[i]);
      if (as > maxStep) maxStep = as;
    }
    const damp = maxStep > 2.0 ? 2.0 / maxStep : 1.0;
    for (let i = 0; i < nC; i++) wC[i] += damp * cgX[i];
    for (let r = 0; r < R; r++) wR[r] += damp * cgX[nC + r];
    if (etaActive) {
      tieEta = clamp(tieEta + damp * cgX[nC + R], -3, 3);
    }
    if (maxStep < 1e-6) break;
  }

  // Exact core covariance Sigma_C = A^{-1} and residual marginal variances 1 / D_r
  const SigmaC = cholInverse(lastL);

  for (let i = 0; i < DIM_COUNT; i++) profile.weights[i] = wC[i];
  profile.bias = wC[IDX_BIAS];
  profile.harmonyWeight = wC[IDX_HARMONY];
  profile.posBias = wC[IDX_POS];
  profile.rbfWeights = Array.from(wC.slice(BASE_CORE_DIM));
  profile.coreSigma = SigmaC.map((row) => Array.from(row));
  profile.sigma = profile.coreSigma.slice(0, DIM_COUNT).map((r) => r.slice(0, DIM_COUNT));
  profile.tieLogNu = tieEta;

  const newRes = {};
  const newResVars = {};
  if (R > 0 && D) {
    for (let r = 0; r < R; r++) {
      const key = resKeys[r];
      newRes[key] = Number(wR[r].toFixed(6));
      newResVars[key] = Number((1 / D[r]).toFixed(6));
    }
  }
  profile.residuals = newRes;
  profile.residualVars = newResVars;

  return profile;
}

/* =========================================================================
 * Scoring, Predictive Win Probability & RBF Prototype Management
 * ========================================================================= */
function scoreSummary(profile, item, includePos = false) {
  if (!item) return 0;
  const rbfCenters = profile.useRbf ? (profile.rbfCenters || []) : [];
  const wC = coreWeightVector(profile);
  const cVec = buildCoreVector(item, rbfCenters);
  if (!includePos) cVec[IDX_POS] = 0;
  let u = dot(wC, cVec);
  if (profile.useResiduals && item.keys) {
    const res = profile.residuals || {};
    for (let i = 0; i < item.keys.length; i++) {
      const w = res[item.keys[i]];
      if (w) u += w;
    }
  }
  return u;
}

export function scoreGenome(profile, genome) {
  return scoreSummary(profile, summarizeItem(genome, 0), false);
}

/**
 * Predicts P(genomeA beats genomeB).
 * Pass `opts.includePosBias = true` when genomeA is rendered on the left slot.
 */
export function predictWinProb(profile, genomeA, genomeB, opts = {}) {
  const incPos = Boolean(opts.includePosBias);
  const uA = scoreSummary(profile, summarizeItem(genomeA, incPos ? 1 : 0), incPos);
  const uB = scoreSummary(profile, summarizeItem(genomeB, 0), incPos);
  return sigmoid(uA - uB);
}

/**
 * Registers a candidate 12D vector as an RBF prototype center via farthest-point rule
 * whenever its Euclidean distance to all existing centers exceeds ell (0.85).
 */
export function maybeRegisterRbfCenter(profile, vec12, forceAllow = false, genome = null) {
  if (!profile.useRbf || !Array.isArray(vec12) || vec12.length !== DIM_COUNT) return false;
  if (!Array.isArray(profile.rbfCenters)) profile.rbfCenters = [];
  if (!Array.isArray(profile.rbfWeights)) profile.rbfWeights = [];
  if (!Array.isArray(profile.rbfPrototypes)) profile.rbfPrototypes = new Array(profile.rbfCenters.length).fill(null);

  let minDist = Infinity;
  for (const c of profile.rbfCenters) {
    const d = Math.sqrt(sqDist12(vec12, c));
    if (d < minDist) minDist = d;
  }
  const thresh = forceAllow
    ? RBF_ELL * 0.9
    : profile.rbfCenters.length >= 2
      ? RBF_ELL * 1.25
      : RBF_ELL;
  if (minDist <= thresh) return false;

  if (profile.rbfCenters.length < RBF_MAX) {
    profile.rbfCenters.push([...vec12]);
    profile.rbfWeights.push(0);
    profile.rbfPrototypes.push(genome);
    // Grow coreSigma cleanly (next refit will overwrite with exact Hessian inverse)
    const oldS = ensureCoreSigma(profile);
    const nOld = oldS.length;
    const newS = oldS.map((r) => [...r, 0]);
    const lastRow = new Array(nOld + 1).fill(0);
    lastRow[nOld] = PRIOR_VAR_RBF;
    newS.push(lastRow);
    profile.coreSigma = newS;
    return true;
  }

  // Gonzalez farthest-point k-center replacement:
  // If the new winner is farther from all existing centers than the closest redundant pair
  // (or weakest weight < 0.15), replace the weaker center of the closest pair so a genuine
  // second aesthetic peak is NEVER locked out by 6 early centers clustering on Peak 1!
  let weakestIdx = 0;
  let weakestWeight = Infinity;
  for (let i = 0; i < profile.rbfWeights.length; i++) {
    if (profile.rbfWeights[i] < weakestWeight) {
      weakestWeight = profile.rbfWeights[i];
      weakestIdx = i;
    }
  }
  if (weakestWeight < 0.15 && minDist > RBF_ELL * 1.25) {
    profile.rbfCenters[weakestIdx] = [...vec12];
    profile.rbfWeights[weakestIdx] = 0;
    profile.rbfPrototypes[weakestIdx] = genome;
    return true;
  }

  let pairMin = Infinity;
  let pairA = 0;
  let pairB = 1;
  for (let i = 0; i < profile.rbfCenters.length; i++) {
    for (let j = i + 1; j < profile.rbfCenters.length; j++) {
      const d = Math.sqrt(sqDist12(profile.rbfCenters[i], profile.rbfCenters[j]));
      if (d < pairMin) {
        pairMin = d;
        pairA = i;
        pairB = j;
      }
    }
  }
  if (minDist > Math.max(pairMin * 1.25, RBF_ELL * 1.65)) {
    const victim = (profile.rbfWeights[pairA] ?? 0) <= (profile.rbfWeights[pairB] ?? 0) ? pairA : pairB;
    profile.rbfCenters[victim] = [...vec12];
    profile.rbfWeights[victim] = 0;
    profile.rbfPrototypes[victim] = genome;
    return true;
  }
  return false;
}

/**
 * Dual-Guard Concept-Drift Monitor (v2.1: Winsorized CUSUM + 6-Round Rolling NLL Window).
 *  - Gate A: Confirmed CUSUM (cusumS > 2.5 AND >= 3 misses in last 6 turns) -> near-zero stationary false alarms.
 *  - Gate B: Sustained Reversal Window (6-turn mean NLL > 1.02 AND >= 5/6 misses) -> reliable recovery even
 *    when early exploration diversity kept pre-drift weights moderate.
 */
function updateCusumAndDrift(profile, predictedOutcomeProb) {
  const p = clamp(predictedOutcomeProb, 1e-6, 1 - 1e-6);
  const surprise = -Math.log(p);
  const expected = binaryEntropy(p);
  if (!Array.isArray(profile.recentSurprise)) profile.recentSurprise = [];
  profile.recentSurprise.push({
    nll: Math.min(surprise, 3.2),
    miss: p < 0.48 ? 1 : 0,
  });
  if (profile.recentSurprise.length > 6) profile.recentSurprise.shift();

  const win = profile.recentSurprise;
  const wLen = win.length;
  let misses6 = 0;
  let sumNll6 = 0;
  for (let i = 0; i < wLen; i++) {
    misses6 += win[i].miss;
    sumNll6 += win[i].nll;
  }
  const meanNll6 = wLen > 0 ? sumNll6 / wLen : 0;

  // Winsorize single-turn surprise increment so 1-2 noisy stationary draws never spike CUSUM
  const inc = Math.min(surprise - expected - CUSUM_KAPPA, 1.15);
  profile.cusumS = Math.max(0, (profile.cusumS || 0) + inc);

  if (profile.driftCooldown > 0) {
    profile.driftCooldown -= 1;
    // Permanent lambda = 0.95 per-round time discount on pre-drift observations during cooldown
    for (const o of profile.observations) {
      if ((o.round || 0) <= (profile.driftAnchorRound || 0)) {
        o.driftDecay = (o.driftDecay ?? 1.0) * DRIFT_LAMBDA;
      }
    }
    // Suppress double-reset only during the first 5 rounds of recovery so a genuine subsequent flip is never missed
    if (profile.driftCooldown > DRIFT_COOLDOWN_ROUNDS - 5) {
      profile.cusumS = 0;
      profile.recentSurprise = [];
      return false;
    }
  }

  const gateCusum = profile.cusumS > CUSUM_THRESHOLD && misses6 >= 4;
  const gateWindow = wLen === 6 && ((meanNll6 > 0.93 && misses6 >= 5) || (misses6 === 6 && meanNll6 > 0.85));

  if (gateCusum || gateWindow) {
    const T = profile.rounds || profile.observations.length;
    const preserveTurns = gateWindow ? 5 : Math.min(4, Math.max(3, misses6));
    const cutoff = Math.max(0, T - preserveTurns);
    profile.driftEvents = (profile.driftEvents || 0) + 1;
    profile.driftCooldown = DRIFT_COOLDOWN_ROUNDS;
    profile.driftAnchorRound = cutoff;
    profile.cusumS = 0;
    profile.recentSurprise = [];
    // Discount strictly pre-drift history (<= cutoff) while preserving fresh post-drift turns
    for (const o of profile.observations) {
      if ((o.round || 0) <= cutoff) {
        const age = Math.max(1, T - (o.round || 0));
        o.driftDecay = (o.driftDecay ?? 1.0) * 0.04 * Math.pow(DRIFT_LAMBDA, age);
      }
    }
    // Keep only the 2 freshest post-drift champions
    if (profile.champions.length > 2) {
      profile.champions = profile.champions.slice(0, 2);
    }
    return true;
  }
  return false;
}

/**
 * Rolling holdout guess accuracy ("我猜中了你 8/10 次", Part 3 #2).
 */
export function getGuessAccuracy(profile, windowSize = 10) {
  const hist = profile.guessHistory || [];
  const slice = hist.slice(-windowSize);
  const total = slice.length;
  const hits = slice.filter(Boolean).length;
  return {
    hits,
    total,
    ratio: total > 0 ? hits / total : 0,
  };
}

/* =========================================================================
 * 2. Recording User Outcomes (Duel / Both / Neither / Tie / Undo / Quad)
 * ========================================================================= */
function pushChampion(profile, genome) {
  const key = `${genome.archetypeId}:${genome.skinId}:${genome.palette.id}:${genome.seed}`;
  profile.champions = profile.champions.filter(
    (g) => `${g.archetypeId}:${g.skinId}:${g.palette.id}:${g.seed}` !== key
  );
  profile.champions.unshift(genome);
  if (profile.champions.length > 28) profile.champions.pop();
}

/**
 * Records a user decision on pair (genomeA = left, genomeB = right):
 *   outcome: 'left' | 'right' | 'both' | 'neither' | 'tie'
 *   opts: { rng?, rtMs?, alpha? }
 * Returns metadata `{ driftTriggered, bothMode, offspring, alpha, guessHit, guessStats }`.
 */
export function recordDuelOutcome(profile, genomeA, genomeB, outcome, rngOrOpts = {}) {
  let rng;
  let opts = {};
  if (typeof rngOrOpts === 'function') {
    rng = rngOrOpts;
  } else {
    opts = rngOrOpts || {};
    rng = opts.rng || createMulberry32(Date.now());
  }

  const baseAlpha = opts.alpha !== undefined ? opts.alpha : reactionTimeWeight(opts.rtMs);
  const itemA = summarizeItem(genomeA, 1);
  const itemB = summarizeItem(genomeB, 0);
  const turnId = (profile.rounds || 0) + 1;

  // Honest pre-update marginal prediction (integrating out posterior variance v so CUSUM is calibrated!)
  const rbfC = profile.useRbf ? (profile.rbfCenters || []) : [];
  const cA = buildCoreVector(itemA, rbfC);
  const cB = buildCoreVector(itemB, rbfC);
  const muDiff = scoreSummary(profile, itemA, true) - scoreSummary(profile, itemB, true);
  const coreSigma = ensureCoreSigma(profile);
  const nC = coreSigma.length;
  let vDiff = 0;
  for (let i = 0; i < nC; i++) {
    const di = cA[i] - cB[i];
    if (!di) continue;
    const row = coreSigma[i];
    let s = 0;
    for (let j = 0; j < nC; j++) s += row[j] * (cA[j] - cB[j]);
    vDiff += di * s;
  }
  const predLeftProb = sigmoid(muDiff / Math.sqrt(1 + (Math.PI / 8) * Math.max(0, vDiff)));
  let driftTriggered = false;
  let guessHit = null;
  let bothMode = null;
  let spawned = [];

  if (outcome === 'left' || outcome === 'right') {
    const pickedLeft = outcome === 'left';
    const predOutcomeProb = pickedLeft ? predLeftProb : 1 - predLeftProb;
    // Honest rolling holdout guess accuracy (only counts after round >= 1)
    if (profile.rounds >= 1) {
      guessHit = (predLeftProb >= 0.5) === pickedLeft;
      profile.guessHistory.push(guessHit);
      if (profile.guessHistory.length > 50) profile.guessHistory.shift();
    }
    // Monitor concept drift via CUSUM on predictive surprise (after initial 20-round Stage 1 exploration)
    if (profile.rounds >= 20) {
      driftTriggered = updateCusumAndDrift(profile, predOutcomeProb);
    }

    const winItem = pickedLeft ? itemA : itemB;
    const loseItem = pickedLeft ? itemB : itemA;
    const winGenome = pickedLeft ? genomeA : genomeB;
    profile.observations.push({
      turnId,
      round: turnId,
      type: 'pl',
      items: [winItem, loseItem],
      alpha: baseAlpha,
      driftDecay: 1.0,
    });
    pushChampion(profile, winGenome);

    // Register RBF prototype center via farthest-point rule when winner is far from existing centers
    // (captures bimodal second peak even when linear weights cancel near zero, while staying compact on unimodal!)
    const fastPick = Boolean(opts.rtMs && opts.rtMs < 1300);
    const farFromPriorCenters =
      profile.rounds >= 10 &&
      (profile.rbfCenters.length === 0 ||
        Math.min(...profile.rbfCenters.map((c) => Math.sqrt(sqDist12(winItem.x, c)))) > RBF_ELL * 1.45);
    const surprisingWin = profile.rounds >= 12 && predOutcomeProb < 0.42;
    if (profile.useRbf && (fastPick || surprisingWin || farFromPriorCenters)) {
      maybeRegisterRbfCenter(profile, winItem.x, false, winGenome);
    }
  } else if (outcome === 'both') {
    // Unified empty-option likelihood: A > \emptyset AND B > \emptyset (bias b absorbs acceptance threshold!)
    const itemANoPos = { ...itemA, pos: 0 };
    const itemBNoPos = { ...itemB, pos: 0 };
    profile.observations.push(
      { turnId, round: turnId, type: 'pl', items: [itemANoPos, null], alpha: baseAlpha, driftDecay: 1.0 },
      { turnId, round: turnId, type: 'pl', items: [itemBNoPos, null], alpha: baseAlpha, driftDecay: 1.0 }
    );
    pushChampion(profile, genomeA);
    pushChampion(profile, genomeB);

    // Check peak distance ||x_A - x_B|| vs RBF lengthscale ell (A1.1)
    const dist = Math.sqrt(sqDist12(itemA.x, itemB.x));
    if (dist > RBF_ELL) {
      // Far peaks: NO 50/50 mushy collapse! Spawn t=0.15 & t=0.85 children + register BOTH as RBF centers
      bothMode = 'far-peaks';
      maybeRegisterRbfCenter(profile, itemA.x, true, genomeA);
      maybeRegisterRbfCenter(profile, itemB.x, true, genomeB);
      const c1 = hybridizeGenomes(genomeA, genomeB, 0.15, { seed: Math.floor(rng() * 0xffffffff) });
      const c2 = hybridizeGenomes(genomeA, genomeB, 0.85, { seed: Math.floor(rng() * 0xffffffff) });
      spawned = [c1, c2];
      profile.offspringQueue.unshift(c1, c2);
    } else {
      // Near peaks: crisp 50/50 hybrid child + register midpoint/winner prototype
      bothMode = 'near-peaks';
      maybeRegisterRbfCenter(profile, itemA.x, false, genomeA);
      const child = hybridizeGenomes(genomeA, genomeB, 0.5, { seed: Math.floor(rng() * 0xffffffff) });
      spawned = [child];
      profile.offspringQueue.unshift(child);
    }
    while (profile.offspringQueue.length > 8) profile.offspringQueue.pop();
  } else if (outcome === 'neither') {
    // Unified empty-option likelihood: \emptyset > A AND \emptyset > B
    const itemANoPos = { ...itemA, pos: 0 };
    const itemBNoPos = { ...itemB, pos: 0 };
    profile.observations.push(
      { turnId, round: turnId, type: 'pl', items: [null, itemANoPos], alpha: 0.85 * baseAlpha, driftDecay: 1.0 },
      { turnId, round: turnId, type: 'pl', items: [null, itemBNoPos], alpha: 0.85 * baseAlpha, driftDecay: 1.0 }
    );
  } else if (outcome === 'tie') {
    // P2 Davidson Tie Likelihood: A and B are comparably attractive
    const itemANoPos = { ...itemA, pos: 0 };
    const itemBNoPos = { ...itemB, pos: 0 };
    profile.observations.push({
      turnId,
      round: turnId,
      type: 'tie',
      items: [itemANoPos, itemBNoPos],
      alpha: baseAlpha,
      driftDecay: 1.0,
    });
    pushChampion(profile, genomeA);
  }

  profile.rounds = turnId;
  while (profile.observations.length > MAX_OBSERVATIONS) {
    profile.observations.shift();
  }

  // Exact Laplace MAP refit (reset warm-start incl. stale residuals on drift so Newton jumps immediately to new track!)
  if (driftTriggered) {
    profile.weights.fill(0);
    profile.rbfWeights = profile.rbfWeights.map(() => 0);
    profile.residuals = {};
    profile.residualVars = {};
  }
  refitProfileLaplace(profile, driftTriggered ? 6 : 3);

  profile.history.push({
    round: profile.rounds,
    outcome,
    leftId: genomeA.archetypeId,
    rightId: genomeB.archetypeId,
    alpha: Number(baseAlpha.toFixed(2)),
    guessHit,
    driftTriggered,
    bothMode,
    ts: Date.now(),
  });
  if (profile.history.length > 200) profile.history.shift();

  return {
    profile,
    driftTriggered,
    bothMode,
    offspring: spawned,
    alpha: baseAlpha,
    guessHit,
    guessStats: getGuessAccuracy(profile, 10),
  };
}

/**
 * Registers a bookmarked favorite genome as a potential RBF prototype center & refits if added.
 */
export function registerFavoritePrototype(profile, genome) {
  if (!genome) return false;
  const x = genomeToVector12(genome);
  const added = maybeRegisterRbfCenter(profile, x, true, genome);
  if (added && profile.observations.length) {
    refitProfileLaplace(profile, 4);
  }
  return added;
}

/**
 * Exact Regret / Undo (P1 #10): pops all observations belonging to the last turn and refits cleanly.
 */
export function undoLastOutcome(profile) {
  if (!profile.observations.length) return false;
  const lastTurnId = profile.observations[profile.observations.length - 1].turnId;
  while (
    profile.observations.length > 0 &&
    profile.observations[profile.observations.length - 1].turnId === lastTurnId
  ) {
    profile.observations.pop();
  }
  const poppedHist = profile.history.pop();
  if (poppedHist && poppedHist.guessHit !== null && profile.guessHistory.length > 0) {
    profile.guessHistory.pop();
  }
  if (Array.isArray(profile.recentSurprise) && profile.recentSurprise.length > 0) {
    profile.recentSurprise.pop();
  }
  profile.rounds = Math.max(0, (profile.rounds || 1) - 1);
  profile.cusumS = 0;
  refitProfileLaplace(profile, 5);
  return true;
}

export function getFunnelStage(rounds) {
  if (rounds < 25) return { stage: 1, id: 'explore', label: '阶段 1 · 跨宇宙大探索 (1~25轮)' };
  if (rounds < 75) return { stage: 2, id: 'crossbreed', label: '阶段 2 · 优势家族混血 (26~75轮)' };
  return { stage: 3, id: 'refine', label: '阶段 3 · 毫米级精修 (76+轮)' };
}

/* =========================================================================
 * 3. Genetic Hybridization (0%..100%), Fine Mutation & Single-Gene Mutation
 * ========================================================================= */
export function hybridizeGenomes(genomeA, genomeB, t = 0.5, opts = {}) {
  const u = clamp(Number(t), 0, 1);
  const seed = opts.seed ?? (((genomeA.seed ^ genomeB.seed) + Math.round(u * 997)) >>> 0);

  const palette = u <= 0.02
    ? genomeA.palette
    : u >= 0.98
      ? genomeB.palette
      : blendPalettesOklch(genomeA.palette, genomeB.palette, u);

  if (opts.continuousOnly) {
    // Strictly preserve ALL discrete genes from genomeA (A3.1 Refine Track)
    return createGenome({
      ...genomeA,
      seed: genomeA.seed,
      palette,
      skinIntensity: genomeA.skinIntensity * (1 - u) + genomeB.skinIntensity * u,
      artOpacity: genomeA.artOpacity * (1 - u) + genomeB.artOpacity * u,
      density: genomeA.density * (1 - u) + genomeB.density * u,
      strokeWidth: genomeA.strokeWidth * (1 - u) + genomeB.strokeWidth * u,
      radius: Math.round(genomeA.radius * (1 - u) + genomeB.radius * u),
    });
  }

  // Standard cross-layer grafting (plus true 5-axis catalog / 8-axis synth crossbreeding!)
  const archetypeId =
    isLayoutCatalogId(genomeA.archetypeId) && isLayoutCatalogId(genomeB.archetypeId)
      ? crossbreedLayoutCatalogIds(genomeA.archetypeId, genomeB.archetypeId, u)
      : isSynthArchetypeId(genomeA.archetypeId) && isSynthArchetypeId(genomeB.archetypeId)
        ? crossbreedSynthIds(genomeA.archetypeId, genomeB.archetypeId, u)
        : u < 0.5
          ? genomeA.archetypeId
          : genomeB.archetypeId;
  const skinId = u < 0.35 ? genomeA.skinId : u > 0.65 ? genomeB.skinId : (u < 0.5 ? genomeB.skinId : genomeA.skinId);
  const artLayerId = u < 0.4 ? genomeA.artLayerId : genomeB.artLayerId;
  const artPlacement = u < 0.5 ? (genomeA.artPlacement || 'auto') : (genomeB.artPlacement || 'auto');
  const fontId = u < 0.55 ? genomeA.fontId : genomeB.fontId;
  const typoMode = u < 0.5 ? genomeA.typoMode : genomeB.typoMode;
  const annotation = u < 0.5 ? genomeA.annotation : genomeB.annotation;

  return createGenome({
    seed,
    archetypeId,
    skinId,
    skinIntensity: genomeA.skinIntensity * (1 - u) + genomeB.skinIntensity * u,
    artLayerId,
    artOpacity: genomeA.artOpacity * (1 - u) + genomeB.artOpacity * u,
    artPlacement,
    palette,
    fontId,
    typoMode,
    annotation,
    density: genomeA.density * (1 - u) + genomeB.density * u,
    strokeWidth: genomeA.strokeWidth * (1 - u) + genomeB.strokeWidth * u,
    radius: Math.round(genomeA.radius * (1 - u) + genomeB.radius * u),
  });
}

export function mutateGenome(genome, palettes, rng, strength = 0.35, constraints = {}) {
  const next = createGenome({ ...genome, seed: Math.floor(rng() * 0xffffffff) });
  const blockedArch = new Set(constraints.blockedArchetypes || []);
  const blockedFam = new Set(constraints.blockedFamilies || []);

  if (!constraints.lockedArchetype && rng() < strength * 0.65) {
    if (isLayoutCatalogId(genome.archetypeId) || (constraints.catalogRate ?? 0) >= 0.99) {
      next.archetypeId = mutateLayoutCatalogId(
        isLayoutCatalogId(genome.archetypeId)
          ? genome.archetypeId
          : randomLayoutCatalogId(rng, { lockedTopology: constraints.lockedTopology }),
        rng,
        { lockedTopology: constraints.lockedTopology }
      );
    } else if (isSynthArchetypeId(genome.archetypeId) || (constraints.synthRate ?? 0) >= 0.99) {
      next.archetypeId = mutateSynthId(
        isSynthArchetypeId(genome.archetypeId) ? genome.archetypeId : 'synth:0000100',
        rng,
        { lockedTopology: constraints.lockedTopology }
      );
    } else {
      const curArch = getArchetype(genome.archetypeId);
      const basePool = constraints.lockedTopology
        ? ALL_ARCHETYPES.filter((a) => (a.topology || 'top-title') === constraints.lockedTopology && !blockedArch.has(a.id) && !blockedFam.has(a.family))
        : ALL_ARCHETYPES.filter((a) => !blockedArch.has(a.id) && !blockedFam.has(a.family));
      const sameFam = basePool.filter((a) => a.family === curArch.family);
      const pool = rng() < 0.55 && sameFam.length > 1 ? sameFam : basePool;
      if (pool.length) next.archetypeId = pool[Math.floor(rng() * pool.length)].id;
    }
  }

  if (!constraints.lockedSkin && rng() < strength * 0.7) {
    const blockedSkins = new Set(constraints.blockedSkins || []);
    const pool = MATERIAL_SKINS.filter((s) => !blockedSkins.has(s.id));
    if (pool.length) next.skinId = pool[Math.floor(rng() * pool.length)].id;
  }

  if (!constraints.lockedArt && rng() < strength * 0.8) {
    const blockedArts = new Set(constraints.blockedArts || []);
    const pool = listArtLayers().filter((a) => !blockedArts.has(a.id));
    if (pool.length) next.artLayerId = pool[Math.floor(rng() * pool.length)].id;
  }

  if (!constraints.lockedPalette) {
    if (rng() < 0.7) {
      next.palette = mutatePaletteOklch(genome.palette, rng, strength * 0.75);
    } else if (Array.isArray(palettes) && palettes.length && rng() < 0.6) {
      next.palette = palettes[Math.floor(rng() * palettes.length)];
    } else {
      next.palette = generatePolinePalette({ seed: Math.floor(rng() * 0xffffffff) });
    }
  }

  if (!constraints.lockedFont && rng() < strength * 0.5) {
    next.fontId = FONT_PERSONALITIES[Math.floor(rng() * FONT_PERSONALITIES.length)].id;
  }
  if (rng() < strength * 0.45) {
    next.typoMode = TYPO_MODES[Math.floor(rng() * TYPO_MODES.length)].id;
  }
  if (rng() < strength * 0.5) {
    next.annotation = ANNOTATION_STYLES[Math.floor(rng() * ANNOTATION_STYLES.length)].id;
  }
  if (rng() < strength * 0.35) {
    next.artPlacement = ART_PLACEMENTS[Math.floor(rng() * ART_PLACEMENTS.length)].id;
  }

  next.density = clamp(next.density + (rng() - 0.5) * 0.35 * strength, 0.05, 0.95);
  next.strokeWidth = clamp(next.strokeWidth + (rng() - 0.5) * 1.4 * strength, 1.5, 4.6);
  next.radius = Math.round(clamp(next.radius + (rng() - 0.5) * 14 * strength, 0, 30));
  next.skinIntensity = clamp(next.skinIntensity + (rng() - 0.5) * 0.35 * strength, 0.2, 1);
  next.artOpacity = clamp(next.artOpacity + (rng() - 0.5) * 0.35 * strength, 0.2, 0.95);
  return next;
}

/**
 * Mutates EXACTLY ONE gene (used by hotkey `E` and Crossbreed 1D Slider track).
 */
export function mutateSingleGene(genome, palettes, rng, geneName = null, constraints = {}) {
  const options = [];
  if (!constraints.lockedArchetype) options.push('archetypeId');
  if (!constraints.lockedSkin) options.push('skinId');
  if (!constraints.lockedArt) options.push('artLayerId');
  if (!constraints.lockedPalette) options.push('palette');
  if (!constraints.lockedFont) options.push('fontId');
  const target = geneName || options[Math.floor(rng() * options.length)] || 'palette';
  const next = createGenome({ ...genome, seed: Math.floor(rng() * 0xffffffff) });

  if (target === 'archetypeId') {
    if (isLayoutCatalogId(genome.archetypeId)) {
      next.archetypeId = mutateLayoutCatalogId(genome.archetypeId, rng, { lockedTopology: constraints.lockedTopology });
    } else if (isSynthArchetypeId(genome.archetypeId)) {
      next.archetypeId = mutateSynthId(genome.archetypeId, rng, { lockedTopology: constraints.lockedTopology });
    } else {
      const blocked = new Set(constraints.blockedArchetypes || []);
      const blockedFam = new Set(constraints.blockedFamilies || []);
      const pool = ALL_ARCHETYPES.filter(
        (a) =>
          a.id !== genome.archetypeId &&
          !blocked.has(a.id) &&
          !blockedFam.has(a.family) &&
          (!constraints.lockedTopology || (a.topology || 'top-title') === constraints.lockedTopology) &&
          (!constraints.lockedFamily || a.family === constraints.lockedFamily)
      );
      if (pool.length) next.archetypeId = pool[Math.floor(rng() * pool.length)].id;
    }
  } else if (target === 'skinId') {
    const blocked = new Set(constraints.blockedSkins || []);
    const pool = MATERIAL_SKINS.filter((s) => s.id !== genome.skinId && !blocked.has(s.id));
    if (pool.length) next.skinId = pool[Math.floor(rng() * pool.length)].id;
  } else if (target === 'artLayerId') {
    const blocked = new Set(constraints.blockedArts || []);
    const pool = listArtLayers().filter((a) => a.id !== genome.artLayerId && !blocked.has(a.id));
    if (pool.length) next.artLayerId = pool[Math.floor(rng() * pool.length)].id;
  } else if (target === 'fontId') {
    const pool = FONT_PERSONALITIES.filter((f) => f.id !== genome.fontId);
    if (pool.length) next.fontId = pool[Math.floor(rng() * pool.length)].id;
  } else {
    next.palette = Array.isArray(palettes) && palettes.length && rng() < 0.75
      ? palettes[Math.floor(rng() * palettes.length)]
      : mutatePaletteOklch(genome.palette, rng, 0.45);
  }
  return { genome: next, mutatedGene: target };
}

/* =========================================================================
 * 4. SA-IGA Pool + Double Thompson Sampling + Exact GH-BALD + Random L/R
 * ========================================================================= */
function samePalette(palA, palB) {
  if (!palA || !palB) return false;
  if (palA === palB || (palA.hex && palA.hex === palB.hex)) return true;
  const hA = palA.hex, hB = palB.hex;
  if (!Array.isArray(hA) || !Array.isArray(hB) || hA.length !== hB.length) return false;
  for (let i = 0; i < hA.length; i++) if (hA[i] !== hB[i]) return false;
  return true;
}

function isAllowed(genome, constraints) {
  if (!constraints) return true;
  const arch = getArchetype(genome.archetypeId);
  if (constraints.lockedArchetype && genome.archetypeId !== constraints.lockedArchetype) return false;
  if (constraints.catalogRate >= 0.99 && !constraints.lockedArchetype && !isLayoutCatalogId(genome.archetypeId)) return false;
  if (constraints.catalogRate === 0 && !constraints.lockedArchetype && isLayoutCatalogId(genome.archetypeId)) return false;
  if (constraints.synthRate >= 0.99 && !constraints.lockedArchetype && !isSynthArchetypeId(genome.archetypeId)) return false;
  if (constraints.synthRate === 0 && !constraints.lockedArchetype && isSynthArchetypeId(genome.archetypeId)) return false;
  if (constraints.lockedTopology && (arch.topology || 'top-title') !== constraints.lockedTopology) return false;
  if (constraints.lockedFamily && arch.family !== constraints.lockedFamily) return false;
  if (constraints.lockedSkin && genome.skinId !== constraints.lockedSkin) return false;
  if (constraints.lockedArt && genome.artLayerId !== constraints.lockedArt) return false;
  if (constraints.lockedFont && genome.fontId !== constraints.lockedFont) return false;
  if (constraints.lockedPalette && !samePalette(genome.palette, constraints.lockedPalette)) return false;
  if (constraints.lockedCollection && genome.palette?.c !== constraints.lockedCollection) return false;
  if (constraints.blockedArchetypes?.includes(genome.archetypeId)) return false;
  if (constraints.blockedFamilies?.includes(arch.family)) return false;
  if (constraints.blockedSkins?.includes(genome.skinId)) return false;
  if (constraints.blockedArts?.includes(genome.artLayerId)) return false;
  return true;
}

function buildCandidatePools(profile, palettes, rng, poolSize, stage) {
  const c = profile.constraints || {};
  const harmonyTemp = stage.stage === 1 ? 0.35 : stage.stage === 2 ? 0.7 : 0.45;
  const randomFloorCount = Math.round(poolSize * 0.35);
  const exploitCount = Math.max(24, poolSize - randomFloorCount);

  const exploitPool = [];
  while (profile.offspringQueue.length > 0 && exploitPool.length < 3) {
    const child = profile.offspringQueue.shift();
    if (isAllowed(child, c)) exploitPool.push(child);
  }

  // Keep discovered RBF mode prototypes alive in exploitPool so secondary peaks never starve!
  if (profile.useRbf && Array.isArray(profile.rbfPrototypes)) {
    for (let k = 0; k < profile.rbfPrototypes.length; k++) {
      const proto = profile.rbfPrototypes[k];
      if (!proto || !isAllowed(proto, c)) continue;
      if ((profile.rbfWeights?.[k] ?? 0) < -0.15) continue;
      exploitPool.push(proto);
      exploitPool.push(mutateGenome(proto, palettes, rng, 0.18, c));
    }
  }

  const champs = profile.champions.filter((g) => isAllowed(g, c));
  const grammars = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10'];
  // During drift recovery cooldown, temporarily reopen broad Stage 1 exploration!
  const effectiveStage = profile.driftCooldown > 0 ? 1 : stage.stage;
  // Precompute champion 12D vectors once per Stage-2 round instead of ~112x inside the loop!
  const champVecs = effectiveStage === 2 && champs.length >= 2
    ? champs.slice(0, 12).map((g) => genomeToVector12(g))
    : null;

  for (let i = exploitPool.length; i < exploitCount; i++) {
    if (effectiveStage === 1) {
      const fam = ARCHETYPE_FAMILIES[i % ARCHETYPE_FAMILIES.length].id;
      const gram = grammars[i % grammars.length];
      if (champs.length >= 2 && rng() < 0.20) {
        const p1 = champs[Math.floor(rng() * Math.min(6, champs.length))];
        const p2 = champs[Math.floor(rng() * Math.min(8, champs.length))];
        exploitPool.push(
          mutateGenome(hybridizeGenomes(p1, p2, 0.3 + rng() * 0.4, { seed: Math.floor(rng() * 0xffffffff) }), palettes, rng, 0.45, c)
        );
      } else {
        // v1.3.0 Fair Full-Library Exploration: 68% uniform across all 105 archetypes (prevents tiny-grammar monopoly!),
        // 16% grammar-stratified, 16% family-stratified so every archetype gets genuine first-class exposure.
        const mod = i % 6;
        exploitPool.push(
          randomGenome(palettes, {
            seed: Math.floor(rng() * 0xffffffff),
            rng,
            constraints: c,
            harmonyTemp,
            preferGrammar: mod === 0 ? gram : undefined,
            preferFamily: mod === 1 ? fam : undefined,
          })
        );
      }
    } else if (effectiveStage === 2) {
      if (champs.length >= 2 && rng() < 0.64) {
        const i1 = Math.floor(rng() * Math.min(8, champs.length));
        const i2 = Math.floor(rng() * Math.min(12, champs.length));
        const p1 = champs[i1];
        const p2 = champs[i2];
        // Never 50/50 collapse two far-peak champions; stay close to one peak when dist > RBF_ELL!
        const dist = Math.sqrt(sqDist12(champVecs[i1], champVecs[i2]));
        const tBlend = dist > RBF_ELL ? (rng() < 0.5 ? 0.15 : 0.85) : 0.25 + rng() * 0.5;
        const child = hybridizeGenomes(p1, p2, tBlend, { seed: Math.floor(rng() * 0xffffffff) });
        exploitPool.push(mutateGenome(child, palettes, rng, 0.30, c));
      } else {
        exploitPool.push(randomGenome(palettes, { seed: Math.floor(rng() * 0xffffffff), rng, constraints: c, harmonyTemp }));
      }
    } else {
      if (champs.length >= 1 && rng() < 0.85) {
        const p1 = champs[Math.floor(rng() * Math.min(6, champs.length))];
        exploitPool.push(mutateGenome(p1, palettes, rng, 0.16, c));
      } else {
        exploitPool.push(randomGenome(palettes, { seed: Math.floor(rng() * 0xffffffff), rng, constraints: c, harmonyTemp }));
      }
    }
  }

  // 35% harmony-filtered random floor ONLY for BALD challenger B selection (never pollutes exploit A!)
  // Uses mostly uniform full-library draws + periodic grammar sweep so all 105 archetypes compete fairly.
  const randomFloor = [];
  for (let i = 0; i < randomFloorCount; i++) {
    randomFloor.push(
      randomGenome(palettes, {
        seed: Math.floor(rng() * 0xffffffff),
        rng,
        constraints: c,
        harmonyTemp: 0.35,
        preferGrammar: i % 4 === 0 ? grammars[i % grammars.length] : undefined,
      })
    );
  }

  return { exploitPool, challengerPool: [...exploitPool, ...randomFloor] };
}

/**
 * Extracts O(1) anti-repetition exposure & cooldown counters from `profile.history`
 * (zero extra schema fields, zero getArchetype overhead for synth IDs).
 */
function buildExposureCooldown(profile) {
  const seenArch = new Map();
  const recentArchAge = new Map(); // 1 = appeared last round .. 10 = 10 rounds ago
  const recentSynthPlace = new Map();
  const recentSynthPart = new Map();
  const recentLayoutZone = new Map();
  const recentLayoutHead = new Map();
  const gramCounts = new Map();
  const topoCounts = new Map();

  const hist = Array.isArray(profile.history) ? profile.history : [];
  const total = hist.length;
  const trackGramTopo = (profile.rounds || 0) < 50;

  for (let idx = 0; idx < total; idx++) {
    const h = hist[idx];
    const age = total - idx; // 1 for most recent round
    const ids = [h.leftId, h.rightId];
    for (let k = 0; k < 2; k++) {
      const id = ids[k];
      if (!id) continue;
      seenArch.set(id, (seenArch.get(id) || 0) + 1);
      if (age <= 10) {
        const prevAge = recentArchAge.get(id);
        if (!prevAge || age < prevAge) recentArchAge.set(id, age);
      }
      if (id.startsWith('synth:') && id.length >= 8 && age <= 6) {
        const partCh = id.charCodeAt(6);
        const placeCh = id.charCodeAt(7);
        recentSynthPart.set(partCh, (recentSynthPart.get(partCh) || 0) + 1);
        recentSynthPlace.set(placeCh, (recentSynthPlace.get(placeCh) || 0) + 1);
      } else if (id.startsWith('layout:') && id.length >= 9 && age <= 8) {
        const zCh = id.charCodeAt(7);
        const hCh = id.charCodeAt(8);
        recentLayoutZone.set(zCh, (recentLayoutZone.get(zCh) || 0) + 1);
        recentLayoutHead.set(hCh, (recentLayoutHead.get(hCh) || 0) + 1);
      }
      if (trackGramTopo) {
        const m = getArchetype(id);
        if (m?.grammar) gramCounts.set(m.grammar, (gramCounts.get(m.grammar) || 0) + 1);
        if (m?.topology) topoCounts.set(m.topology, (topoCounts.get(m.topology) || 0) + 1);
      }
    }
  }
  return {
    seenArch,
    recentArchAge,
    recentSynthPlace,
    recentSynthPart,
    recentLayoutZone,
    recentLayoutHead,
    gramCounts,
    topoCounts,
  };
}

/**
 * Generates the next maximally informative (left, right) duel in < 2ms:
 *  - Exploit candidate A: Thompson Sampling from full core + residual posterior over `exploitPool`
 *  - Challenger B: Exact 5-point GH-BALD over `exploitPool + 35% harmony-filtered randomFloor`
 *  - Randomized Left/Right placement (P0 #4) so position preference never contaminates w!
 */
export function selectNextPair(profile, palettes, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed ?? ((Date.now() + profile.rounds * 7919) >>> 0));
  const poolSize = opts.poolSize ?? 140;
  const stage = getFunnelStage(profile.rounds);
  const c = profile.constraints || {};

  const { exploitPool, challengerPool } = buildCandidatePools(profile, palettes, rng, poolSize, stage);
  const rbfCenters = profile.useRbf ? (profile.rbfCenters || []) : [];
  const coreSigma = ensureCoreSigma(profile);
  const nC = coreSigma.length;
  const wC = coreWeightVector(profile);
  const resW = profile.residuals || {};
  const resV = profile.residualVars || {};

  // Embed all candidates once & precompute exact utilities (avoids duplicate work inside BALD loop!)
  const summaries = challengerPool.map((g) => summarizeItem(g, 0));
  const coreVecs = summaries.map((s) => buildCoreVector(s, rbfCenters));
  const candUtils = new Float64Array(challengerPool.length);
  for (let i = 0; i < challengerPool.length; i++) {
    let u = dot(wC, coreVecs[i]);
    if (profile.useResiduals) {
      const ks = summaries[i].keys;
      for (let t = 0; t < ks.length; t++) {
        const rw = resW[ks[t]];
        if (rw) u += rw;
      }
    }
    candUtils[i] = u;
  }

  // Thompson sample w_tilde ~ N(w_core, tau^2 * Sigma_core) (boosted 1.3x during drift recovery!)
  const L = cholesky(coreSigma);
  const driftMult = profile.driftCooldown > 0 ? 1.3 : 1.0;
  const tau = (0.55 + profile.exploration * 0.95) * driftMult;
  const z = new Float64Array(nC);
  for (let i = 0; i < nC; i++) z[i] = randNormal(rng);
  const wTilde = new Float64Array(nC);
  for (let i = 0; i < nC; i++) {
    let shift = 0;
    const Li = L[i];
    for (let j = 0; j <= i; j++) shift += Li[j] * z[j];
    wTilde[i] = wC[i] + tau * shift;
  }
  wTilde[IDX_POS] = 0; // Never select based on position bias

  // Sample residual noise once per active candidate key for Thompson A
  const resSampleCache = new Map();
  const sampleRes = (key) => {
    if (resSampleCache.has(key)) return resSampleCache.get(key);
    const mean = resW[key] || 0;
    const vr = resV[key] ?? residualPriorVar(key);
    const val = mean + tau * Math.sqrt(vr) * randNormal(rng);
    resSampleCache.set(key, val);
    return val;
  };

  // Build O(1) anti-repetition exposure & cooldown counters (prevents the same few layouts repeating!)
  const {
    seenArch,
    recentArchAge,
    recentSynthPlace,
    recentSynthPart,
    recentLayoutZone,
    recentLayoutHead,
    gramCounts,
    topoCounts,
  } = buildExposureCooldown(profile);
  const applyCooldown = !c.lockedArchetype && stage.stage < 3;

  // Pick exploit candidate A strictly from exploitPool (indices 0..exploitPool.length-1)
  let bestA = 0;
  let bestAScore = -Infinity;
  for (let i = 0; i < exploitPool.length; i++) {
    let s = dot(wTilde, coreVecs[i]);
    if (profile.useResiduals) {
      const ks = summaries[i].keys;
      for (let t = 0; t < ks.length; t++) s += sampleRes(ks[t]);
    }
    if (applyCooldown) {
      const aId = exploitPool[i].archetypeId;
      const age = recentArchAge.get(aId);
      if (age) s -= (11 - age) * (stage.stage === 1 ? 0.38 : 0.22);
      const totalSeen = seenArch.get(aId) || 0;
      if (totalSeen > 0 && stage.stage === 1) s -= Math.min(1.6, totalSeen * 0.42);
      if (aId.startsWith('synth:') && aId.length >= 8) {
        const plRep = recentSynthPlace.get(aId.charCodeAt(7)) || 0;
        const paRep = recentSynthPart.get(aId.charCodeAt(6)) || 0;
        if (plRep > 0) s -= plRep * 0.28;
        if (paRep > 1) s -= (paRep - 1) * 0.16;
      } else if (aId.startsWith('layout:') && aId.length >= 9) {
        const zRep = recentLayoutZone.get(aId.charCodeAt(7)) || 0;
        const hRep = recentLayoutHead.get(aId.charCodeAt(8)) || 0;
        if (zRep > 0) s -= zRep * 0.32;
        if (hRep > 0) s -= hRep * 0.22;
      }
    }
    if (s > bestAScore) {
      bestAScore = s;
      bestA = i;
    }
  }

  // Pick challenger B across full challengerPool (including 35% harmony-filtered random floor) via exact GH-BALD
  const cA = coreVecs[bestA];
  const keysA = summaries[bestA].keys;
  const uA = candUtils[bestA];
  const archA = challengerPool[bestA].archetypeId;
  const gramA = summaries[bestA].grammar;
  const topoA = summaries[bestA].topology;
  const placeA = archA.startsWith('synth:') && archA.length >= 8 ? archA.charCodeAt(7) : -1;
  const lZoneA = archA.startsWith('layout:') && archA.length >= 9 ? archA.charCodeAt(7) : -1;
  const lHeadA = archA.startsWith('layout:') && archA.length >= 9 ? archA.charCodeAt(8) : -1;

  let bestB = (bestA + 1) % challengerPool.length;
  let bestBald = -Infinity;
  let fallbackB = bestB;
  let fallbackBald = -Infinity;
  const preferCrossTopo = !c.lockedArchetype && !c.lockedFamily && !c.lockedTopology && profile.rounds < 50;
  const dC = new Float64Array(nC);

  for (let i = 0; i < challengerPool.length; i++) {
    if (i === bestA) continue;
    if (!c.lockedArchetype && challengerPool[i].archetypeId === archA && stage.stage < 3) continue;
    const gramB = summaries[i].grammar;
    const topoB = summaries[i].topology;
    if (!c.lockedArchetype && !c.lockedFamily && !c.lockedTopology && stage.stage <= 2 && gramB === gramA) continue;

    const cB = coreVecs[i];
    for (let k = 0; k < nC; k++) dC[k] = cA[k] - cB[k];
    dC[IDX_POS] = 0;

    const mu = uA - candUtils[i];
    let v = 0;
    for (let r = 0; r < nC; r++) {
      const dr = dC[r];
      if (!dr) continue;
      const row = coreSigma[r];
      let s = 0;
      for (let j = 0; j < nC; j++) s += row[j] * dC[j];
      v += dr * s;
    }
    if (profile.useResiduals) {
      const keysB = summaries[i].keys;
      const aClassic = keysA.length === 6;
      const bClassic = keysB.length === 6;
      if (aClassic === bClassic && keysA.length === keysB.length) {
        for (let t = 0; t < keysA.length; t++) {
          const ka = keysA[t];
          const kb = keysB[t];
          if (ka !== kb) {
            v += resV[ka] ?? residualPriorVar(ka);
            v += resV[kb] ?? residualPriorVar(kb);
          }
        }
      } else {
        const offA = aClassic ? 1 : 0;
        const offB = bClassic ? 1 : 0;
        for (let t = 0; t < 5; t++) {
          const ka = keysA[offA + t];
          const kb = keysB[offB + t];
          if (ka !== kb) {
            v += resV[ka] ?? residualPriorVar(ka);
            v += resV[kb] ?? residualPriorVar(kb);
          }
        }
        if (aClassic) v += resV[keysA[0]] ?? residualPriorVar(keysA[0]);
        else for (let t = 5; t < keysA.length; t++) v += resV[keysA[t]] ?? residualPriorVar(keysA[t]);
        if (bClassic) v += resV[keysB[0]] ?? residualPriorVar(keysB[0]);
        else for (let t = 5; t < keysB.length; t++) v += resV[keysB[t]] ?? residualPriorVar(keysB[t]);
      }
    }

    // Exact 5-point GH-BALD + unseen-archetype fair novelty + sliding cooldown against recent repeats
    const baseBald = baldGH(mu, Math.max(1e-9, v));
    const archB = challengerPool[i].archetypeId;
    const seenG = gramCounts.get(gramB) || 0;
    const seenT = topoCounts.get(topoB) || 0;
    const seenA = seenArch.get(archB) || 0;
    let novelMult = profile.rounds < 60
      ? (1 + 1.5 / (1 + seenA * 1.4)) * (1 + 0.65 / (1 + seenG * 0.55)) * (1 + 0.85 / (1 + seenT * 0.65))
      : 1.0;
    if (applyCooldown) {
      const ageB = recentArchAge.get(archB);
      if (ageB) novelMult *= ageB <= 4 ? 0.14 : 0.38;
      if (archB.startsWith('synth:') && archB.length >= 8) {
        const plB = archB.charCodeAt(7);
        if (plB === placeA) novelMult *= 0.22;
        const plRep = recentSynthPlace.get(plB) || 0;
        if (plRep > 0) novelMult *= 1 / (1 + plRep * 0.85);
      } else if (archB.startsWith('layout:') && archB.length >= 9) {
        const zB = archB.charCodeAt(7);
        const hB = archB.charCodeAt(8);
        if (zB === lZoneA) novelMult *= 0.18;
        if (hB === lHeadA) novelMult *= 0.45;
        const zRep = recentLayoutZone.get(zB) || 0;
        const hRep = recentLayoutHead.get(hB) || 0;
        if (zRep > 0) novelMult *= 1 / (1 + zRep * 0.90);
        if (hRep > 0) novelMult *= 1 / (1 + hRep * 0.45);
      }
    }
    const sc = baseBald * novelMult;

    if (sc > fallbackBald) {
      fallbackBald = sc;
      fallbackB = i;
    }
    if (preferCrossTopo && topoB === topoA) continue;
    if (sc > bestBald) {
      bestBald = sc;
      bestB = i;
    }
  }
  if (bestBald === -Infinity) {
    bestB = fallbackB;
    bestBald = fallbackBald;
  }

  const candA = challengerPool[bestA];
  const candB = challengerPool[bestB];

  // P0 #4: Unbiased 50/50 left-right randomization!
  const swap = rng() < 0.5;
  const left = swap ? candB : candA;
  const right = swap ? candA : candB;

  return {
    left,
    right,
    exploitSide: swap ? 'right' : 'left',
    stage,
    predictedLeftWinProb: Number(predictWinProb(profile, left, right, { includePosBias: true }).toFixed(3)),
    baldScore: Number(Math.max(0, bestBald).toFixed(4)),
  };
}

/* =========================================================================
 * 5. P2: 2x2 Quad (K = 4) Plackett-Luce Blind-Pick Mode
 * ========================================================================= */
export function selectNextQuad(profile, palettes, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed ?? ((Date.now() + profile.rounds * 9973) >>> 0));
  const stage = getFunnelStage(profile.rounds);
  const { exploitPool, challengerPool } = buildCandidatePools(profile, palettes, rng, 120, stage);
  const rbfCenters = profile.useRbf ? (profile.rbfCenters || []) : [];
  const coreSigma = ensureCoreSigma(profile);
  const nC = coreSigma.length;
  const wC = coreWeightVector(profile);
  const summaries = challengerPool.map((g) => summarizeItem(g, 0));
  const coreVecs = summaries.map((s) => buildCoreVector(s, rbfCenters));

  const chosenIndices = [];
  const chosenArchs = new Set();
  const chosenSynthPlaces = new Set();
  const { recentArchAge, seenArch } = buildExposureCooldown(profile);
  const quadCooldown = !profile.constraints?.lockedArchetype && stage.stage < 3;

  // Slot 0: Thompson exploit champion (with anti-repetition cooldown)
  const L = cholesky(coreSigma);
  const tau = 0.55 + profile.exploration * 0.9;
  const pickThompson = (maxIdx) => {
    const z = Array.from({ length: nC }, () => randNormal(rng));
    const wt = new Float64Array(nC);
    for (let i = 0; i < nC; i++) {
      let sh = 0;
      for (let j = 0; j <= i; j++) sh += L[i][j] * z[j];
      wt[i] = wC[i] + tau * sh;
    }
    wt[IDX_POS] = 0;
    let best = 0;
    let bestS = -Infinity;
    for (let i = 0; i < maxIdx; i++) {
      if (chosenIndices.includes(i)) continue;
      const aId = challengerPool[i].archetypeId;
      if (chosenArchs.has(aId) && !profile.constraints?.lockedArchetype) continue;
      let s = dot(wt, coreVecs[i]);
      if (quadCooldown) {
        const age = recentArchAge.get(aId);
        if (age) s -= (11 - age) * 0.30;
      }
      if (s > bestS) { bestS = s; best = i; }
    }
    return best;
  };

  const i0 = pickThompson(exploitPool.length);
  chosenIndices.push(i0);
  chosenArchs.add(challengerPool[i0].archetypeId);
  if (challengerPool[i0].archetypeId.startsWith('synth:') && challengerPool[i0].archetypeId.length >= 8) {
    chosenSynthPlaces.add(challengerPool[i0].archetypeId.charCodeAt(7));
  }

  // Slots 1..3: Greedy max-BALD vs already chosen set + cross-placement & cooldown diversity
  while (chosenIndices.length < 4) {
    let bestIdx = -1;
    let bestScore = -Infinity;
    for (let i = 0; i < challengerPool.length; i++) {
      if (chosenIndices.includes(i)) continue;
      const aId = challengerPool[i].archetypeId;
      if (chosenArchs.has(aId) && !profile.constraints?.lockedArchetype) continue;
      let minBald = Infinity;
      const uI = scoreSummary(profile, summaries[i], false);
      for (const prev of chosenIndices) {
        const dC = new Float64Array(nC);
        for (let k = 0; k < nC; k++) dC[k] = coreVecs[prev][k] - coreVecs[i][k];
        dC[IDX_POS] = 0;
        let v = 0;
        for (let r = 0; r < nC; r++) {
          const dr = dC[r];
          if (!dr) continue;
          const row = coreSigma[r];
          let s = 0;
          for (let j = 0; j < nC; j++) s += row[j] * dC[j];
          v += dr * s;
        }
        const mu = scoreSummary(profile, summaries[prev], false) - uI;
        const b = baldGH(mu, Math.max(1e-9, v));
        if (b < minBald) minBald = b;
      }
      let score = minBald;
      if (quadCooldown) {
        const age = recentArchAge.get(aId);
        if (age) score *= age <= 4 ? 0.20 : 0.50;
        score *= 1 + 1.0 / (1 + (seenArch.get(aId) || 0) * 1.2);
        if (aId.startsWith('synth:') && aId.length >= 8 && chosenSynthPlaces.has(aId.charCodeAt(7))) {
          score *= 0.25;
        }
      }
      if (score > bestScore) { bestScore = score; bestIdx = i; }
    }
    if (bestIdx < 0) bestIdx = (chosenIndices[chosenIndices.length - 1] + 1) % challengerPool.length;
    chosenIndices.push(bestIdx);
    const chosenId = challengerPool[bestIdx].archetypeId;
    chosenArchs.add(chosenId);
    if (chosenId.startsWith('synth:') && chosenId.length >= 8) chosenSynthPlaces.add(chosenId.charCodeAt(7));
  }

  // Fisher-Yates shuffle across the 4 slots (position unbiased!)
  const items = chosenIndices.map((idx) => challengerPool[idx]);
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return { items, stage };
}

export function recordQuadOutcome(profile, items, chosenIndex, opts = {}) {
  if (!Array.isArray(items) || chosenIndex < 0 || chosenIndex >= items.length) return { profile };
  const alpha = opts.alpha !== undefined ? opts.alpha : reactionTimeWeight(opts.rtMs);
  const chosen = items[chosenIndex];
  const others = items.filter((_, i) => i !== chosenIndex);
  const turnId = (profile.rounds || 0) + 1;

  const summaries = [chosen, ...others].map((g) => summarizeItem(g, 0));
  profile.observations.push({
    turnId,
    round: turnId,
    type: 'pl',
    items: summaries,
    alpha,
    driftDecay: 1.0,
  });
  pushChampion(profile, chosen);
  maybeRegisterRbfCenter(profile, summaries[0].x, false, chosen);

  profile.rounds = turnId;
  while (profile.observations.length > MAX_OBSERVATIONS) profile.observations.shift();
  refitProfileLaplace(profile, 3);

  profile.history.push({
    round: profile.rounds,
    outcome: `quad-${chosenIndex}`,
    leftId: chosen.archetypeId,
    rightId: others[0]?.archetypeId || '',
    alpha: Number(alpha.toFixed(2)),
    guessHit: null,
    driftTriggered: false,
    ts: Date.now(),
  });
  if (profile.history.length > 200) profile.history.shift();
  return { profile, chosen, alpha };
}

/* =========================================================================
 * 6. SIGGRAPH 1D Sequential Line Search: Dual-Track + 9-Frame PL (A3)
 * ========================================================================= */
const FILMSTRIP_TS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0];

/**
 * Applies a continuous 8D parameter delta (dL, dC, dH, density, skinIntensity, artOpacity, strokeWidth, radius)
 * to `baseGenome` while keeping ALL discrete genes 100% invariant (A3.1 Refine Track).
 */
function applyContinuousDelta(baseGenome, delta) {
  const [dL, dC, dH, dDens, dSkin, dArt, dStroke, dRad] = delta;
  const srcHex = baseGenome.palette.hex.map(normalizeHex);
  const shiftedHex = srcHex.map((h, idx) => {
    const o = hexToOklch(h);
    const lFactor = idx === 0 ? 0.55 : 1.0;
    return oklchToHex(
      clamp(o.L + dL * lFactor, 0.04, 0.98),
      clamp(o.C + dC, 0, 0.34),
      (o.H + dH + 360) % 360
    );
  });
  return createGenome({
    ...baseGenome,
    seed: baseGenome.seed,
    palette: {
      ...baseGenome.palette,
      id: `${baseGenome.palette.id}-ref`,
      hex: shiftedHex,
    },
    density: clamp((baseGenome.density ?? 0.5) + dDens, 0.05, 0.95),
    skinIntensity: clamp((baseGenome.skinIntensity ?? 0.72) + dSkin, 0.18, 1.0),
    artOpacity: clamp((baseGenome.artOpacity ?? 0.62) + dArt, 0.18, 0.95),
    strokeWidth: clamp((baseGenome.strokeWidth ?? 3.2) + dStroke, 1.5, 4.8),
    radius: Math.round(clamp((baseGenome.radius ?? 16) + dRad, 0, 32)),
  });
}

/**
 * Computes maximum-uncertainty continuous direction delta = argmax_{||delta||=1} delta^T J^T Sigma J delta
 * via finite-difference Jacobian J (8 x 12) + power iteration (A3.1).
 */
function computePrincipalContinuousDelta(profile, baseGenome) {
  const scales = [0.16, 0.09, 55, 0.32, 0.28, 0.28, 1.1, 10]; // physical ranges for the 8 continuous params
  const eps = 0.2;
  const x0 = genomeToVector12(baseGenome);
  const P = scales.length;
  // Jacobian J[p][d] = dx_d / du_p (in normalized unit parameter space)
  const J = Array.from({ length: P }, () => new Float64Array(DIM_COUNT));
  for (let p = 0; p < P; p++) {
    const dp = new Array(P).fill(0);
    dp[p] = eps * scales[p];
    const x1 = genomeToVector12(applyContinuousDelta(baseGenome, dp));
    for (let d = 0; d < DIM_COUNT; d++) {
      J[p][d] = (x1[d] - x0[d]) / eps;
    }
  }

  // M = J * Sigma_12 * J^T (P x P)
  const Sigma = profile.sigma || identityMatrix(DIM_COUNT, 1);
  const M = Array.from({ length: P }, () => new Float64Array(P));
  for (let i = 0; i < P; i++) {
    const SJ = new Float64Array(DIM_COUNT);
    for (let d = 0; d < DIM_COUNT; d++) {
      let s = 0;
      const row = Sigma[d];
      for (let k = 0; k < DIM_COUNT; k++) s += row[k] * J[i][k];
      SJ[d] = s;
    }
    for (let j = 0; j < P; j++) {
      let s = 0;
      for (let d = 0; d < DIM_COUNT; d++) s += J[j][d] * SJ[d];
      M[i][j] = s;
    }
  }

  // Power iteration for top eigenvector of M
  let v = Float64Array.from([0.4, 0.4, 0.4, 0.35, 0.25, 0.25, 0.2, 0.3]);
  for (let it = 0; it < 12; it++) {
    const nv = new Float64Array(P);
    let norm = 0;
    for (let i = 0; i < P; i++) {
      let s = 0;
      for (let j = 0; j < P; j++) s += M[i][j] * v[j];
      nv[i] = s;
      norm += s * s;
    }
    norm = Math.sqrt(norm);
    if (norm < 1e-10) break;
    for (let i = 0; i < P; i++) v[i] = nv[i] / norm;
  }

  // Map unit eigenvector to physical parameter delta, capped so 20-step sweep stays silky (step <= 0.06 in 12D)
  const physDelta = scales.map((sc, p) => v[p] * sc);
  const endCand = applyContinuousDelta(baseGenome, physDelta);
  const dist = Math.sqrt(sqDist12(x0, genomeToVector12(endCand)));
  const maxTotalDist = 0.85; // ensures 21-step adjacent 12D step <= 0.055 <= 0.08!
  const shrink = dist > maxTotalDist ? maxTotalDist / dist : 1.0;
  let scaledDelta = physDelta.map((x) => x * shrink);

  // Guard actual 20-step continuous hybridization grid against nonlinear OKLCH / palette curvature spikes
  for (let guard = 0; guard < 6; guard++) {
    const endB = applyContinuousDelta(baseGenome, scaledDelta);
    let prev = genomeToVector12(hybridizeGenomes(baseGenome, endB, 0, { continuousOnly: true }));
    let maxAdj = 0;
    for (let s = 1; s <= 20; s++) {
      const cur = genomeToVector12(hybridizeGenomes(baseGenome, endB, s / 20, { continuousOnly: true }));
      const step = Math.sqrt(sqDist12(prev, cur));
      if (step > maxAdj) maxAdj = step;
      prev = cur;
    }
    if (maxAdj <= 0.072) break;
    const factor = Math.min(0.65, 0.068 / maxAdj);
    scaledDelta = scaledDelta.map((x) => x * factor);
  }
  return scaledDelta;
}

/**
 * Builds a 1D search segment [endA, endB]:
 *  - `mode: 'refine'` (default): shares 100% of discrete genes; varies ONLY continuous parameters along
 *    maximum-uncertainty Jacobian eigenvector (zero flicker, adjacent 12D distance <= 0.08).
 *  - `mode: 'crossbreed'`: differs in AT MOST 1 discrete gene; UI crossfades in t in [0.42, 0.58].
 */
export function createLineSearchSegment(profile, palettes, opts = {}) {
  const rng = opts.rng || createMulberry32(opts.seed ?? ((Date.now() + 4242) >>> 0));
  const mode = opts.mode === 'crossbreed' ? 'crossbreed' : 'refine';
  const c = profile.constraints || {};

  // Select endA = current MAP posterior champion
  const pool = [];
  for (const g of [...profile.favorites.slice(0, 6), ...profile.champions.slice(0, 12)]) {
    if (isAllowed(g, c)) pool.push(g);
  }
  while (pool.length < 48) {
    if (profile.champions.length && rng() < 0.55) {
      pool.push(mutateGenome(profile.champions[Math.floor(rng() * Math.min(6, profile.champions.length))], palettes, rng, 0.3, c));
    } else {
      pool.push(randomGenome(palettes, { seed: Math.floor(rng() * 0xffffffff), rng, constraints: c, harmonyTemp: 0.35 }));
    }
  }

  let endA = pool[0];
  let bestScore = -Infinity;
  for (const g of pool) {
    const s = scoreGenome(profile, g);
    if (s > bestScore) { bestScore = s; endA = g; }
  }

  if (mode === 'refine') {
    const delta = computePrincipalContinuousDelta(profile, endA);
    const endB = applyContinuousDelta(endA, delta);
    return {
      mode: 'refine',
      endA,
      endB,
      mutatedGene: null,
      delta,
    };
  }

  // Crossbreed track: sample candidate endBs differing by EXACTLY 1 discrete gene and pick max GH-BALD
  let bestB = null;
  let bestGene = 'archetypeId';
  let bestScoreB = -Infinity;
  const sumA = summarizeItem(endA, 0);
  const rbfC = profile.useRbf ? (profile.rbfCenters || []) : [];
  const cA = buildCoreVector(sumA, rbfC);
  const coreSigma = ensureCoreSigma(profile);
  const nC = coreSigma.length;
  const uA = scoreSummary(profile, sumA, false);

  for (let i = 0; i < 20; i++) {
    const { genome: cand, mutatedGene } = mutateSingleGene(endA, palettes, rng, null, c);
    if (rng() > harmonyAcceptProb(cand, 1.5)) continue;
    const sumB = summarizeItem(cand, 0);
    const cB = buildCoreVector(sumB, rbfC);
    const dC = new Float64Array(nC);
    for (let k = 0; k < nC; k++) dC[k] = cA[k] - cB[k];
    dC[IDX_POS] = 0;
    let v = 0;
    for (let r = 0; r < nC; r++) {
      let s = 0;
      const row = coreSigma[r];
      for (let j = 0; j < nC; j++) s += row[j] * dC[j];
      v += dC[r] * s;
    }
    const sc = baldGH(uA - scoreSummary(profile, sumB, false), Math.max(1e-9, v));
    if (sc > bestScoreB) {
      bestScoreB = sc;
      bestB = cand;
      bestGene = mutatedGene;
    }
  }
  if (!bestB) {
    const fb = mutateSingleGene(endA, palettes, rng, 'skinId', c);
    bestB = fb.genome;
    bestGene = fb.mutatedGene;
  }

  return {
    mode: 'crossbreed',
    endA,
    endB: bestB,
    mutatedGene: bestGene,
  };
}

/**
 * Evaluates a point t in [0, 1] along the 1D slider segment.
 * In `refine` mode: 100% continuous interpolation with ZERO discrete gene jumps!
 * In `crossbreed` mode: returns continuous blend + crossfade alpha info in [0.42, 0.58].
 */
export function evaluateLineSearchPoint(segment, t) {
  const u = clamp(Number(t), 0, 1);
  if (segment.mode === 'refine') {
    return hybridizeGenomes(segment.endA, segment.endB, u, { continuousOnly: true });
  }
  // Crossbreed mode: at most 1 discrete gene differs between endA and endB
  const palette = u <= 0.02
    ? segment.endA.palette
    : u >= 0.98
      ? segment.endB.palette
      : blendPalettesOklch(segment.endA.palette, segment.endB.palette, u);
  const src = u < 0.5 ? segment.endA : segment.endB;
  return createGenome({
    ...src,
    seed: segment.endA.seed,
    palette,
    skinIntensity: segment.endA.skinIntensity * (1 - u) + segment.endB.skinIntensity * u,
    artOpacity: segment.endA.artOpacity * (1 - u) + segment.endB.artOpacity * u,
    density: segment.endA.density * (1 - u) + segment.endB.density * u,
    strokeWidth: segment.endA.strokeWidth * (1 - u) + segment.endB.strokeWidth * u,
    radius: Math.round(segment.endA.radius * (1 - u) + segment.endB.radius * u),
  });
}

/**
 * Returns the 9 ghost filmstrip frames (t = 0, 0.125, ..., 1.0) for A3.2.
 */
export function getLineSearchFilmstrip(segment) {
  return FILMSTRIP_TS.map((t, index) => ({
    index,
    t,
    genome: evaluateLineSearchPoint(segment, t),
  }));
}

/**
 * Submits user's locked slider position t* as a SINGLE K = 9 Plackett-Luce top-1 observation (A3.2).
 * Eliminates the 4x double-counting covariance collapse of pairwise anchor updates.
 */
export function submitLineSearchChoice(profile, segment, tStar) {
  const u = clamp(Number(tStar), 0, 1);
  // Snap t* to nearest of the 9 ghost filmstrip frames actually seen by the user
  let nearestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < FILMSTRIP_TS.length; i++) {
    const d = Math.abs(FILMSTRIP_TS[i] - u);
    if (d < bestDist) { bestDist = d; nearestIdx = i; }
  }

  const frames = FILMSTRIP_TS.map((t) => evaluateLineSearchPoint(segment, t));
  const chosen = frames[nearestIdx];
  const ordered = [chosen, ...frames.filter((_, i) => i !== nearestIdx)];
  const summaries = ordered.map((g) => summarizeItem(g, 0));

  const turnId = (profile.rounds || 0) + 1;
  profile.observations.push({
    turnId,
    round: turnId,
    type: 'pl',
    items: summaries,
    alpha: 1.0,
    driftDecay: 1.0,
  });

  pushChampion(profile, chosen);
  maybeRegisterRbfCenter(profile, summaries[0].x, false);

  profile.rounds = turnId;
  while (profile.observations.length > MAX_OBSERVATIONS) profile.observations.shift();
  refitProfileLaplace(profile, 3);

  profile.history.push({
    round: profile.rounds,
    outcome: `slider-${nearestIdx}`,
    leftId: chosen.archetypeId,
    rightId: segment.endB.archetypeId,
    alpha: 1.0,
    guessHit: null,
    driftTriggered: false,
    ts: Date.now(),
  });
  if (profile.history.length > 200) profile.history.shift();
  return chosen;
}

/* =========================================================================
 * 7. Top-N Recommendations (Multimodal-Aware & Residual-Aware)
 * ========================================================================= */
export function getTopRecommendations(profile, palettes, count = 6, seed = 2026) {
  const rng = createMulberry32(seed);
  const c = profile.constraints || {};
  const pool = [...profile.favorites, ...profile.champions].filter((g) => isAllowed(g, c));

  // Ensure every discovered archetype with positive residual (respecting active constraints!) is represented
  if (profile.useResiduals && profile.residuals) {
    const topArchResiduals = Object.entries(profile.residuals)
      .filter(([k, v]) => {
        if (!k.startsWith('arch:') || v <= 0.1) return false;
        const archId = k.slice(5);
        const a = getArchetype(archId);
        if (c.lockedArchetype && archId !== c.lockedArchetype) return false;
        if (c.lockedTopology && (a.topology || 'top-title') !== c.lockedTopology) return false;
        if (c.lockedFamily && a.family !== c.lockedFamily) return false;
        if (c.blockedArchetypes?.includes(archId)) return false;
        if (c.blockedFamilies?.includes(a.family)) return false;
        return true;
      })
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    for (const [k] of topArchResiduals) {
      const archId = k.slice(5);
      for (let m = 0; m < 4; m++) {
        pool.push(randomGenome(palettes, {
          seed: Math.floor(rng() * 0xffffffff),
          rng,
          constraints: { ...c, lockedArchetype: archId },
          harmonyTemp: 0.45,
        }));
      }
    }
  }

  // Ensure neighborhood around every discovered RBF prototype center gets explored
  const activeCenters = (profile.rbfCenters || [])
    .map((center, idx) => ({
      center,
      w: profile.rbfWeights?.[idx] ?? 0,
      proto: profile.rbfPrototypes?.[idx] || null,
    }))
    .filter((m) => m.w > 0.02)
    .sort((a, b) => b.w - a.w);

  // Seed mutations directly from each active RBF mode's remembered prototype (never lost to FIFO eviction!)
  for (const mode of activeCenters.slice(0, 6)) {
    let seedGenome = mode.proto && isAllowed(mode.proto, c) ? mode.proto : null;
    if (!seedGenome) {
      let bestD = Infinity;
      for (const ch of profile.champions) {
        if (!isAllowed(ch, c)) continue;
        const d = Math.sqrt(sqDist12(genomeToVector12(ch), mode.center));
        if (d < bestD) { bestD = d; seedGenome = ch; }
      }
    }
    if (seedGenome) {
      pool.push(seedGenome);
      for (let m = 0; m < 6; m++) {
        pool.push(mutateGenome(seedGenome, palettes, rng, 0.16, c));
      }
    }
  }

  const allowedChamps = profile.champions.filter((g) => isAllowed(g, c));
  while (pool.length < 220) {
    if (allowedChamps.length && rng() < 0.65) {
      const parent = allowedChamps[Math.floor(rng() * Math.min(24, allowedChamps.length))];
      pool.push(mutateGenome(parent, palettes, rng, 0.22, c));
    } else {
      pool.push(randomGenome(palettes, { seed: Math.floor(rng() * 0xffffffff), rng, constraints: c, harmonyTemp: 0.45 }));
    }
  }

  const scored = pool
    .map((g) => ({ g, x: genomeToVector12(g), s: scoreGenome(profile, g) }))
    .sort((a, b) => b.s - a.s);

  const unique = [];
  const uniqueX = [];
  const seenSig = new Set();

  // Slot 0: strict #1 MAP winner
  if (scored.length > 0) {
    const top = scored[0];
    seenSig.add(`${top.g.archetypeId}:${top.g.skinId}:${top.g.palette.id}`);
    unique.push(top.g);
    uniqueX.push(top.x);
  }

  // Guarantee top candidates from DISTINCT positive RBF modes (spaced >= 1.3 * ell apart so
  // clones around Peak 1 never steal Peak 2's slot!)
  for (const mode of activeCenters) {
    if (unique.length >= Math.min(count, 5)) break;
    const minDistToPicked = uniqueX.reduce((mn, ux) => Math.min(mn, Math.sqrt(sqDist12(mode.center, ux))), Infinity);
    if (minDistToPicked < RBF_ELL * 1.25) continue;
    let bestForMode = null;
    let bestModeScore = -Infinity;
    for (const item of scored) {
      const sig = `${item.g.archetypeId}:${item.g.skinId}:${item.g.palette.id}`;
      if (seenSig.has(sig)) continue;
      if (Math.sqrt(sqDist12(item.x, mode.center)) <= RBF_ELL * 0.42 && item.s > bestModeScore) {
        bestModeScore = item.s;
        bestForMode = item;
      }
    }
    if (bestForMode) {
      const sig = `${bestForMode.g.archetypeId}:${bestForMode.g.skinId}:${bestForMode.g.palette.id}`;
      seenSig.add(sig);
      unique.push(bestForMode.g);
      uniqueX.push(bestForMode.x);
    }
  }

  // Fill remaining slots via Maximal Marginal Relevance (MMR)
  while (unique.length < count) {
    let bestItem = null;
    let bestMmr = -Infinity;
    for (let idx = 0; idx < Math.min(scored.length, 90); idx++) {
      const item = scored[idx];
      const sig = `${item.g.archetypeId}:${item.g.skinId}:${item.g.palette.id}`;
      if (seenSig.has(sig)) continue;
      let minD = Infinity;
      for (const ux of uniqueX) {
        const d = Math.sqrt(sqDist12(item.x, ux));
        if (d < minD) minD = d;
      }
      const mmr = item.s + 0.35 * Math.min(minD, 1.6);
      if (mmr > bestMmr) {
        bestMmr = mmr;
        bestItem = item;
      }
    }
    if (!bestItem) break;
    seenSig.add(`${bestItem.g.archetypeId}:${bestItem.g.skinId}:${bestItem.g.palette.id}`);
    unique.push(bestItem.g);
    uniqueX.push(bestItem.x);
  }
  return unique;
}
