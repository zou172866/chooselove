/**
 * ChooseLove v1.2.0 Full Automated Verification Suite (test/core.test.mjs)
 * Runs natively via `node --test test/core.test.mjs` (0 external test frameworks).
 *
 * Covers EVERY P0 (#1-#7), P1 (#8-#14), and P2 quantitative gate from the deep review:
 *  - Same-hue 2-3 color palettes (deltaH <= 15 deg), tinted ink (deltaH <= 20 deg), 100% 180px contrast
 *  - Zero proprietary fonts, zero CJK italic, typography punch split & vertical spine
 *  - 5-axis Soft Harmony Prior (explore T=0.35 clashes < 5%, hybrid T=1.5 high-hybrid >= 15%)
 *  - Exhaustive 87 archetypes x 4 aspects x 10 grammars x 7 topologies + 56 art layers (55 built-in + 1 sample plugin) + 5 placements + 9 skins
 *  - Exact 5-pt GH-BALD, 24-seed Single-Peak convergence, left-bias immunity, <= 4.0ms/round (multi-seed) & <= 3.0ms/round (topo / synth / director paths)
 *  - Multimodal RBF bimodal coverage (>= 80%), paper-peel 5-round residual Top-3, CUSUM drift recovery
 *  - Exact Undo, Davidson Tie, 2x2 Quad PL, Dual-Track 1D Slider + 9-Frame K=9 PL
 *  - Lossless v2 --sref/--p round-trip, DESIGN.md & CSS Tokens, Channel A 12D calibrated analyzer
 *
 * Version naming: internal codenames that still appear in source comments map to public releases as
 *   v2.2 / v2.3 / v3.0  =>  public v1.0.0      v3.1  =>  public v1.1.0
 */

import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import {
  stripJsSafe,
  minifyCssSafe,
  minifyHtmlSafe,
  transpileModuleToFactory,
} from '../scripts/build_standalone.mjs';
import { findSystemChromiumExecutable } from '../scripts/cdp_browser.mjs';
import {
  FONT_CATALOG,
  isValidFontMagic,
  extractFontFromZip,
  runFontSetup,
} from '../scripts/download_fonts.mjs';

import { PALETTES_BUNDLE } from '../data/palettes_bundle.mjs';
import {
  hexToRgb,
  hexToOklch,
  oklchToHex,
  hueDiff,
  wcagContrast,
  apcaContrast,
  ensureReadable,
  generatePolinePalette,
  resolveSemanticPalette,
  blendPalettesOklch,
  createMulberry32,
} from '../core/color_engine.mjs';
import { evaluateHarmony, ARCHETYPE_HARMONY_TAGS } from '../core/harmony.mjs';
import { MACRO_GRAMMARS, grammarEntropy } from '../core/grammars.mjs';
import {
  LAYOUT_ZONES,
  LAYOUT_HEADLINES,
  LAYOUT_FRAMES,
  LAYOUT_CHROMES,
  LAYOUT_SPACES,
  LAYOUT_CATALOG_TOTAL,
  isLayoutCatalogId,
  encodeLayoutCatalogId,
  decodeLayoutCatalogId,
  layoutIdToCatalogNum,
  catalogNumToLayoutId,
  formatCatalogCode,
  countFilteredLayouts,
  queryLayoutCatalogPage,
  crossbreedLayoutCatalogIds,
  mutateLayoutCatalogId,
} from '../core/layout_catalog.mjs';
import {
  FONT_PERSONALITIES,
  getFontPersonality,
  getAllFontPersonalities,
  sanitizeCustomFontMeta,
  registerCustomFontPersonality,
  unregisterCustomFontPersonality,
  panguSpacing,
  balanceHeadline,
  splitHeadlinePunch,
  renderPunchHeadlineHtml,
  renderBigNumHtml,
  renderVerticalSpineHtml,
  buildBaseTypographyCss,
} from '../core/typography.mjs';
import {
  CONTENT_MODES,
  FOCAL_ART_TOTEMS,
  extractPaletteFromRgba,
  extractPaletteFromMultipleRgba,
} from '../core/content_modes.mjs';
import {
  SYNTH_PARTITIONS,
  SYNTH_PLACEMENTS,
  SYNTH_FRAMES,
  SYNTH_RHYTHMS,
  SYNTH_SCALES,
  SYNTH_ORNAMENTS,
  SYNTH_SURFACES,
  SYNTH_LIGHTINGS,
  SYNTH_TOTAL_COMBINATIONS,
  SYNTH_DIRECTOR_COMBINATIONS,
  isSynthArchetypeId,
  encodeSynthSpec,
  decodeSynthSpec,
  randomSynthArchetypeId,
  sampleDirectorCutSynthId,
  generateDirectorNote,
  crossbreedSynthIds,
  mutateSynthId,
  computeVoronoiCells,
} from '../core/layout_synthesizer.mjs';
import {
  MATERIAL_SKINS,
  renderMaterialSkin,
  renderCurvedStampSvg,
  ANNOTATION_STYLES,
  renderKeywordAnnotation,
  pressureStroke,
  doublePressureLine,
  doublePressureRect,
} from '../core/rough_riso.mjs';
import { listArtLayers, renderArtLayerSvg, registerArtPlugin } from '../core/generative_art.mjs';
import { artPlugin as samplePlugin } from '../plugins/example_custom_art.mjs';
import {
  ALL_ARCHETYPES,
  TOPOLOGY_CATEGORIES,
  listArchetypesByGrammar,
  listArchetypesByTopology,
} from '../core/archetypes/index.mjs';
import { renderCoverFragment, renderCoverDocument, ASPECT_SPECS } from '../core/cover_renderer.mjs';
import {
  APP_VERSION,
  DIM_COUNT,
  LATENT_DIMS,
  ART_PLACEMENTS,
  createGenome,
  randomGenome,
  genomeToVector12,
  genomeToVector12WithArch,
  encodeSrefCode,
  decodeSrefCode,
  encodeProfileCode,
  decodeProfileCode,
  exportDesignTokensCss,
  exportDesignMarkdown,
  parseDesignMarkdownFrontmatter,
} from '../core/genome.mjs';
import {
  createTasteProfile,
  recordDuelOutcome,
  undoLastOutcome,
  selectNextPair,
  selectNextQuad,
  recordQuadOutcome,
  genomeResidualKeys,
  hybridizeGenomes,
  mutateSingleGene,
  baldGH,
  reactionTimeWeight,
  getTopRecommendations,
  createLineSearchSegment,
  evaluateLineSearchPoint,
  getLineSearchFilmstrip,
  submitLineSearchChoice,
} from '../core/evolution.mjs';
import {
  createInspirationRanker,
  pickInspirationDuel,
  recordInspirationPick,
  getInspirationLeaderboard,
  extractImageFeatures16,
  predictVector12FromFeatures,
  analyzePixelBuffer,
  buildPriorFromInspiration,
  CHANNEL_A_RIDGE_W,
} from '../core/inspiration_analyzer.mjs';

const HEX_RE = /^#[0-9A-F]{6}$/;
const FORBIDDEN_FONTS = ['Microsoft YaHei', 'Consolas', 'Bahnschrift', 'Segoe UI'];
const P = PALETTES_BUNDLE.palettes;
// Keep strict wall-clock gates locally (1.0x), while tolerating noisy-neighbor CPU throttling on shared CI VMs.
const CI_LATENCY_MULT = process.env.CI ? 2.5 : 1.0;

const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const sig = (z) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
const cosSim = (a, b) => dot(a, b) / (Math.hypot(...a) * Math.hypot(...b) + 1e-12);

// Register sample art plugin before any test so isolated --test-name-pattern runs
// share the exact same 56-art-layer pool as the full suite (mirrors standalone boot).
before(() => {
  registerArtPlugin(samplePlugin);
});

test('1. Offline Palette Bundle & OKLCH / Itten / Same-Hue / APCA Color Engine (P0 #5, P1 #11)', () => {
  assert.ok(PALETTES_BUNDLE.total >= 1500, `Expected >= 1500 palettes, got ${PALETTES_BUNDLE.total}`);
  assert.equal(P.length, PALETTES_BUNDLE.total);

  // OKLCH round-trip fidelity
  for (const hex of ['#F4F4F0', '#FFC900', '#FF90E8', '#B1FF6B', '#22459C', '#141414', '#C83C23']) {
    const ok = hexToOklch(hex);
    const back = oklchToHex(ok.L, ok.C, ok.H);
    const [r1, g1, b1] = hexToRgb(hex);
    const [r2, g2, b2] = hexToRgb(back);
    assert.ok(Math.abs(r1 - r2) <= 2 && Math.abs(g1 - g2) <= 2 && Math.abs(b1 - b2) <= 2, `Round-trip drift for ${hex} -> ${back}`);
  }

  // Poline infinite polar generator
  const pol = generatePolinePalette({ seed: 2026 });
  assert.equal(pol.hex.length, 5);
  for (const h of pol.hex) assert.match(h, HEX_RE);

  // Hostile contrast locker (yellow on yellow, navy on black, cream on cream)
  for (const [fg, bg] of [['#FFC900', '#FFC900'], ['#1A1F36', '#101218'], ['#DDD8CE', '#F4EFE4']]) {
    const fixed = ensureReadable(fg, bg, { minLc: 60, minWcag: 4.5 });
    assert.match(fixed, HEX_RE);
    assert.ok(Math.abs(apcaContrast(fixed, bg)) >= 55, `APCA too low for ${fixed} on ${bg}`);
    assert.ok(wcagContrast(fixed, bg) >= 4.2, `WCAG too low for ${fixed} on ${bg}`);
  }

  // OKLCH palette blend
  const blended = blendPalettesOklch(P[0], P[2], 0.5);
  assert.ok(blended.hex.length >= 5);
  for (const h of blended.hex) assert.match(h, HEX_RE);

  // P0 #5: Exhaustively audit ALL 2-3 color palettes (zero foreign hue synthesis, tinted ink, 100% 180px contrast)
  const smallPals = P.filter((p) => p.hex.length <= 3);
  assert.ok(smallPals.length >= 200, `Expected >= 200 2-3 color palettes, got ${smallPals.length}`);
  let maxAccentDH = 0;
  let maxInkDH = 0;
  let thumbFail = 0;
  for (const p of smallPals) {
    const sem = resolveSemanticPalette(p);
    const srcOks = p.hex.map(hexToOklch);
    const srcChrom = srcOks.filter((o) => o.C > 0.05);
    for (const acc of [sem.accent1, sem.accent2, sem.accent3]) {
      const ao = hexToOklch(acc);
      if (ao.C > 0.03 && srcChrom.length) {
        const minD = Math.min(...srcChrom.map((s) => hueDiff(ao.H, s.H)));
        if (minD > maxAccentDH) maxAccentDH = minD;
      }
    }
    const darkest = [...srcOks].sort((a, b) => a.L - b.L)[0];
    const inkO = hexToOklch(sem.ink);
    if (darkest.C > 0.02 && inkO.C > 0.015) {
      const dh = hueDiff(darkest.H, inkO.H);
      if (dh > maxInkDH) maxInkDH = dh;
    }
    if (!sem.contrastAudit.thumbnailPass) thumbFail++;
  }
  assert.ok(maxAccentDH <= 15, `Synthetic foreign-hue accent detected: maxAccentDH=${maxAccentDH.toFixed(1)} deg`);
  assert.ok(maxInkDH <= 20, `Tinted ink hue drift too large: maxInkDH=${maxInkDH.toFixed(1)} deg`);
  assert.equal(thumbFail, 0, `${thumbFail} small palettes failed 180px thumbnail contrast audit`);

  // P1 #11: print vs pop contrast modes & Paper-Cut AO 3-layer shadows
  const wadaPal = P.find((p) => p.c === 'wada') || P[0];
  const wadaSem = resolveSemanticPalette(wadaPal);
  assert.equal(wadaSem.colorMode, 'print', 'Sanzo Wada should default to print colorMode');
  assert.notEqual(wadaSem.surface, '#FFFFFF', 'Print mode must use same-hue tinted surface, not pure white card');
  assert.ok(wadaSem.shadowContact && wadaSem.shadowKey && wadaSem.shadowAmbient, 'Missing 3-layer AO shadow tokens');

  const macaronPal = P.find((p) => p.c === 'macaron') || P[0];
  const macaronSem = resolveSemanticPalette(macaronPal);
  assert.equal(macaronSem.colorMode, 'pop');
});

test('2. Open-Source Typography Guard, Zero CJK Italic, Punch Split, Vertical Spine & B4 Pressure Stroke (P0 #6, P1 #13)', () => {
  assert.equal(FONT_PERSONALITIES.length, 6);
  for (const f of FONT_PERSONALITIES) {
    assert.ok(!f.italicBias, `CJK font ${f.id} must NEVER carry italicBias`);
    for (const bad of FORBIDDEN_FONTS) {
      assert.ok(!f.family.includes(bad) && !f.monoFamily.includes(bad), `Forbidden proprietary font ${bad} in ${f.id}`);
    }
  }
  const baseCss = buildBaseTypographyCss();
  assert.ok(baseCss.includes('font-synthesis: none'), 'Missing font-synthesis: none CJK italic guard');
  assert.ok(baseCss.includes('"palt"') && baseCss.includes('"kern"'), 'Missing OpenType palt/kern features');

  assert.equal(panguSpacing('反重力AI实测46%偷审'), '反重力 AI 实测 46% 偷审');
  const lines = balanceHeadline('反重力后台偷吃Token全实测', 8);
  assert.ok(lines.length >= 1 && lines.length <= 2);

  // Word-level punchline split & hanging punctuation
  const sp = splitHeadlinePunch('「反重力后台偷吃 Token 全实测」');
  assert.ok(sp.setup.length > 0 && sp.punch.length > 0);
  const punchHtml = renderPunchHeadlineHtml('「反重力偷吃 Token」');
  assert.ok(punchHtml.includes('cl-setup') && punchHtml.includes('cl-punch') && punchHtml.includes('data-open-punct'));

  // Big-number superscript unit & Tate-chu-yoko vertical spine
  const numHtml = renderBigNumHtml('46%');
  assert.ok(numHtml.includes('46') && numHtml.includes('cl-pct'));
  const vertHtml = renderVerticalSpineHtml('反重力 46% 实测');
  assert.ok(vertHtml.includes('<span class="tcy">46%</span>'));

  // Annotations & B4 variable-width pressure stroke
  for (const a of ANNOTATION_STYLES) {
    const html = renderKeywordAnnotation('Token', a.id, { color: '#FFC900', ink: '#141414' });
    assert.ok(!html.includes('NaN') && !html.includes('undefined'), `Invalid annotation markup for ${a.id}`);
  }
  const pStroke = pressureStroke([[10, 10], [80, 14], [160, 10]], 3.2, createMulberry32(42));
  assert.ok(pStroke.startsWith('M') && pStroke.endsWith('Z') && !pStroke.includes('NaN'));
  assert.ok(doublePressureLine(0, 0, 100, 10, 3.0, { seed: 7 }).startsWith('M'));
  assert.ok(doublePressureRect(0, 0, 100, 60, 3.0, { seed: 7 }).startsWith('M'));

  const stamp = renderCurvedStampSvg({ topText: 'CHOOSELOVE', bottomText: 'VERIFIED', centerText: '印' });
  assert.ok(stamp.includes('<textPath') && !stamp.includes('NaN'));
});

test('3. Soft Aesthetic Harmony Prior: B2 Matrix Checks & T=0.35 / T=1.5 Sampling Rates (P0 #7)', () => {
  const findPal = (col) => P.find((p) => p.c === col) || P[0];
  const evalCombo = (arch, skin, art, font, palCol) =>
    evaluateHarmony(createGenome({
      archetypeId: arch,
      skinId: skin,
      artLayerId: art,
      fontId: font,
      palette: findPal(palCol),
    }));

  // 4 notorious Frankenstein clashes -> conf >= 2 (low soft score)
  assert.ok(evalCombo('shan-shui', 'holo-foil', 'pixel-grid', 'source-serif', 'chinese').conf >= 2, 'shan-shui + holo-foil must clash');
  assert.ok(evalCombo('paper-peel', 'holo-foil', 'paper-grain', 'source-sans', 'wada').conf >= 2, 'paper-peel + holo-foil must clash');
  assert.ok(evalCombo('win98-retro', 'aqua-watercolor', 'ink-wash', 'lxgw-wenkai', 'chinese').conf >= 2, 'win98 + wenkai + watercolor must clash');
  assert.ok(evalCombo('cyber-mech', 'matte-clean', 'paper-grain', 'source-serif', 'chinese').conf >= 2, 'cyber-mech + paper-grain + serif must clash');

  // High-value cross-domain hybrids & safe classics -> conf <= 1
  const hyb1 = evalCombo('shan-shui', 'riso-print', 'paper-grain', 'source-serif', 'chinese');
  assert.ok(hyb1.conf <= 1 && hyb1.score >= -0.4, `shan-shui + riso-print should not be rejected: ${JSON.stringify(hyb1)}`);
  const safe1 = evalCombo('paper-peel', 'matte-clean', 'paper-grain', 'source-sans', 'wada');
  assert.ok(safe1.conf <= 1 && safe1.score >= 0, `paper-peel + matte-clean + wada should be harmonious: ${JSON.stringify(safe1)}`);

  // Sampling verification: T=0.35 explore (< 5% conf>=2), T=1.5 hybrid (>= 15% highHybrid)
  const N = 800;
  let expClash = 0;
  let hybHigh = 0;
  for (let i = 0; i < N; i++) {
    if (evaluateHarmony(randomGenome(P, { seed: 1000 + i, harmonyTemp: 0.35 })).conf >= 2) expClash++;
    if (evaluateHarmony(randomGenome(P, { seed: 2000 + i, harmonyTemp: 1.5 })).isHighHybrid) hybHigh++;
  }
  assert.ok(expClash / N < 0.05, `Explore (T=0.35) conf>=2 rate ${(expClash / N * 100).toFixed(1)}% must be < 5%`);
  assert.ok(hybHigh / N >= 0.15, `Hybrid (T=1.5) high-hybrid rate ${(hybHigh / N * 100).toFixed(1)}% must be >= 15%`);
});

test('4. Exhaustive 105 Archetypes x 4 Aspects x 10 Grammars x 7 Topologies + 56 Art Layers + 5 Placements + 9 Skins (v1.3)', () => {
  registerArtPlugin(samplePlugin);
  const allArts = listArtLayers();
  assert.ok(allArts.length >= 55, `Expected >= 55 art layers, got ${allArts.length}`);
  assert.equal(ALL_ARCHETYPES.length, 105, `Expected 105 archetypes (55 + 12 master + 20 signature + 18 atelier), got ${ALL_ARCHETYPES.length}`);

  // All 87 archetypes must carry valid topology & harmony tags
  assert.equal(TOPOLOGY_CATEGORIES.length, 7);
  const validTopos = new Set(TOPOLOGY_CATEGORIES.map((t) => t.id));
  for (const a of ALL_ARCHETYPES) {
    assert.ok(validTopos.has(a.topology), `Archetype ${a.id} missing valid topology (got ${a.topology})`);
    assert.ok(ARCHETYPE_HARMONY_TAGS[a.id], `Archetype ${a.id} missing 5-axis harmony tag`);
  }
  for (const t of TOPOLOGY_CATEGORIES) {
    const cnt = listArchetypesByTopology(t.id).length;
    assert.ok(cnt >= 6, `Topology ${t.id} has fewer than 6 archetypes (${cnt})`);
  }
  const topTitleShare = listArchetypesByTopology('top-title').length / ALL_ARCHETYPES.length;
  assert.ok(topTitleShare <= 0.25, `Declared top-title share ${(topTitleShare * 100).toFixed(1)}% exceeds 25%`);

  assert.equal(MACRO_GRAMMARS.length, 10);
  for (const g of MACRO_GRAMMARS) {
    assert.ok(listArchetypesByGrammar(g.id).length >= 3, `Grammar ${g.id} has fewer than 3 archetypes (${listArchetypesByGrammar(g.id).length})`);
  }

  const aspects = Object.keys(ASPECT_SPECS);
  const placements = ART_PLACEMENTS.map((p) => p.id);

  // Exhaustively verify all 87 archetypes x 4 aspects = 348 renders
  for (let i = 0; i < ALL_ARCHETYPES.length; i++) {
    const arch = ALL_ARCHETYPES[i];
    const skin = MATERIAL_SKINS[i % MATERIAL_SKINS.length];
    const art = allArts[i % allArts.length];
    const genome = createGenome({
      seed: 1000 + i,
      archetypeId: arch.id,
      skinId: skin.id,
      artLayerId: art.id,
      artPlacement: placements[i % placements.length],
      palette: P[(i * 19) % P.length],
      fontId: FONT_PERSONALITIES[i % FONT_PERSONALITIES.length].id,
    });

    for (const aspect of aspects) {
      const doc = renderCoverDocument(genome, {}, { aspect });
      assert.ok(doc.length > 500, `Empty doc for ${arch.id} (${aspect})`);
      assert.ok(!doc.includes('NaN'), `NaN detected in ${arch.id} (${aspect})`);
      assert.ok(!doc.includes('undefined'), `undefined detected in ${arch.id} (${aspect})`);
      assert.ok(!doc.includes('[object Object]'), `object leak in ${arch.id} (${aspect})`);
      assert.ok(!/font-style\s*:\s*italic/i.test(doc), `Forbidden italic CSS found in ${arch.id} (${aspect})`);
      for (const bad of FORBIDDEN_FONTS) {
        assert.ok(!doc.includes(bad), `Proprietary font ${bad} leaked in ${arch.id}`);
      }
    }
  }

  // Verify every generative art layer & placement mode
  const semPal = resolveSemanticPalette(P[0]);
  for (const layer of allArts) {
    const svg = renderArtLayerSvg(layer.id, { w: 540, h: 720, seed: 42, palette: semPal });
    assert.ok(!svg.includes('NaN') && !svg.includes('undefined'), `Invalid SVG in art layer ${layer.id}`);
  }
  for (const pl of [...placements, 'full-glass']) {
    const svg = renderArtLayerSvg('sine-waves', {
      w: 540, h: 720, seed: 99, palette: semPal, placement: pl, bigNum: '46%',
    });
    assert.ok(!svg.includes('NaN') && !svg.includes('undefined'), `Invalid art placement ${pl}`);
    if (pl === 'window') assert.ok(svg.includes('<clipPath'), 'G7 window placement must render SVG clipPath');
  }

  // Verify material skins (incl. highDetail localized holo-foil & clean riso-print)
  for (const skin of MATERIAL_SKINS) {
    const out = renderMaterialSkin(skin.id, { uid: 'test', w: 540, h: 720, palette: semPal, intensity: 0.85, highDetail: true });
    const joined = out.extraCss + out.underHtml + out.overHtml;
    assert.ok(!joined.includes('NaN') && !joined.includes('undefined'), `Invalid markup in skin ${skin.id}`);
    if (skin.id === 'holo-foil') {
      assert.ok(out.extraCss.includes('.cl-big-num'), 'holo-foil must localize foil onto .cl-big-num');
    }
    if (skin.id === 'riso-print') {
      assert.ok(!/\.cl-hero\s*\{[^}]*text-shadow/i.test(out.extraCss), 'riso-print must not apply blurred text-shadow onto .cl-hero');
    }
  }
});

test('5. Exact 5-Pt GH-BALD, 24-Seed Single-Peak Convergence, Left-Bias Immunity, Grammar Entropy & <= 4.0ms Latency (P0 #1-#4)', () => {
  // Exact GH-BALD boundary check: v -> 0 => BALD < 1e-6
  assert.ok(baldGH(0, 1e-10) < 1e-6, `Expected baldGH(0, 1e-10) < 1e-6, got ${baldGH(0, 1e-10)}`);
  assert.ok(baldGH(0, 1e-8) < 1e-6, `Expected baldGH(0, 1e-8) < 1e-6, got ${baldGH(0, 1e-8)}`);
  assert.ok(baldGH(0, 1.0) > baldGH(0, 0.1) && baldGH(0, 1.0) > baldGH(2.5, 1.0));

  const trueW = [1.0, 0.7, -0.3, -0.8, 0.4, -0.9, 0.8, 0.2, -0.3, 0.9, 0.6, -0.5];
  const heldOut = Array.from({ length: 240 }, (_, i) =>
    genomeToVector12(randomGenome(P, { seed: 900000 + i, harmonyTemp: Infinity }))
  );
  const rankAcc = (w) => {
    let ok = 0, tot = 0;
    for (let i = 0; i < heldOut.length; i++) {
      for (let j = i + 1; j < heldOut.length; j += 7) {
        const t = dot(trueW, heldOut[i]) - dot(trueW, heldOut[j]);
        if (Math.abs(t) < 0.05) continue;
        tot++;
        if (t * (dot(w, heldOut[i]) - dot(w, heldOut[j])) > 0) ok++;
      }
    }
    return ok / tot;
  };

  const SEEDS = Array.from({ length: 24 }, (_, i) => 20261127 + i * 7919);

  // A) Unbiased 24-seed full benchmark
  let leftExploit = 0;
  let totalPairs = 0;
  let falseAlarms = 0;
  let guessHits = 0;
  let guessTot = 0;
  const grammarSamples = [];
  const cos30 = [], cos80 = [], cos120 = [], acc50 = [], acc120 = [];
  const t0 = performance.now();
  for (let si = 0; si < SEEDS.length; si++) {
    const rng = createMulberry32(SEEDS[si]);
    const prof = createTasteProfile({ name: `s${si}` });
    for (let r = 0; r < 120; r++) {
      const pr = selectNextPair(prof, P, { rng, poolSize: 120 });
      if (pr.exploitSide === 'left') leftExploit++;
      totalPairs++;
      if (si === 0 && r < 50) {
        grammarSamples.push(pr.left.archetypeId, pr.right.archetypeId);
      }
      const xA = genomeToVector12(pr.left), xB = genomeToVector12(pr.right);
      const pLeft = sig(3.2 * (dot(trueW, xA) - dot(trueW, xB)));
      const meta = recordDuelOutcome(prof, pr.left, pr.right, rng() < pLeft ? 'left' : 'right', { rng });
      if (r >= 25 && r < 50 && meta.guessHit !== null) {
        guessTot++;
        if (meta.guessHit) guessHits++;
      }
      if (r + 1 === 30) cos30.push(cosSim(prof.weights, trueW));
      if (r + 1 === 50) acc50.push(rankAcc(prof.weights));
      if (r + 1 === 80) cos80.push(cosSim(prof.weights, trueW));
      if (r + 1 === 120) {
        cos120.push(cosSim(prof.weights, trueW));
        acc120.push(rankAcc(prof.weights));
      }
    }
    falseAlarms += prof.driftEvents;
  }
  const perRoundMs = (performance.now() - t0) / (SEEDS.length * 120);
  const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const p10 = (arr) => [...arr].sort((a, b) => a - b)[Math.floor(arr.length * 0.1)];

  const meanCos30 = mean(cos30);
  const meanCos80 = mean(cos80);
  const meanCos120 = mean(cos120);
  const p10Cos120 = p10(cos120);
  const meanAcc50 = mean(acc50);
  const meanAcc120 = mean(acc120);
  const exploitLeftRatio = leftExploit / totalPairs;

  assert.ok(meanCos30 >= 0.83, `cos@30=${meanCos30.toFixed(3)} < 0.83`);
  assert.ok(meanCos80 >= 0.88, `cos@80=${meanCos80.toFixed(3)} < 0.88`);
  assert.ok(meanCos120 >= 0.88, `cos@120=${meanCos120.toFixed(3)} < 0.88`);
  assert.ok(p10Cos120 >= 0.76, `p10 cos@120=${p10Cos120.toFixed(3)} < 0.76`);
  assert.ok(meanAcc50 >= 0.85, `held-out acc@50=${meanAcc50.toFixed(3)} < 0.85`);
  assert.ok(meanAcc120 >= 0.93, `acc@120=${meanAcc120.toFixed(3)} < 0.93`);
  assert.ok(exploitLeftRatio >= 0.45 && exploitLeftRatio <= 0.55, `exploitSide left ratio ${exploitLeftRatio.toFixed(3)} out of [0.45, 0.55]`);
  assert.ok(falseAlarms / SEEDS.length <= 1.0, `Stationary false alarms ${(falseAlarms / SEEDS.length).toFixed(2)} > 1/run`);
  assert.ok(guessHits / guessTot >= 0.70, `Active BALD guess accuracy ${(guessHits / guessTot).toFixed(3)} < 0.70`);
  const perRoundBudget = 4.0 * CI_LATENCY_MULT;
  assert.ok(perRoundMs <= perRoundBudget, `Latency ${perRoundMs.toFixed(2)}ms/round too slow (budget ${perRoundBudget}ms)`);

  // P1 #12: Grammar diversity entropy over first 50 rounds >= ln(6)
  const archToGrammar = new Map(ALL_ARCHETYPES.map((a) => [a.id, a.grammar || 'G1']));
  const gEnt = grammarEntropy(grammarSamples.map((id) => archToGrammar.get(id) || 'G1'));
  assert.ok(gEnt >= Math.log(6), `50-round grammar entropy ${gEnt.toFixed(3)} < ln(6)=${Math.log(6).toFixed(3)}`);

  // B) Left-position bias (+0.3 logit) immunity check (16 matched seeds)
  const biasCos120 = [];
  const learnedBias = [];
  for (let si = 0; si < 16; si++) {
    const rng = createMulberry32(SEEDS[si]);
    const prof = createTasteProfile({ name: `bias${si}` });
    for (let r = 0; r < 120; r++) {
      const pr = selectNextPair(prof, P, { rng, poolSize: 120 });
      const xA = genomeToVector12(pr.left), xB = genomeToVector12(pr.right);
      const pLeft = sig(3.2 * (dot(trueW, xA) - dot(trueW, xB)) + 0.3);
      recordDuelOutcome(prof, pr.left, pr.right, rng() < pLeft ? 'left' : 'right', { rng });
    }
    biasCos120.push(cosSim(prof.weights, trueW));
    learnedBias.push(prof.posBias);
  }
  assert.ok(mean(learnedBias) > 0.08, `Expected positive learned posBias, got ${mean(learnedBias).toFixed(3)}`);
  assert.ok(mean(cos120.slice(0, 16)) - mean(biasCos120) < 0.03, `Left bias degraded cosine too much: ${mean(cos120.slice(0, 16)).toFixed(3)} -> ${mean(biasCos120).toFixed(3)}`);
});

test('6. Bimodal RBF Coverage, Sparse Residuals, CUSUM Drift, Undo, Davidson Tie & 2x2 Quad PL (P1 #8-#9, P2)', () => {
  const SEEDS = Array.from({ length: 12 }, (_, i) => 20261127 + i * 7919);

  // A) Bimodal ground truth u*(x) = max(w1^T x, w2^T x): Top-6 covers both peaks >= 80%
  const w1 = [0.9, 0.6, -0.7, -0.5, 0.6, -0.9, 0.8, 0.1, -0.3, 1.0, 0.8, -0.5];
  const w2 = [-0.5, -0.7, 0.9, 0.7, 0.2, 1.0, -0.8, 0.5, 0.9, -0.7, 0.2, 0.9];
  let bimodalHits = 0;
  for (const s of SEEDS) {
    const rng = createMulberry32(s + 99);
    const prof = createTasteProfile({ name: 'bi' });
    for (let r = 0; r < 80; r++) {
      const pr = selectNextPair(prof, P, { rng, poolSize: 120 });
      const xA = genomeToVector12(pr.left), xB = genomeToVector12(pr.right);
      const uA = Math.max(dot(w1, xA), dot(w2, xA));
      const uB = Math.max(dot(w1, xB), dot(w2, xB));
      if (uA > 0.7 && uB > 0.7 && rng() < 0.35) {
        recordDuelOutcome(prof, pr.left, pr.right, 'both', { rng });
      } else {
        recordDuelOutcome(prof, pr.left, pr.right, rng() < sig(3.2 * (uA - uB)) ? 'left' : 'right', { rng });
      }
    }
    const recs = getTopRecommendations(prof, P, 6, s);
    const xs = recs.map(genomeToVector12);
    const h1 = xs.some((x) => dot(w1, x) > dot(w2, x) && dot(w1, x) > 0.4);
    const h2 = xs.some((x) => dot(w2, x) > dot(w1, x) && dot(w2, x) > 0.4);
    if (h1 && h2) bimodalHits++;
  }
  assert.ok(bimodalHits / SEEDS.length >= 0.8, `Bimodal Top-6 coverage ${bimodalHits}/${SEEDS.length} < 80%`);

  // B) Sparse hierarchical residuals: paper-peel enters Top-3 within 5 rounds
  let ppHits = 0;
  for (let trial = 0; trial < 20; trial++) {
    const rng = createMulberry32(7000 + trial * 31);
    const prof = createTasteProfile({ name: 'pp' });
    for (let r = 0; r < 5; r++) {
      const gPP = randomGenome(P, { seed: 100 + trial * 10 + r, rng, constraints: { lockedArchetype: 'paper-peel' }, harmonyTemp: 0.35 });
      const gOther = randomGenome(P, { seed: 500 + trial * 10 + r, rng, constraints: { blockedArchetypes: ['paper-peel'] }, harmonyTemp: 0.35 });
      recordDuelOutcome(prof, gPP, gOther, 'left', { rng });
    }
    const recs = getTopRecommendations(prof, P, 3, 99 + trial);
    if (recs.some((g) => g.archetypeId === 'paper-peel')) ppHits++;
  }
  assert.ok(ppHits >= 18, `paper-peel 5-round Top-3 rate ${ppHits}/20 < 90%`);

  // C) 24-seed CUSUM drift recovery: flip trueW -> -trueW at round 60, check mean cos@80 >= 0.70
  const DRIFT_SEEDS = Array.from({ length: 24 }, (_, i) => 20261127 + i * 7919);
  const trueW = [1.0, 0.7, -0.3, -0.8, 0.4, -0.9, 0.8, 0.2, -0.3, 0.9, 0.6, -0.5];
  const wNeg = trueW.map((v) => -v);
  let sumDriftCos = 0;
  for (const s of DRIFT_SEEDS) {
    const rng = createMulberry32(s + 333);
    const prof = createTasteProfile({ name: 'drift' });
    for (let r = 0; r < 80; r++) {
      const pr = selectNextPair(prof, P, { rng, poolSize: 120 });
      const xA = genomeToVector12(pr.left), xB = genomeToVector12(pr.right);
      const curW = r < 60 ? trueW : wNeg;
      recordDuelOutcome(prof, pr.left, pr.right, rng() < sig(3.2 * (dot(curW, xA) - dot(curW, xB))) ? 'left' : 'right', { rng });
    }
    sumDriftCos += cosSim(prof.weights, wNeg);
  }
  assert.ok(sumDriftCos / DRIFT_SEEDS.length >= 0.7, `CUSUM drift recovery cos@80=${(sumDriftCos / DRIFT_SEEDS.length).toFixed(3)} < 0.70`);

  // D) Exact Undo, Reaction-Time Weighting, Both (far vs near), Neither, Davidson Tie, 2x2 Quad PL
  const rng = createMulberry32(999);
  const prof = createTasteProfile({ name: 'ops' });
  assert.ok(reactionTimeWeight(1200) > 1.2 && reactionTimeWeight(3000) < 1.05 && reactionTimeWeight(15000) <= 0.65);
  for (let r = 0; r < 5; r++) {
    const pr = selectNextPair(prof, P, { rng, poolSize: 60 });
    recordDuelOutcome(prof, pr.left, pr.right, 'left', { rng, rtMs: 1200 });
  }
  const wBefore = [...prof.weights];
  const pr6 = selectNextPair(prof, P, { rng, poolSize: 60 });
  recordDuelOutcome(prof, pr6.left, pr6.right, 'right', { rng });
  assert.equal(prof.rounds, 6);
  undoLastOutcome(prof);
  assert.equal(prof.rounds, 5);
  const maxDiff = Math.max(...prof.weights.map((v, i) => Math.abs(v - wBefore[i])));
  assert.ok(maxDiff < 1e-4, `Undo weight drift ${maxDiff} >= 1e-4`);

  // Both & Neither & Davidson Tie
  const gLight = createGenome({ archetypeId: 'paper-peel', skinId: 'matte-clean', palette: P.find((p) => p.id === 'warm-paper-cobalt') || P[0], seed: 11 });
  const gDark = createGenome({ archetypeId: 'cyber-hud', skinId: 'holo-foil', palette: P.find((p) => p.collection === 'cyber') || P[1], seed: 22 });
  const farRes = recordDuelOutcome(prof, gLight, gDark, 'both', { rng });
  assert.equal(farRes.bothMode, 'far-peaks');
  assert.equal(farRes.offspring.length, 2, 'Far-peak both must spawn t=0.15 & t=0.85 children instead of 50/50 collapse');

  recordDuelOutcome(prof, gLight, gDark, 'neither', { rng });
  recordDuelOutcome(prof, gLight, gDark, 'tie', { rng });
  assert.ok(Number.isFinite(prof.tieLogNu) && Number.isFinite(prof.bias));

  // P2 2x2 Quad PL
  const quad = selectNextQuad(prof, P, { rng, poolSize: 80 });
  assert.equal(quad.items.length, 4);
  const prevR = prof.rounds;
  recordQuadOutcome(prof, quad.items, 1, { rtMs: 1600 });
  assert.equal(prof.rounds, prevR + 1);
});

test('7. Dual-Track 1D Slider (Refine vs Crossbreed), 9-Frame Filmstrip & K=9 PL (P1 #10)', () => {
  const rng = createMulberry32(555);
  const prof1 = createTasteProfile({ name: 's1' });
  const prof2 = createTasteProfile({ name: 's2' });
  for (let r = 0; r < 10; r++) {
    const pr = selectNextPair(prof1, P, { rng, poolSize: 80 });
    recordDuelOutcome(prof1, pr.left, pr.right, 'left', { rng });
    recordDuelOutcome(prof2, pr.left, pr.right, 'left', { rng });
  }

  // Track A: Refine (0 discrete gene jumps, adjacent 12D step <= 0.08, K=9 PL trace drop <= 1.5x single pair)
  const segRefine = createLineSearchSegment(prof1, P, { rng, mode: 'refine' });
  assert.equal(segRefine.mode, 'refine');
  let discJumps = 0;
  let maxAdj = 0;
  let prev = null;
  for (let i = 0; i <= 20; i++) {
    const g = evaluateLineSearchPoint(segRefine, i / 20);
    if (
      g.archetypeId !== segRefine.endA.archetypeId ||
      g.skinId !== segRefine.endA.skinId ||
      g.artLayerId !== segRefine.endA.artLayerId ||
      g.fontId !== segRefine.endA.fontId
    ) {
      discJumps++;
    }
    const x = genomeToVector12(g);
    if (prev) {
      const d = Math.hypot(...x.map((v, k) => v - prev[k]));
      if (d > maxAdj) maxAdj = d;
    }
    prev = x;
  }
  assert.equal(discJumps, 0, `Refine slider had ${discJumps} discrete jumps`);
  assert.ok(maxAdj <= 0.08, `Refine slider adjacent step ${maxAdj.toFixed(4)} > 0.08`);

  const strip = getLineSearchFilmstrip(segRefine);
  assert.equal(strip.length, 9);

  const tr = (p) => p.sigma.reduce((s, row, i) => s + row[i], 0);
  const trBefore1 = tr(prof1);
  submitLineSearchChoice(prof1, segRefine, 0.5);
  const dropSlider = trBefore1 - tr(prof1);

  const prPair = selectNextPair(prof2, P, { rng, poolSize: 80 });
  const trBefore2 = tr(prof2);
  recordDuelOutcome(prof2, prPair.left, prPair.right, 'left', { rng });
  const dropPair = trBefore2 - tr(prof2);
  assert.ok(dropSlider <= 1.5 * Math.max(0.01, dropPair), `Slider trace drop ${dropSlider.toFixed(4)} > 1.5x pair drop ${dropPair.toFixed(4)}`);

  // Track B: Crossbreed (at most 1 discrete gene differs between endA and endB)
  const segCross = createLineSearchSegment(prof1, P, { rng, mode: 'crossbreed' });
  assert.equal(segCross.mode, 'crossbreed');
  const diffGenes = ['archetypeId', 'skinId', 'artLayerId', 'fontId'].filter((k) => segCross.endA[k] !== segCross.endB[k]);
  assert.ok(diffGenes.length <= 1, `Crossbreed mutated ${diffGenes.length} discrete genes: ${diffGenes.join(',')}`);

  // Single-gene mutation helper (Q/W/E toolbar)
  const baseG = segRefine.endA;
  const mutArch = mutateSingleGene(baseG, P, rng, 'archetypeId');
  assert.equal(mutArch.genome.skinId, baseG.skinId);
  assert.equal(mutArch.genome.palette.id, baseG.palette.id);
});

test('8. Lossless v2 --sref & --p Round-Trip, Hybridization & DESIGN.md / CSS Tokens Export', () => {
  const gA = createGenome({
    seed: 98765,
    archetypeId: 'os-alert',
    skinId: 'holo-foil',
    artLayerId: 'guilloche-lace',
    artPlacement: 'golden',
    colorMode: 'pop',
    palette: P[1],
    fontId: 'geist-mono',
    radius: 18,
    strokeWidth: 3.5,
  });
  const gB = createGenome({
    seed: 12345,
    archetypeId: 'paper-peel',
    skinId: 'riso-print',
    artLayerId: 'shan-shui-mist',
    artPlacement: 'window',
    colorMode: 'print',
    palette: P[2],
    fontId: 'source-serif',
    radius: 26,
    strokeWidth: 2.2,
  });

  const sref = encodeSrefCode(gA);
  assert.ok(sref.startsWith('--sref CL1_'));
  const decodedG = decodeSrefCode(sref);
  assert.equal(decodedG.archetypeId, gA.archetypeId);
  assert.equal(decodedG.skinId, gA.skinId);
  assert.equal(decodedG.artLayerId, gA.artLayerId);
  assert.equal(decodedG.artPlacement, 'golden');
  assert.equal(decodedG.colorMode, 'pop');
  assert.deepEqual(decodedG.palette.hex, gA.palette.hex);
  assert.equal(decodedG.seed, gA.seed);

  const child50 = hybridizeGenomes(gA, gB, 0.5);
  const frag = renderCoverFragment(child50, {}, { aspect: '3:4' });
  assert.ok(!frag.html.includes('NaN') && frag.w === 540 && frag.h === 720);

  const prof = createTasteProfile({
    name: '极简商业',
    rounds: 42,
    weights: [0.9, 0.4, -0.2, -0.5, 0.2, -0.3, 0.4, 0.5, 0.1, 0.7, 0.6, -0.1],
    bias: 0.25,
    posBias: -0.05,
    rbfCenters: [[0.5, 0.2, -0.1, 0, 0.3, -0.4, 0.6, 0.1, -0.2, 0.8, 0.5, -0.3]],
    rbfWeights: [0.6],
    favorites: [gA, gB],
  });
  const pCode = encodeProfileCode(prof);
  assert.ok(pCode.startsWith('--p CLP1_'));
  const decP = decodeProfileCode(pCode);
  assert.equal(decP.name, '极简商业');
  assert.equal(decP.rounds, 42);
  assert.equal(decP.weights.length, DIM_COUNT);
  assert.equal(decP.favorites.length, 2);
  assert.equal(decP.rbfCenters.length, 1);

  const css = exportDesignTokensCss(gA, prof.name);
  assert.ok(css.includes('--cl-bg:') && css.includes('--cl-shadow-contact:') && css.includes('--cl-font-display:'));
  const md = exportDesignMarkdown(prof, [gA, gB]);
  assert.ok(
    md.includes('# DESIGN.md') &&
      md.includes(`ChooseLove v${APP_VERSION}`) &&
      !md.includes('ChooseLove v2.2') &&
      md.includes('--p CLP1_') &&
      md.includes('100% 免费商用开源字体')
  );
});

test('9. Channel A Calibrated 12D Visual Analyzer (< 20ms) & TrueSkill Prior (P1 #14)', () => {
  assert.ok(CHANNEL_A_RIDGE_W.length >= 17, 'Calibrated Ridge matrix must be embedded');
  assert.equal(CHANNEL_A_RIDGE_W[0].length, DIM_COUNT);

  const w = 96, h = 128;
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (y < 84) {
        rgba[idx] = 244; rgba[idx + 1] = 239; rgba[idx + 2] = 228; rgba[idx + 3] = 255; // #F4EFE4
      } else if (x < 48) {
        rgba[idx] = 246; rgba[idx + 1] = 201; rgba[idx + 2] = 39; rgba[idx + 3] = 255;  // #F6C927
      } else {
        rgba[idx] = 34; rgba[idx + 1] = 69; rgba[idx + 2] = 156; rgba[idx + 3] = 255;  // #22459C
      }
    }
  }

  // Warm up V8 JIT once, then measure median of 3 extractions against the strict < 20ms gate
  extractImageFeatures16(rgba, w, h);
  let features16;
  let vec12;
  const times = [];
  for (let rep = 0; rep < 3; rep++) {
    const t0 = performance.now();
    ({ features16 } = extractImageFeatures16(rgba, w, h));
    vec12 = predictVector12FromFeatures(features16);
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  const extractMs = times[1];
  const extractBudget = 20 * CI_LATENCY_MULT;
  assert.ok(extractMs < extractBudget, `Channel A feature extraction median took ${extractMs.toFixed(2)}ms (>= ${extractBudget}ms)`);
  assert.equal(vec12.length, DIM_COUNT);
  const nonZeroDims = vec12.filter((v) => Math.abs(v) > 1e-4).length;
  assert.equal(nonZeroDims, DIM_COUNT, `All 12 calibrated dimensions must be non-zero, got ${nonZeroDims}`);

  const mood = analyzePixelBuffer(rgba, w, h);
  for (const slot of ['Vibrant', 'DarkVibrant', 'LightVibrant', 'Muted', 'DarkMuted', 'LightMuted']) {
    assert.match(mood.slots[slot], HEX_RE, `Missing Vibrant slot ${slot}`);
  }
  assert.ok(mood.metrics.whitespaceScore > 0.7, 'Clean geometric blocks should have high whitespace score');

  const ranker = createInspirationRanker([
    { id: 'img1', name: 'warm_paper.png', mood },
    { id: 'img2', name: 'cyber_dark.png', mood },
    { id: 'img3', name: 'ghibli_sky.png', mood },
  ]);
  for (let i = 0; i < 6; i++) {
    const duel = pickInspirationDuel(ranker);
    assert.ok(duel.left && duel.right);
    const winner = duel.left.id === 'img1' ? duel.left.id : duel.right.id === 'img1' ? duel.right.id : duel.left.id;
    const loser = winner === duel.left.id ? duel.right.id : duel.left.id;
    recordInspirationPick(ranker, winner, loser);
  }
  const board = getInspirationLeaderboard(ranker);
  assert.equal(board[0].id, 'img1');

  const { prior, palettes } = buildPriorFromInspiration(board);
  assert.equal(prior.length, DIM_COUNT);
  assert.ok(palettes.length >= 1);
});

test('10. v1.0 Decoupled topo: Layout Residual Learning, Cross-Topology Exploration & <= 3.0ms/round Latency', () => {
  const gSample = createGenome({ archetypeId: 'side-wing-90', palette: P[0] });
  const keys = genomeResidualKeys(gSample);
  assert.equal(keys.length, 6, `Expected 6 residual keys incl. topo:, got ${keys.length}`);
  assert.ok(keys.includes('topo:side-split'), `Expected topo:side-split in residual keys: ${keys.join(',')}`);

  // Cross-topology pairing in first 50 rounds (unlocked) & per-round latency across 3x50 rounds
  let crossTopoCount = 0;
  const t0 = performance.now();
  for (let s = 0; s < 3; s++) {
    const rng = createMulberry32(20261128 + s * 997);
    const prof = createTasteProfile({ name: `topo-explore-${s}` });
    for (let r = 0; r < 50; r++) {
      const pr = selectNextPair(prof, P, { rng, poolSize: 120 });
      const tL = ALL_ARCHETYPES.find((a) => a.id === pr.left.archetypeId)?.topology;
      const tR = ALL_ARCHETYPES.find((a) => a.id === pr.right.archetypeId)?.topology;
      if (tL !== tR) crossTopoCount++;
      const win = tL === 'side-split' ? 'left' : tR === 'side-split' ? 'right' : (rng() < 0.5 ? 'left' : 'right');
      recordDuelOutcome(prof, pr.left, pr.right, win, { rng });
    }
  }
  const perRoundMs = (performance.now() - t0) / 150;
  assert.ok(crossTopoCount >= 135, `Expected >= 135/150 cross-topology duels in first 50 rounds, got ${crossTopoCount}`);
  const topoBudget = 3.0 * CI_LATENCY_MULT;
  assert.ok(perRoundMs <= topoBudget, `topo per-round latency ${perRoundMs.toFixed(2)}ms exceeded ${topoBudget}ms budget`);

  // Verify topo:side-split residual clearly learned positive preference
  const rng = createMulberry32(20261199);
  const profTopo = createTasteProfile({ name: 'topo-pref' });
  const sideArchs = listArchetypesByTopology('side-split');
  const otherArchs = ALL_ARCHETYPES.filter((a) => a.topology !== 'side-split');
  for (let r = 0; r < 8; r++) {
    const gSide = createGenome({ archetypeId: sideArchs[r % sideArchs.length].id, palette: P[r % 20], seed: 100 + r });
    const gOther = createGenome({ archetypeId: otherArchs[(r * 7) % otherArchs.length].id, palette: P[r % 20], seed: 200 + r });
    recordDuelOutcome(profTopo, gSide, gOther, 'left', { rng });
  }
  const sideRes = profTopo.residuals['topo:side-split'] || 0;
  const topTopoEntry = Object.entries(profTopo.residuals)
    .filter(([k]) => k.startsWith('topo:'))
    .sort((a, b) => b[1] - a[1])[0];
  assert.ok(sideRes > 0.25, `Expected learned topo:side-split residual > 0.25 when palette is identical, got ${sideRes.toFixed(3)}`);
  assert.equal(topTopoEntry?.[0], 'topo:side-split', `Expected topo:side-split to be #1 topology residual, got ${topTopoEntry?.[0]}`);

  // Verify v2.2 strict constraint enforcement (W lockedPalette 0% leak, lockedTopology in mutateSingleGene & TopRecs)
  const lockProf = createTasteProfile({ name: 'lock-guard' });
  for (let r = 0; r < 6; r++) {
    const pr = selectNextPair(lockProf, P, { rng, poolSize: 60 });
    recordDuelOutcome(lockProf, pr.left, pr.right, 'left', { rng });
  }
  const pinnedPal = P[3];
  lockProf.constraints.lockedPalette = pinnedPal;
  for (let r = 0; r < 10; r++) {
    const pr = selectNextPair(lockProf, P, { rng, poolSize: 80 });
    assert.deepEqual(pr.left.palette.hex, pinnedPal.hex, `lockedPalette leaked on left at round ${r}`);
    assert.deepEqual(pr.right.palette.hex, pinnedPal.hex, `lockedPalette leaked on right at round ${r}`);
  }
  lockProf.constraints.lockedPalette = null;
  lockProf.constraints.lockedTopology = 'portal-orbit';
  const mutG = mutateSingleGene(createGenome({ archetypeId: 'orbit-radial', palette: P[0] }), P, rng, 'archetypeId', lockProf.constraints);
  assert.equal(ALL_ARCHETYPES.find((a) => a.id === mutG.genome.archetypeId)?.topology, 'portal-orbit', 'mutateSingleGene violated lockedTopology');
  const recs = getTopRecommendations(lockProf, P, 6, 42);
  for (const rec of recs) {
    assert.equal(ALL_ARCHETYPES.find((a) => a.id === rec.archetypeId)?.topology, 'portal-orbit', `getTopRecommendations violated lockedTopology (${rec.archetypeId})`);
  }

  // Verify exact active-coordinate residual majorizer stays strictly monotone (no N>=16 limit-cycle sign flip!)
  const monoProf = createTasteProfile({ name: 'mono-res' });
  const gWin = createGenome({ archetypeId: 'side-wing-90', skinId: 'matte-clean', artLayerId: 'clean-none', fontId: 'source-sans', palette: P[0] });
  const gLose = createGenome({ archetypeId: 'orbit-radial', skinId: 'riso-print', artLayerId: 'paper-grain', fontId: 'source-serif', palette: P[5] });
  for (let r = 0; r < 24; r++) {
    const swap = r % 2 === 1;
    const outcome = (r % 4 === 0) ? (swap ? 'left' : 'right') : (swap ? 'right' : 'left');
    recordDuelOutcome(monoProf, swap ? gLose : gWin, swap ? gWin : gLose, outcome, { rng });
  }
  assert.ok((monoProf.residuals['topo:side-split'] || 0) > 0, `Residual majorizer sign-flipped on 24 repeated duels: ${monoProf.residuals['topo:side-split']}`);
});

test('11. v2.0 Content Liberation: 7 Modes, Pure-Abstract Zero Promo Leak, 12 Totems, User Media & Palette Extraction', () => {
  assert.equal(CONTENT_MODES.length, 7, `Expected 7 content modes, got ${CONTENT_MODES.length}`);
  assert.equal(FOCAL_ART_TOTEMS.length, 12, `Expected 12 vector focal totems, got ${FOCAL_ART_TOTEMS.length}`);

  const promoLeakRe = /反重力|偷吃|46%|免费开源|开源一键防/;
  const visibleText = (html) => html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  const sampleImgUri = 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22%232D5DA1%22/%3E%3C/svg%3E';

  for (let i = 0; i < ALL_ARCHETYPES.length; i++) {
    const arch = ALL_ARCHETYPES[i];
    const g = createGenome({ archetypeId: arch.id, palette: P[i % P.length], seed: 3000 + i });

    // Mode A: pure-abstract — ZERO business/promo copy allowed, must contain vector focal art
    const fragAbs = renderCoverFragment(g, { contentMode: 'pure-abstract' }, { aspect: '3:4' });
    assert.ok(!promoLeakRe.test(visibleText(fragAbs.html)), `Promo copy leaked in pure-abstract for ${arch.id}`);
    assert.ok(fragAbs.html.includes('data-content-mode="pure-abstract"'), `Missing data-content-mode on ${arch.id}`);
    assert.ok(fragAbs.html.includes('cl-focal-art'), `Expected vector focal art in pure-abstract for ${arch.id}`);

    // Mode B: poetic-essay — ZERO promo copy, poetic Chinese content
    const fragPoem = renderCoverFragment(g, { contentMode: 'poetic-essay', presetIndex: i }, { aspect: '3:4' });
    assert.ok(!promoLeakRe.test(visibleText(fragPoem.html)), `Promo copy leaked in poetic-essay for ${arch.id}`);
    assert.ok(fragPoem.html.includes('cl-focal-art'), `Expected focal totem in poetic-essay for ${arch.id}`);

    // Mode C: media-showcase — user photo injected cleanly + full-bleed canvas
    const fragMedia = renderCoverFragment(g, {
      contentMode: 'media-showcase',
      focalMode: 'user-image',
      userImage: sampleImgUri,
      fullBleedMedia: i % 2 === 0,
      mediaStyle: i % 3 === 0 ? 'duotone' : 'original',
    }, { aspect: '3:4' });
    assert.ok(!promoLeakRe.test(visibleText(fragMedia.html)), `Promo copy leaked in media-showcase for ${arch.id}`);
    assert.ok(fragMedia.html.includes('cl-focal-media') && fragMedia.html.includes(sampleImgUri), `User image missing in ${arch.id}`);
    if (i % 2 === 0) {
      assert.ok(fragMedia.html.includes('cl-fullbleed-media'), `Full-bleed media layer missing in ${arch.id}`);
    }

    // Mode D: free-custom textless blank canvas (also zero promo leakage!)
    const fragFree = renderCoverFragment(g, {
      contentMode: 'free-custom',
      focalMode: 'blank',
      hideTitle: true,
      hideChrome: true,
    }, { aspect: '3:4' });
    assert.ok(!promoLeakRe.test(visibleText(fragFree.html)), `Promo copy leaked in free-custom for ${arch.id}`);
    assert.ok(fragFree.html.includes('cl-focal-blank'), `Blank focal void missing in ${arch.id}`);
    assert.ok(fragFree.css.includes('visibility: hidden !important'), `hideTitle CSS rule missing in ${arch.id}`);
  }

  // Verify holo-foil skin keeps vector focal art visible (does NOT force color:transparent on auto-art)
  const gHolo = createGenome({ archetypeId: 'bookmark-ribbon-spine', skinId: 'holo-foil', palette: P[0], seed: 99 });
  const fragHolo = renderCoverFragment(gHolo, { contentMode: 'pure-abstract' }, { aspect: '3:4' });
  assert.ok(fragHolo.css.includes('[data-focal-mode="metric"] .cl-big-num'), 'holo-foil must scope transparent text-clip to metric/glyph focal modes');

  // Test pure-math OKLCH image palette extraction
  const rgba = new Uint8ClampedArray(32 * 32 * 4);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const idx = (y * 32 + x) * 4;
      if (y < 18) { rgba[idx] = 244; rgba[idx + 1] = 236; rgba[idx + 2] = 224; rgba[idx + 3] = 255; }
      else if (x < 16) { rgba[idx] = 224; rgba[idx + 1] = 90; rgba[idx + 2] = 71; rgba[idx + 3] = 255; }
      else { rgba[idx] = 35; rgba[idx + 1] = 68; rgba[idx + 2] = 152; rgba[idx + 3] = 255; }
    }
  }
  const pal = extractPaletteFromRgba(rgba, 32, 32, '落日画册');
  assert.ok(pal && Array.isArray(pal.hex) && pal.hex.length === 4, 'Expected 4-swatch extracted palette');
  for (const h of pal.hex) {
    assert.match(h, /^#[0-9A-F]{6}$/i, `Invalid extracted hex color: ${h}`);
  }
});

function measureMedianRoundMs({ makeProfile, rounds, rng, warmupRounds = 10, batches = 3, onRound }) {
  const warmProf = makeProfile('warmup');
  for (let r = 0; r < warmupRounds; r++) {
    const pr = selectNextPair(warmProf, P, { rng, poolSize: 120 });
    recordDuelOutcome(warmProf, pr.left, pr.right, r % 2 === 0 ? 'left' : 'right', { rng });
  }
  const batchMs = [];
  for (let b = 0; b < batches; b++) {
    const prof = makeProfile(`batch-${b}`);
    const t0 = performance.now();
    for (let r = 0; r < rounds; r++) {
      const pr = selectNextPair(prof, P, { rng, poolSize: 120 });
      if (onRound) onRound(pr, prof, r);
      recordDuelOutcome(prof, pr.left, pr.right, r % 2 === 0 ? 'left' : 'right', { rng });
    }
    batchMs.push((performance.now() - t0) / rounds);
  }
  const sorted = [...batchMs].sort((a, b) => a - b);
  return { medianMs: sorted[Math.floor(sorted.length / 2)], batchMs };
}

test('12. v1.3 Infinite Procedural Layout Synthesizer: 368,640+ Combos (16 Placements), Voronoi Geometry, Lego Crossbreed & <= 3.0ms Latency', () => {
  assert.equal(SYNTH_PARTITIONS.length, 12);
  assert.equal(SYNTH_PLACEMENTS.length, 16);
  assert.equal(SYNTH_FRAMES.length, 8);
  assert.equal(SYNTH_RHYTHMS.length, 6);
  assert.equal(SYNTH_SCALES.length, 5);
  assert.equal(SYNTH_ORNAMENTS.length, 8);
  assert.equal(SYNTH_TOTAL_COMBINATIONS, 368640);

  // 1) Lossless compact synth:<7-char> codec round-trip + compatibility guard
  const spec = {
    partition: 'voronoi-mosaic',
    placement: 'focal-tr-hero-bl',
    frame: 'passe-partout',
    rhythm: 'monolith-dark',
    scale: 'airy-gallery',
    ornament: 'swiss-ticks',
    variant: 19,
  };
  const sid = encodeSynthSpec(spec);
  assert.ok(isSynthArchetypeId(sid) && sid.length === 15, `Unexpected synth id format: ${sid}`);
  const dec = decodeSynthSpec(sid);
  assert.equal(dec.partition, 'voronoi-mosaic');
  assert.equal(dec.placement, 'focal-tr-hero-bl');
  assert.equal(dec.frame, 'passe-partout');
  assert.equal(dec.rhythm, 'monolith-dark');
  assert.equal(dec.scale, 'airy-gallery');
  assert.equal(dec.ornament, 'swiss-ticks');
  assert.equal(dec.variant, 19);

  // 2) True Sutherland-Hodgman Voronoi tessellation produces valid convex cells >= 3 vertices
  const cells = computeVoronoiCells(540, 720, [[120, 140], [410, 180], [260, 360], [110, 560], [430, 580], [280, 120]]);
  assert.equal(cells.length, 6);
  for (const poly of cells) {
    assert.ok(poly.length >= 3, `Invalid Voronoi polygon with ${poly.length} vertices`);
  }

  // 3) Exhaustive render check: all 12 partitions x 4 aspects x pure-abstract / media-showcase
  const rng = createMulberry32(20261128);
  const aspects = ['3:4', '9:16', '4:3', '16:9'];
  const promoRe = /反重力|偷吃|46%|免费开源|开源一键防/;
  const visibleText = (h) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  const imgUri = 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2060%2060%22%3E%3Crect%20width%3D%2260%22%20height%3D%2260%22%20fill%3D%22%23E05A47%22/%3E%3C/svg%3E';

  for (let i = 0; i < SYNTH_PARTITIONS.length; i++) {
    const id = encodeSynthSpec({
      partition: SYNTH_PARTITIONS[i].id,
      placement: SYNTH_PLACEMENTS[i % SYNTH_PLACEMENTS.length].id,
      frame: SYNTH_FRAMES[i % SYNTH_FRAMES.length].id,
      rhythm: SYNTH_RHYTHMS[i % SYNTH_RHYTHMS.length].id,
      scale: SYNTH_SCALES[i % SYNTH_SCALES.length].id,
      ornament: SYNTH_ORNAMENTS[i % SYNTH_ORNAMENTS.length].id,
      variant: i * 3,
    });
    const g = createGenome({ archetypeId: id, palette: P[i % P.length], seed: 8000 + i });
    const sref = encodeSrefCode(g);
    const decodedG = decodeSrefCode(sref);
    assert.equal(decodedG.archetypeId, id, 'Synth --sref round-trip failed');

    for (const aspect of aspects) {
      const fAbs = renderCoverFragment(g, { contentMode: 'pure-abstract' }, { aspect });
      assert.ok(!promoRe.test(visibleText(fAbs.html)), `Promo leaked in synth ${id} (${aspect})`);
      assert.ok(fAbs.html.includes('cl-focal-art') && fAbs.html.includes('cl-hero'));
    }
    const fMed = renderCoverFragment(g, { contentMode: 'media-showcase', focalMode: 'user-image', userImage: imgUri }, { aspect: '3:4' });
    assert.ok(fMed.html.includes('cl-focal-media') && fMed.html.includes(imgUri));
  }

  // 4) True 6-axis Lego gene crossbreeding + single-axis mutation + residual key tracking
  const idA = encodeSynthSpec({ partition: 'voronoi-mosaic', placement: 'focal-tl-hero-br', frame: 'brutalist-hard', rhythm: 'monolith-dark', scale: 'monumental', ornament: 'swiss-ticks', variant: 2 });
  const idB = encodeSynthSpec({ partition: 'roman-arch', placement: 'focal-right-hero-left', frame: 'stamp-scallop', rhythm: 'pastel-layered', scale: 'airy-gallery', ornament: 'washi-tape', variant: 9 });
  const gA = createGenome({ archetypeId: idA, palette: P[0] });
  const gB = createGenome({ archetypeId: idB, palette: P[5] });
  const child = hybridizeGenomes(gA, gB, 0.48, { seed: 777 });
  assert.ok(isSynthArchetypeId(child.archetypeId), 'Hybrid of two synth genomes must remain a synth genome');
  const childSpec = decodeSynthSpec(child.archetypeId);
  assert.equal(childSpec.partition, 'voronoi-mosaic');
  assert.equal(childSpec.frame, 'stamp-scallop');
  const mutId = mutateSynthId(idA, rng);
  assert.notEqual(mutId, idA);
  const rKeys = genomeResidualKeys(gA);
  assert.ok(
    rKeys.includes('synth-part:voronoi-mosaic') &&
      rKeys.includes('synth-frame:brutalist-hard') &&
      !rKeys.some((k) => k.startsWith('arch:synth:'))
  );
  // Single-argument .map() & strict cached-arch validation safety regression checks
  assert.equal(genomeToVector12.length, 1);
  assert.equal(genomeResidualKeys.length, 1);
  const gClassicSide = createGenome({ archetypeId: listArchetypesByTopology('side-split')[0].id, palette: P[2] });
  const mapSamples = [gA, gB, gClassicSide];
  assert.deepEqual(mapSamples.map(genomeToVector12), mapSamples.map((g) => genomeToVector12(g)));
  assert.deepEqual(mapSamples.map(genomeResidualKeys), mapSamples.map((g) => genomeResidualKeys(g)));
  assert.deepEqual(mapSamples.map(genomeToVector12WithArch), mapSamples.map((g) => genomeToVector12(g)));
  const gUndefArch = { ...gClassicSide, archetypeId: undefined };
  assert.deepEqual(genomeToVector12WithArch(gUndefArch, []), genomeToVector12(gUndefArch));
  assert.deepEqual(genomeToVector12WithArch(gUndefArch, {}), genomeToVector12(gUndefArch));
  assert.deepEqual(
    genomeToVector12WithArch(gClassicSide, { id: gClassicSide.archetypeId }),
    genomeToVector12(gClassicSide)
  );
  assert.deepEqual(genomeResidualKeys(null), []);
  assert.deepEqual(genomeResidualKeys(undefined), []);

  // 5) Pure infinite synth blind-pick latency <= 3.0ms/round (10-round warmup + median of 3 x 60-round batches)
  const { medianMs, batchMs } = measureMedianRoundMs({
    makeProfile: (tag) => {
      const p = createTasteProfile({ name: `synth-bench-${tag}` });
      p.constraints.synthRate = 1.0;
      return p;
    },
    rounds: 60,
    rng,
    warmupRounds: 10,
    batches: 3,
    onRound: (pr) => {
      assert.ok(isSynthArchetypeId(pr.left.archetypeId) && isSynthArchetypeId(pr.right.archetypeId), 'synthRate=1 must only serve synth layouts');
    },
  });
  const synthBudget = 3.0 * CI_LATENCY_MULT;
  assert.ok(
    medianMs <= synthBudget,
    `Infinite synth median latency ${medianMs.toFixed(2)}ms/round (batches: ${batchMs.map((x) => x.toFixed(2)).join(', ')}) exceeded ${synthBudget}ms budget`
  );
});

test('13. v1.3 Director Mind Layer: 5 Surfaces, 5 Lightings, 16 Placements (9.21M Combos), Legacy 7-Char Compat & Director Cut Prior', () => {
  assert.equal(SYNTH_SURFACES.length, 5);
  assert.equal(SYNTH_LIGHTINGS.length, 5);
  assert.equal(SYNTH_DIRECTOR_COMBINATIONS, 9216000);

  // 1) Legacy v3.0 7-char synth ID decodes backward-compatibly as solid-card + none
  const legacyDec = decodeSynthSpec('synth:213014k');
  assert.equal(legacyDec.partition, 'voronoi-mosaic');
  assert.equal(legacyDec.surface, 'solid-card');
  assert.equal(legacyDec.lighting, 'none');

  // 2) Full 9-char round-trip + --sref round-trip + Director Note
  const dId = encodeSynthSpec({
    partition: 'roman-arch',
    placement: 'focal-tl-hero-br',
    frame: 'full-bleed',
    rhythm: 'editorial-paper',
    scale: 'airy-gallery',
    ornament: 'none',
    surface: 'cardless-air',
    lighting: 'sunbeam-slant',
    variant: 11,
  });
  const dDec = decodeSynthSpec(dId);
  assert.equal(dDec.surface, 'cardless-air');
  assert.equal(dDec.lighting, 'sunbeam-slant');
  const note = generateDirectorNote(dId);
  assert.ok(note.includes('无框呼吸') && note.includes('午后斜射窗光'), `Unexpected director note: ${note}`);

  // 3) Exhaustive render check across all 5 surfaces x 5 lightings (zero errors, zero promo leak)
  const promoRe = /反重力|偷吃|46%|免费开源|开源一键防/;
  const visibleText = (h) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  for (let si = 0; si < SYNTH_SURFACES.length; si++) {
    for (let li = 0; li < SYNTH_LIGHTINGS.length; li++) {
      const id = encodeSynthSpec({
        partition: SYNTH_PARTITIONS[(si * 5 + li) % SYNTH_PARTITIONS.length].id,
        placement: SYNTH_PLACEMENTS[(si + li) % SYNTH_PLACEMENTS.length].id,
        frame: SYNTH_FRAMES[si % SYNTH_FRAMES.length].id,
        rhythm: SYNTH_RHYTHMS[li % SYNTH_RHYTHMS.length].id,
        scale: 'airy-gallery',
        ornament: 'none',
        surface: SYNTH_SURFACES[si].id,
        lighting: SYNTH_LIGHTINGS[li].id,
        variant: si * 5 + li,
      });
      const g = createGenome({ archetypeId: id, palette: P[(si * 5 + li) % P.length], seed: 9000 + si * 10 + li });
      const frag = renderCoverFragment(g, { contentMode: 'pure-abstract' }, { aspect: '3:4' });
      assert.ok(!promoRe.test(visibleText(frag.html)), `Promo leaked in director surface=${SYNTH_SURFACES[si].id}`);
      assert.ok(frag.html.includes('cl-focal-art') && frag.html.includes('cl-hero'));
    }
  }

  // 4) Director's Cut sampling favors non-boxy surfaces (>= 75%) & tracks synth-surf: residual + <= 3.0ms/round
  const rng = createMulberry32(20261131);
  let airyCount = 0;
  for (let i = 0; i < 80; i++) {
    const id = sampleDirectorCutSynthId(rng);
    const sp = decodeSynthSpec(id);
    if (sp.surface !== 'solid-card') airyCount++;
  }
  assert.ok(airyCount >= 60, `Expected >= 60/80 non-boxy Director Cut layouts, got ${airyCount}`);

  const { medianMs, batchMs } = measureMedianRoundMs({
    makeProfile: (tag) => {
      const p = createTasteProfile({ name: `director-bench-${tag}` });
      p.constraints.synthRate = 1.0;
      p.constraints.directorCut = true;
      return p;
    },
    rounds: 50,
    rng,
    warmupRounds: 10,
    batches: 3,
    onRound: (pr) => {
      assert.ok(genomeResidualKeys(pr.left).some((k) => k.startsWith('synth-surf:')));
    },
  });
  const directorBudget = 3.0 * CI_LATENCY_MULT;
  assert.ok(
    medianMs <= directorBudget,
    `Director Cut median latency ${medianMs.toFixed(2)}ms/round (batches: ${batchMs.map((x) => x.toFixed(2)).join(', ')}) exceeded ${directorBudget}ms budget`
  );
});

test('14. Standalone Bundler Lexer Minifier & APP_VERSION Single-Source Sync (v1.1.1 P2)', () => {
  // 1) package.json version must stay strictly aligned with APP_VERSION
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  assert.equal(APP_VERSION, pkg.version, `APP_VERSION (${APP_VERSION}) drifted from package.json (${pkg.version})`);

  // 2) stripJsSafe preserves URLs, comments inside strings/templates, nested ${...}, division vs regex, ASI & unary ops
  const sampleJs = `
    // top comment
    const url = "https://example.com//a/*keep*/b";
    const single = 'http://foo/*bar*/baz';
    const ratio = (120 / 6) / 2;
    const propDiv = obj.default / 4;
    const decTernary = cond ? .5 : 1;
    let countdown = 3;
    while (countdown-- > 0) {}
    const re1 = /foo\\/bar[\\/]baz/gi;
    function check(s) {
      if (s.length > 0) /hello\\/world/i.test(s);
      /* multiline block comment
         must preserve line break for ASI */
      return /* inline */ (
        ratio + /* keep unary sep */ +1 - /* keep minus sep */ -2 + decTernary
      );
    }
    const tpl = \`PORTRA 400 // \${url} /* keep */ \${
      cond ? \`<div class="a">
        <span>\${single}</span>
      </div>\` : ''
    }\`;
    const plainMd = \`# Title
    - line 1
    - line 2\`;
  `;
  const strippedDefault = stripJsSafe(sampleJs, { compactMarkupTemplates: false });
  assert.ok(!strippedDefault.includes('top comment'));
  assert.ok(!strippedDefault.includes('multiline block comment'));
  assert.ok(strippedDefault.includes('"https://example.com//a/*keep*/b"'));
  assert.ok(strippedDefault.includes("'http://foo/*bar*/baz'"));
  assert.ok(strippedDefault.includes('/foo\\/bar[\\/]baz/gi'));
  assert.ok(strippedDefault.includes('PORTRA 400 // ${url} /* keep */'));
  assert.ok(strippedDefault.includes('# Title\n    - line 1\n    - line 2'), 'Non-markup template newlines must stay untouched');
  assert.ok(strippedDefault.includes('++') === false && strippedDefault.includes('+ +1'), 'Must not glue + + into ++');
  assert.ok(strippedDefault.includes('- -2'), 'Must not glue - - into --');
  assert.ok(strippedDefault.includes('countdown-- >0') || strippedDefault.includes('countdown-- > 0'), 'Must not glue -- > into -->');
  assert.ok(strippedDefault.includes('? .5'), 'Must preserve space in `? .5`');
  assert.doesNotThrow(() => new Function('obj', 'cond', strippedDefault), 'Stripped JS must compile cleanly');

  const strippedMarkup = stripJsSafe(sampleJs, { compactMarkupTemplates: true });
  assert.ok(strippedMarkup.includes('# Title\n    - line 1\n    - line 2'), 'Plain-text templates stay untouched even when markup compaction is enabled');
  assert.ok(!strippedMarkup.includes('<div class="a">\n        <span>'), 'HTML markup template indentation should be compacted');
  assert.doesNotThrow(() => new Function('obj', 'cond', strippedMarkup), 'Markup-compacted JS must compile cleanly');

  // 3) core/genome.mjs must preserve DESIGN.md multiline structure when transpiled
  const genomeSrc = fs.readFileSync(path.join(rootDir, 'core/genome.mjs'), 'utf8');
  const genomeFactory = transpileModuleToFactory('core/genome.mjs', genomeSrc, { minify: true });
  assert.ok(genomeFactory.includes('# DESIGN.md · '), 'DESIGN.md template preserved');
  assert.ok(genomeFactory.includes('\n## 1. '), 'DESIGN.md section newlines preserved in genome.mjs');
  assert.doesNotThrow(() => new Function(`return {${genomeFactory}};`), 'Transpiled core/genome.mjs must compile cleanly');

  // 4) minifyCssSafe protects calc() spacing, quoted strings, descendant selectors & @media queries
  const sampleCss = `
    /* header comment */
    @media (max-width: 1080px) {
      html[data-theme="light"] .cl-chip {
        content: "/* keep */ a   b; }";
        width: calc(100% - 16px);
        margin: 0 auto;
      }
    }
  `;
  const minCss = minifyCssSafe(sampleCss);
  assert.ok(!minCss.includes('header comment'));
  assert.ok(minCss.includes('content:"/* keep */ a   b; }"'), 'CSS string literal preserved verbatim');
  assert.ok(minCss.includes('calc(100% - 16px)'), 'calc() operator spacing preserved');
  assert.ok(minCss.includes('html[data-theme="light"] .cl-chip'), 'Descendant selector space preserved');
  assert.ok(minCss.includes('@media (max-width:1080px)'), '@media spacing preserved');

  // 5) minifyHtmlSafe strips HTML comments while preserving <pre> whitespace
  const sampleHtml = `
    <!-- remove me -->
    <div class="box">
      <pre>line 1
    indented line 2</pre>
    </div>
  `;
  const minHtml = minifyHtmlSafe(sampleHtml);
  assert.ok(!minHtml.includes('remove me'));
  assert.ok(minHtml.includes('<pre>line 1\n    indented line 2</pre>'), '<pre> content preserved verbatim');
});

test('15. DESIGN.md Standard YAML Frontmatter Schema & Zero-Dep Round-Trip (v1.2.0 B1)', () => {
  const prof = createTasteProfile({ id: 'remotion-bridge', name: 'Brand "Alpha": Studio' });
  prof.rounds = 42;
  prof.weights = [0.62, -0.35, 0.48, -0.21, 0.14, 0.55, -0.44, 0.33, 0.71, -0.18, 0.27, 0.41];
  const hero = createGenome({
    seed: 12026,
    archetypeId: 'os-alert',
    skinId: 'matte-clean',
    artLayerId: 'pixel-grid',
    palette: PALETTES_BUNDLE.palettes[0],
    fontId: 'source-sans',
  });

  const md = exportDesignMarkdown(prof, [hero]);
  assert.ok(md.startsWith('---\nschema: chooselove.design.v1\n'), 'DESIGN.md must begin with standard YAML Frontmatter');
  assert.ok(md.includes(`\n# DESIGN.md · Brand "Alpha": Studio（由 ChooseLove v${APP_VERSION} 生成）`), 'Markdown title preserved after frontmatter');

  const fm = parseDesignMarkdownFrontmatter(md);
  assert.ok(fm, 'YAML Frontmatter parsed cleanly');
  assert.equal(fm.schema, 'chooselove.design.v1');
  assert.equal(fm.generator, 'ChooseLove');
  assert.equal(fm.version, APP_VERSION);
  assert.equal(fm.profile_id, 'remotion-bridge');
  assert.equal(fm.profile_name, 'Brand "Alpha": Studio');
  assert.equal(fm.rounds, 42);
  assert.ok(String(fm.profile_code).startsWith('--p '));
  assert.ok(String(fm.sref_code).startsWith('--sref '));

  assert.match(fm.palette.bg, /^#[0-9A-F]{6}$/i);
  assert.match(fm.palette.ink, /^#[0-9A-F]{6}$/i);
  assert.match(fm.palette.accent1, /^#[0-9A-F]{6}$/i);
  assert.ok(typeof fm.palette.apca_lc === 'number' && fm.palette.apca_lc > 0);
  assert.ok(typeof fm.palette.wcag_ratio === 'number' && fm.palette.wcag_ratio >= 3.0);

  assert.equal(fm.archetype.id, 'os-alert');
  assert.equal(fm.material.skin_id, 'matte-clean');
  assert.equal(fm.typography.font_id, 'source-sans');
  assert.equal(fm.typography.allow_fake_italic, false);
  assert.equal(fm.safe_zones.aspect_9_16_y_min, 138);
  assert.equal(fm.safe_zones.aspect_9_16_y_max, 796);
  assert.equal(fm.safe_zones.aspect_16_9_br_clear_px, 112);
  assert.equal(fm.safe_zones.progress_bar_allowed, false);

  LATENT_DIMS.forEach((d, idx) => {
    assert.ok(
      Math.abs(fm.dimensions[d.key] - prof.weights[idx]) < 1e-3,
      `Frontmatter dimension ${d.key} mismatch: ${fm.dimensions[d.key]} vs ${prof.weights[idx]}`
    );
  });

  // Verify standalone transpilation preserves Frontmatter delimiters & multiline newlines in core/genome.mjs
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const genomeSrc = fs.readFileSync(path.join(rootDir, 'core/genome.mjs'), 'utf8');
  const transpiled = transpileModuleToFactory('core/genome.mjs', genomeSrc, { minify: true });
  assert.ok(transpiled.includes('schema: chooselove.design.v1'), 'Bundled genome.mjs preserves frontmatter schema');
});

test('16. Custom Brand Font Isolation, Render Override & Zero Fake Italic (v1.2.0 B2)', () => {
  const staticCountBefore = FONT_PERSONALITIES.length;
  const meta = sanitizeCustomFontMeta('Acme_Display-Black.woff2');
  assert.equal(meta.id, 'custom-acme-display-black');
  assert.equal(meta.format, 'woff2');
  assert.ok(meta.familyName.startsWith('CLBrand '));

  const registered = registerCustomFontPersonality({
    id: meta.id,
    label: meta.label,
    familyName: meta.familyName,
    fileName: 'Acme_Display-Black.woff2',
    format: meta.format,
    persistent: true,
  });

  try {
    assert.ok(registered && registered.isCustom);
    // Static FONT_PERSONALITIES must remain untouched so baseline random seeds never shift
    assert.equal(FONT_PERSONALITIES.length, staticCountBefore);
    assert.equal(getAllFontPersonalities().length, staticCountBefore + 1);
    assert.equal(getFontPersonality(meta.id).id, meta.id);

    const g = createGenome({
      seed: 909,
      archetypeId: 'os-alert',
      palette: PALETTES_BUNDLE.palettes[0],
      fontId: meta.id,
      typoMode: 'editorial-pair',
    });
    const frag = renderCoverFragment(g, { title: '品牌字体实时生效' }, { aspect: '3:4', uid: 'bf1' });
    assert.ok(frag.css.includes(meta.familyName), 'Custom brand font family injected in cover CSS');
    assert.ok(frag.css.includes('font-synthesis: none !important'), 'Zero fake CJK italic enforced for custom brand fonts');
    assert.ok(frag.css.includes('font-style: normal !important'), 'Normal font-style enforced for custom brand fonts');

    const md = exportDesignMarkdown(createTasteProfile({ id: 'bf-prof', name: '品牌测试' }), [g]);
    const fm = parseDesignMarkdownFrontmatter(md);
    assert.equal(fm.typography.font_id, meta.id);
    assert.equal(fm.typography.is_custom, true);
  } finally {
    unregisterCustomFontPersonality(meta.id);
  }
  assert.equal(FONT_PERSONALITIES.length, staticCountBefore);
  assert.equal(getAllFontPersonalities().length, staticCountBefore);
});

test('17. 8D Synthesizer Multi-Photo Collage Slots & Joint Multi-Image OKLCH Extraction (v1.2.0 B3)', () => {
  // Build 3 distinct synthetic 24x24 RGBA image buffers (coral, cobalt, cream-sage)
  const makeSolidRgba = (r, g, b, r2, g2, b2) => {
    const buf = new Uint8ClampedArray(24 * 24 * 4);
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const o = (y * 24 + x) * 4;
        const alt = (x + y) % 3 === 0;
        buf[o] = alt ? r2 : r;
        buf[o + 1] = alt ? g2 : g;
        buf[o + 2] = alt ? b2 : b;
        buf[o + 3] = 255;
      }
    }
    return { rgba: buf, width: 24, height: 24 };
  };

  const samples = [
    makeSolidRgba(245, 240, 232, 232, 86, 62),   // warm paper + coral
    makeSolidRgba(24, 42, 92, 46, 128, 240),     // deep navy + cobalt
    makeSolidRgba(236, 242, 232, 34, 168, 118),  // mist + emerald
  ];
  const jointPal = extractPaletteFromMultipleRgba(samples, '测试三图拼贴');
  assert.ok(jointPal && Array.isArray(jointPal.hex) && jointPal.hex.length === 4);
  assert.equal(jointPal.sourceCount, 3);
  for (const hx of jointPal.hex) {
    assert.match(hx, /^#[0-9A-F]{6}$/i);
  }
  assert.notEqual(jointPal.hex[1], jointPal.hex[2], 'Joint multi-image palette should produce distinct accents');

  const fakeImgs = [
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect fill="red" width="4" height="4"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect fill="blue" width="4" height="4"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect fill="green" width="4" height="4"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect fill="gold" width="4" height="4"/></svg>',
  ];

  // Exhaustively verify ALL 12 synthesizer partitions render >= 2 clipped photo slots for 2, 3, and 4 photos
  for (const part of SYNTH_PARTITIONS) {
    for (const count of [2, 3, 4]) {
      const synthId = encodeSynthSpec({
        partition: part.id,
        placement: 'top-focal-bot-hero',
        frame: 'swiss-hairline',
        rhythm: 'editorial-paper',
        scale: 'balanced-62',
        ornament: 'none',
        variant: 2,
        surface: 'cardless-air',
        lighting: 'none',
      });
      const g = createGenome({ seed: 777 + count, archetypeId: synthId, palette: jointPal });
      const frag = renderCoverFragment(
        g,
        {
          contentMode: 'media-showcase',
          focalMode: 'user-image',
          title: '多图拼贴测试',
          userImage: fakeImgs[0],
          userImages: fakeImgs.slice(0, count),
          collageEnabled: true,
        },
        { aspect: '3:4', uid: `col_${part.id.slice(0, 4)}_${count}` }
      );
      const m = frag.html.match(/data-collage-slots="(\d+)"/);
      assert.ok(m, `Partition ${part.id} (${count} imgs) missing data-collage-slots attribute`);
      const renderedSlots = Number(m[1]);
      assert.ok(renderedSlots >= 2 && renderedSlots <= count, `Partition ${part.id} expected 2..${count} slots, got ${renderedSlots}`);
      assert.ok(frag.html.includes('<clipPath id="cl-pc-'), `Partition ${part.id} must emit clipPath photo masks`);
      assert.ok(frag.html.includes('backdrop-filter:blur(12px)'), `Airy surface ${part.id} must apply frosted readability scrim over collage`);
      assert.ok(!frag.html.includes('class="cl-focal-media"'), 'Redundant single focal photo card suppressed during user-image collage');
    }
  }

  // Verify classic 87 archetype remains unaffected (single-image mode)
  const classicG = createGenome({ seed: 101, archetypeId: 'os-alert', palette: jointPal });
  const classicFrag = renderCoverFragment(
    classicG,
    { contentMode: 'media-showcase', focalMode: 'user-image', userImage: fakeImgs[0], userImages: fakeImgs.slice(0, 3), collageEnabled: true },
    { aspect: '3:4', uid: 'cls_col' }
  );
  assert.ok(!classicFrag.html.includes('data-collage-slots='), 'Classic 87 archetypes must stay untouched by synthesizer collage');
});

test('18. Zero-Dep CDP Executable Discovery & Open-Source Font Downloader Offline Integrity (v1.2.0 B1/B2)', async () => {
  // 1) CDP detector handles invalid env path cleanly and returns null when platform has no candidates
  const noneFound = findSystemChromiumExecutable({ CHOOSELOVE_CHROME_PATH: '/nonexistent/chrome_fake_bin', PATH: '' }, 'sunos');
  assert.equal(noneFound, null);

  // 2) Font catalog has all 5 SIL OFL 1.1 CJK fonts and every targetFile satisfies its server.mjs discovery regex
  assert.equal(FONT_CATALOG.length, 5);
  for (const item of FONT_CATALOG) {
    assert.equal(item.license, 'SIL OFL 1.1');
    assert.ok(item.matchRegex.test(item.targetFile), `targetFile ${item.targetFile} must match ${item.matchRegex}`);
    assert.ok(Array.isArray(item.sources) && item.sources.length >= 2, `Font ${item.id} must define mirror fallback sources`);
  }

  // 3) Pure-Node ZIP extractor handles Deflate-compressed OpenType payload without external unzip tools
  const fakeOtf = Buffer.alloc(64);
  fakeOtf.write('OTTO', 0, 'ascii');
  assert.equal(isValidFontMagic(fakeOtf), true);
  assert.equal(isValidFontMagic(Buffer.from('not-a-font-file-at-all')), false);

  const entryName = Buffer.from('fonts/SmileySans-Oblique.ttf', 'utf8');
  const compData = zlib.deflateRawSync(fakeOtf);
  // Build minimal valid ZIP (Local File Header + compressed payload + Central Directory + EOCD)
  const lfh = Buffer.alloc(30 + entryName.length);
  lfh.writeUInt32LE(0x04034b50, 0);
  lfh.writeUInt16LE(20, 4);
  lfh.writeUInt16LE(8, 8); // deflate
  lfh.writeUInt32LE(compData.length, 18);
  lfh.writeUInt32LE(fakeOtf.length, 22);
  lfh.writeUInt16LE(entryName.length, 26);
  entryName.copy(lfh, 30);

  const cdOffset = lfh.length + compData.length;
  const cdh = Buffer.alloc(46 + entryName.length);
  cdh.writeUInt32LE(0x02014b50, 0);
  cdh.writeUInt16LE(20, 4);
  cdh.writeUInt16LE(20, 6);
  cdh.writeUInt16LE(8, 10); // deflate
  cdh.writeUInt32LE(compData.length, 20);
  cdh.writeUInt32LE(fakeOtf.length, 24);
  cdh.writeUInt16LE(entryName.length, 28);
  cdh.writeUInt32LE(0, 42); // local header offset
  entryName.copy(cdh, 46);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cdh.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);

  const syntheticZip = Buffer.concat([lfh, compData, cdh, eocd]);
  const extracted = extractFontFromZip(syntheticZip, /SmileySans-Oblique\.ttf$/i);
  assert.equal(extracted.entryName, 'SmileySans-Oblique.ttf');
  assert.equal(Buffer.compare(extracted.data, fakeOtf), 0);

  // 4) Offline --dry-run executes cleanly with zero network I/O
  const logs = [];
  const dryRes = await runFontSetup(['--dry-run', '--only', 'source-sans,smiley-sans'], {
    fontsDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'out', '__nonexistent_fonts_dir__'),
    logger: { log: (m) => logs.push(m), error: (m) => logs.push(m) },
  });
  assert.equal(dryRes.mode, 'dry-run');
  assert.equal(dryRes.items.length, 2);
  assert.ok(dryRes.items.every((r) => r.status === 'dry-run'));
});

test('19. Anti-Repetition Cooldown, Fair 105-Archetype Exposure & 16-Placement Diversity (v1.3.0)', () => {
  // 1) Pure classic 30-round simulation: must expose >= 40 distinct archetypes out of 105 with zero single-archetype domination (>= 4 repeats)
  const classicProf = createTasteProfile({ id: 'div-classic', constraints: { synthRate: 0, directorCut: false } });
  const classicCounts = new Map();
  for (let r = 0; r < 30; r++) {
    const pair = selectNextPair(classicProf, P, { seed: 4000 + r * 37 });
    assert.notEqual(pair.left.archetypeId, pair.right.archetypeId, 'Same archetype must not appear on both sides');
    for (const g of [pair.left, pair.right]) {
      classicCounts.set(g.archetypeId, (classicCounts.get(g.archetypeId) || 0) + 1);
    }
    recordDuelOutcome(classicProf, pair.left, pair.right, r % 2 === 0 ? 'left' : 'right', { rtMs: 1100 });
  }
  const maxClassicRepeat = Math.max(...classicCounts.values());
  assert.ok(
    classicCounts.size >= 40,
    `Expected >= 40 unique classic archetypes in 30 rounds (60 slots), got ${classicCounts.size}`
  );
  assert.ok(
    maxClassicRepeat <= 3,
    `Single classic archetype repeated ${maxClassicRepeat} times in 30 rounds (must be <= 3)`
  );

  // 2) Pure 8D synthesizer 30-round simulation: must span >= 10 of 16 distinct spatial placements
  const synthProf = createTasteProfile({ id: 'div-synth', constraints: { synthRate: 1.0, directorCut: true } });
  const placeCounts = new Map();
  for (let r = 0; r < 30; r++) {
    const pair = selectNextPair(synthProf, P, { seed: 7000 + r * 41 });
    const spL = decodeSynthSpec(pair.left.archetypeId);
    const spR = decodeSynthSpec(pair.right.archetypeId);
    placeCounts.set(spL.placement, (placeCounts.get(spL.placement) || 0) + 1);
    placeCounts.set(spR.placement, (placeCounts.get(spR.placement) || 0) + 1);
    recordDuelOutcome(synthProf, pair.left, pair.right, r % 3 === 0 ? 'right' : 'left', { rtMs: 1100 });
  }
  assert.ok(
    placeCounts.size >= 10,
    `Expected >= 10 unique synth placements out of 16 in 30 rounds, got ${placeCounts.size}`
  );

  // 3) All 8 new placements (indices 8..15) render cleanly across all 4 aspects with zero NaN
  for (let idx = 8; idx < SYNTH_PLACEMENTS.length; idx++) {
    const pl = SYNTH_PLACEMENTS[idx];
    const sid = encodeSynthSpec({
      partition: SYNTH_PARTITIONS[idx % SYNTH_PARTITIONS.length].id,
      placement: pl.id,
      frame: 'swiss-hairline',
      rhythm: 'editorial-paper',
      scale: 'airy-gallery',
      ornament: 'none',
      surface: 'cardless-air',
      lighting: 'mesh-glow',
      variant: idx,
    });
    const dec = decodeSynthSpec(sid);
    assert.equal(dec.placement, pl.id, `New placement ${pl.id} Base36 round-trip failed`);
    const g = createGenome({ seed: 1300 + idx, archetypeId: sid, palette: P[idx % P.length] });
    for (const aspect of ['3:4', '9:16', '4:3', '16:9']) {
      const frag = renderCoverFragment(g, { contentMode: 'poetic-essay', title: '排版多样性实测' }, { aspect });
      assert.ok(frag.html.length > 200 && !frag.html.includes('NaN'), `Broken render for ${pl.id} (${aspect})`);
    }
  }
});

test('20. v2.0 311,040 Pure-Structural Cover Layout Catalog: Bijection, Exhaustive Render, 5-Axis Bayesian Learning & <= 3.0ms Latency', () => {
  // 1) Exact 5-axis capacity & curated personal favorites count
  assert.equal(LAYOUT_ZONES.length, 36);
  assert.equal(LAYOUT_HEADLINES.length, 18);
  assert.equal(LAYOUT_FRAMES.length, 10);
  assert.equal(LAYOUT_CHROMES.length, 8);
  assert.equal(LAYOUT_SPACES.length, 6);
  assert.equal(LAYOUT_CATALOG_TOTAL, 311040);
  assert.equal(LAYOUT_ZONES.filter((z) => z.favorite).length, 8);
  assert.equal(LAYOUT_HEADLINES.filter((h) => h.favorite).length, 2);
  assert.equal(countFilteredLayouts({ favoritesOnly: true }), 8 * 18 * 10 * 8 * 6);

  // 2) Exact 1-to-1 bijection across boundaries + 100 sampled indices (L-000001..L-311040 <-> layout:<5-char>)
  const probeNums = [1, 2, 6, 48, 480, 8640, 48291, 155520, 311039, 311040];
  const rng = createMulberry32(20260409);
  for (let i = 0; i < 100; i++) probeNums.push(1 + Math.floor(rng() * LAYOUT_CATALOG_TOTAL));
  for (const num of probeNums) {
    const lid = catalogNumToLayoutId(num);
    assert.ok(isLayoutCatalogId(lid) && lid.length === 12, `Bad layout ID ${lid}`);
    assert.equal(layoutIdToCatalogNum(lid), num, `Round-trip mismatch for #${num}`);
    const dec = decodeLayoutCatalogId(lid);
    assert.equal(dec.catalogCode, formatCatalogCode(num));
    assert.equal(catalogNumToLayoutId(dec.catalogCode), lid);
    assert.equal(encodeLayoutCatalogId(dec), lid);
  }

  // 3) Coprime scatter pagination: Page 1 must show 12 distinct zones & 12 distinct headlines
  const page1 = queryLayoutCatalogPage({}, 1, 12, 0);
  assert.equal(page1.total, LAYOUT_CATALOG_TOTAL);
  assert.equal(page1.items.length, 12);
  assert.equal(new Set(page1.items.map((x) => x.spec.zone)).size, 12, 'Page 1 must span 12 distinct zones');
  assert.equal(new Set(page1.items.map((x) => x.spec.headline)).size, 12, 'Page 1 must span 12 distinct headlines');

  // 4) Exhaustive render check: all 36 zones x 4 aspects (144) + all 18 headlines (3:4 + pure-abstract)
  for (let zi = 0; zi < LAYOUT_ZONES.length; zi++) {
    const lid = encodeLayoutCatalogId({
      zone: LAYOUT_ZONES[zi].id,
      headline: LAYOUT_HEADLINES[zi % LAYOUT_HEADLINES.length].id,
      frame: LAYOUT_FRAMES[zi % LAYOUT_FRAMES.length].id,
      chrome: LAYOUT_CHROMES[zi % LAYOUT_CHROMES.length].id,
      space: LAYOUT_SPACES[zi % LAYOUT_SPACES.length].id,
    });
    const g = createGenome({ seed: 2000 + zi, archetypeId: lid, palette: P[zi % P.length] });
    for (const aspect of ['3:4', '9:16', '4:3', '16:9']) {
      const frag = renderCoverFragment(
        g,
        { contentMode: 'cover-editorial', title: '别再乱堆元素了|留白才是高级感的开关', _userEdited: true },
        { aspect }
      );
      assert.ok(frag.html.length > 220, `Empty render for zone ${LAYOUT_ZONES[zi].id} (${aspect})`);
      assert.ok(!frag.html.includes('NaN'), `NaN leak in zone ${LAYOUT_ZONES[zi].id} (${aspect})`);
      assert.ok(!/font-style\s*:\s*italic/i.test(frag.html + frag.css), `Fake italic in zone ${LAYOUT_ZONES[zi].id}`);
    }
  }
  for (let hi = 0; hi < LAYOUT_HEADLINES.length; hi++) {
    const lid = encodeLayoutCatalogId({ zone: 0, headline: hi, frame: hi % 10, chrome: hi % 8, space: hi % 6 });
    const g = createGenome({ seed: 3000 + hi, archetypeId: lid, palette: P[hi % P.length] });
    const fragText = renderCoverFragment(
      g,
      { contentMode: 'cover-editorial', title: '我花3天拆解了|高点击封面的底层结构', _userEdited: true },
      { aspect: '3:4' }
    );
    assert.ok(fragText.html.includes('底层结构') || fragText.html.includes('构'), `Headline ${LAYOUT_HEADLINES[hi].id} missing text`);
    const fragAbs = renderCoverFragment(g, { contentMode: 'pure-abstract' }, { aspect: '3:4' });
    assert.ok(!fragAbs.html.includes('反重力') && !fragAbs.html.includes('Token'), `Promo leak in pure-abstract for ${LAYOUT_HEADLINES[hi].id}`);
  }

  // 5) Crossbreed & mutation preserve valid layout IDs + DESIGN.md Frontmatter exports catalog_code
  const idA = catalogNumToLayoutId(1001);
  const idB = catalogNumToLayoutId(290000);
  const childId = crossbreedLayoutCatalogIds(idA, idB, 0.5);
  assert.ok(isLayoutCatalogId(childId));
  const mutId = mutateLayoutCatalogId(idA, rng);
  assert.ok(isLayoutCatalogId(mutId) && mutId !== idA);
  const heroCatalog = createGenome({ seed: 2026, archetypeId: idA, palette: P[0] });
  const md = exportDesignMarkdown(createTasteProfile({ id: 'cat-md' }), [heroCatalog]);
  const fm = parseDesignMarkdownFrontmatter(md);
  assert.equal(fm.archetype.catalog_code, formatCatalogCode(1001));
  assert.equal(fm.archetype.layout_zone, decodeLayoutCatalogId(idA).zone);

  // 6) Pure-catalog 30-round blind-pick diversity, 5-axis residual learning & <= 3.0ms/round latency
  const catProf = createTasteProfile({ id: 'cat-brain', constraints: { catalogRate: 1.0, synthRate: 0 } });
  const seenZones = new Set();
  const seenHeads = new Set();
  const t0 = performance.now();
  for (let r = 0; r < 30; r++) {
    const pair = selectNextPair(catProf, P, { seed: 9100 + r * 53 });
    assert.ok(isLayoutCatalogId(pair.left.archetypeId) && isLayoutCatalogId(pair.right.archetypeId));
    const sL = decodeLayoutCatalogId(pair.left.archetypeId);
    const sR = decodeLayoutCatalogId(pair.right.archetypeId);
    seenZones.add(sL.zone);
    seenZones.add(sR.zone);
    seenHeads.add(sL.headline);
    seenHeads.add(sR.headline);
    // Prefer curated favorite zones when present to test lzone: residual convergence
    const pick = LAYOUT_ZONES[sL.indices[0]].favorite ? 'left' : LAYOUT_ZONES[sR.indices[0]].favorite ? 'right' : (r % 2 === 0 ? 'left' : 'right');
    recordDuelOutcome(catProf, pair.left, pair.right, pick, { rtMs: 1000 });
  }
  const avgMs = (performance.now() - t0) / 30;
  const maxAllowedMs = 3.0 * CI_LATENCY_MULT;
  assert.ok(seenZones.size >= 18, `Expected >= 18 unique zones in 30 catalog rounds, got ${seenZones.size}`);
  assert.ok(seenHeads.size >= 12, `Expected >= 12 unique headlines in 30 catalog rounds, got ${seenHeads.size}`);
  assert.ok(Object.keys(catProf.residuals || {}).some((k) => k.startsWith('lzone:')), 'Must learn lzone: residuals');
  assert.ok(Object.keys(catProf.residuals || {}).some((k) => k.startsWith('lhead:')), 'Must learn lhead: residuals');
  assert.ok(avgMs <= maxAllowedMs, `Catalog mode latency ${avgMs.toFixed(2)}ms/round > ${maxAllowedMs.toFixed(2)}ms`);
});
