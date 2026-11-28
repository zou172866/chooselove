/**
 * ChooseLove v1.2 Interactive Workbench Controller (ui/app.mjs)
 *
 * Thin presentation shell cleanly separated from pure core/ modules:
 *  - Dual-mode auto-detection (Server Mode via /api/health vs Zero-Install Standalone HTML)
 *  - Unbiased randomized L/R duels + Honest Rolling Holdout Guess Rate ("我猜中了你 X/10 次")
 *  - Reaction-Time Weighting (drift-diffusion alpha) + Exact Undo (Z / Ctrl+Z)
 *  - Local-Lock Hotkeys: Q (keep archetype, swap palette), W (keep palette, swap archetype), E (single-gene mutation)
 *  - 180px Xiaohongshu Dual-Column Mock Feed Preview Toggle + 2x2 Quad PL Blind-Pick Mode (1/2/3/4)
 *  - 400ms Near-Peak Both-Love Crossfade vs Far-Peak Multi-Taste Toast + Davidson Tie (T)
 *  - Dual-Track 1D Slider (Continuous Refine vs Single-Gene Crossbreed w/ [0.42,0.58] Crossfade) + 9-Frame Filmstrip
 *  - Channel A 12D Self-Calibrated Local Inspiration Analyzer (strength 0.30)
 */

import { PALETTES_BUNDLE } from '../data/palettes_bundle.mjs';
import {
  ALL_ARCHETYPES,
  ARCHETYPE_FAMILIES,
  TOPOLOGY_CATEGORIES,
  getArchetype,
  getTopologyMeta,
} from '../core/archetypes/index.mjs';
import { MATERIAL_SKINS, MATERIAL_SKIN_MAP } from '../core/rough_riso.mjs';
import { registerArtPlugin, getArtLayer } from '../core/generative_art.mjs';
import {
  FONT_PERSONALITIES,
  getAllFontPersonalities,
  sanitizeCustomFontMeta,
  registerCustomFontPersonality,
  unregisterCustomFontPersonality,
  listCustomFontPersonalities,
  buildFontFaceCss,
  escapeHtml,
} from '../core/typography.mjs';
import {
  renderCoverFragment,
  renderCoverDocument,
  DEFAULT_COVER_COPY,
  COVER_COPY_PRESETS,
  ASPECT_SPECS,
} from '../core/cover_renderer.mjs';
import {
  CONTENT_MODES,
  MODE_PRESETS,
  FOCAL_ART_TOTEMS,
  getContentModeMeta,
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
  randomSynthArchetypeId,
  sampleDirectorCutSynthId,
  generateDirectorNote,
  decodeSynthSpec,
  encodeSynthSpec,
} from '../core/layout_synthesizer.mjs';
import {
  LAYOUT_ZONES,
  LAYOUT_HEADLINES,
  LAYOUT_FRAMES,
  LAYOUT_CHROMES,
  LAYOUT_SPACES,
  LAYOUT_CATALOG_TOTAL,
  isLayoutCatalogId,
  decodeLayoutCatalogId,
  catalogNumToLayoutId,
  queryLayoutCatalogPage,
  randomLayoutCatalogId,
} from '../core/layout_catalog.mjs';
import {
  APP_VERSION,
  LATENT_DIMS,
  createGenome,
  encodeSrefCode,
  decodeSrefCode,
  encodeProfileCode,
  decodeProfileCode,
  exportDesignTokensCss,
  exportDesignMarkdown,
} from '../core/genome.mjs';
import {
  createTasteProfile,
  applyPriorVector,
  recordDuelOutcome,
  undoLastOutcome,
  registerFavoritePrototype,
  selectNextPair,
  selectNextQuad,
  recordQuadOutcome,
  getGuessAccuracy,
  hybridizeGenomes,
  mutateSingleGene,
  createLineSearchSegment,
  evaluateLineSearchPoint,
  getLineSearchFilmstrip,
  submitLineSearchChoice,
  getTopRecommendations,
  getFunnelStage,
} from '../core/evolution.mjs';
import {
  createInspirationRanker,
  pickInspirationDuel,
  recordInspirationPick,
  getInspirationLeaderboard,
  analyzePixelBuffer,
  buildPriorFromInspiration,
} from '../core/inspiration_analyzer.mjs';

const STORAGE_KEY = 'chooselove_v2_state';
const PALETTES = [...PALETTES_BUNDLE.palettes];

/* =========================================================================
 * Application State
 * ========================================================================= */
function createDefaultUiCopy() {
  const firstPreset = MODE_PRESETS['cover-editorial']?.[0] || {};
  return {
    ...DEFAULT_COVER_COPY,
    ...firstPreset,
    contentMode: 'cover-editorial',
    focalMode: 'auto-art',
    hideTitle: false,
    hideChrome: true,
    fullBleedMedia: false,
    mediaStyle: 'original',
    presetIndex: 0,
    totemSeedOffset: 0,
    totemId: '',
    glyph: firstPreset.glyph || '排',
    userImage: '',
    userImages: [],
    collageEnabled: true,
    _userEdited: false,
    _v2ModeSet: false,
  };
}

const WIREFRAME_MONO_PALETTE = {
  id: 'wireframe-mono',
  n: '纯黑白排版线框',
  c: 'mono',
  hex: ['#F7F6F2', '#141414', '#4A4A46', '#E4E2DA', '#141414'],
};

const state = {
  serverMode: false,
  fontSources: [],
  activeView: 'duel',
  aspect: '3:4',
  atlasMode: 'catalog',
  atlasFilter: 'all',
  atlasUseCurrentPal: false,
  atlasWireframe: false,
  catalogFilter: { zone: '', headline: '', frame: '', chrome: '', space: '', favoritesOnly: false },
  catalogPage: 1,
  catalogSeedOffset: 0,
  catalogPinnedId: '',
  synthUseCurrentPal: false,
  synthDirectorMode: true,
  synthLocked: { partition: '', placement: '', surface: '', lighting: '', frame: '', rhythm: '', scale: '', ornament: '' },
  synthBatch: [],
  synthRollNonce: 1,
  xrayOpen: false,
  exprDrawerOpen: false,
  feedPreview180: false,
  quadMode: false,
  sliderTrack: 'refine',
  profiles: [],
  activeProfileId: null,
  copy: createDefaultUiCopy(),
  uploadedMedia: [],
  collagePalette: null,
  duel: null,
  quad: null,
  duelShownAt: performance.now(),
  sliderSeg: null,
  sliderT: 0.5,
  hybridA: null,
  hybridB: null,
  hybridT: 0.5,
  inspRanker: createInspirationRanker([]),
  inspDuel: null,
  extraPalettes: [],
};

const $ = (id) => document.getElementById(id);

function allPalettes() {
  return state.extraPalettes.length ? [...state.extraPalettes, ...PALETTES] : PALETTES;
}

function activeProfile() {
  let p = state.profiles.find((x) => x.id === state.activeProfileId);
  if (!p) {
    p = createTasteProfile({ id: 'default', name: '默认品味档案' });
    state.profiles = [p];
    state.activeProfileId = p.id;
  }
  return p;
}

let toastTimer = null;
function showToast(msg, ms = 2400) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* =========================================================================
 * Persistence (localStorage + Server JSON sync)
 * ========================================================================= */
function saveLocal() {
  try {
    const safeCopy = { ...state.copy };
    if (safeCopy.userImage && safeCopy.userImage.length > 260000) {
      safeCopy.userImage = '';
    }
    if (Array.isArray(safeCopy.userImages)) {
      const totalLen = safeCopy.userImages.reduce((acc, s) => acc + String(s || '').length, 0);
      if (totalLen > 260000) safeCopy.userImages = [];
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        activeProfileId: state.activeProfileId,
        profiles: state.profiles,
        copy: safeCopy,
        aspect: state.aspect,
      })
    );
  } catch {
    // ignore quota errors
  }
}

async function syncProfileToServer(profile) {
  if (!state.serverMode) return;
  try {
    await fetch(`/api/profiles/${encodeURIComponent(profile.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
  } catch {
    // non-fatal
  }
}

function persistActiveProfile() {
  saveLocal();
  syncProfileToServer(activeProfile());
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('chooselove_v1_state');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.profiles) && parsed.profiles.length) {
      state.profiles = parsed.profiles.map((p) => createTasteProfile(p));
      state.activeProfileId = parsed.activeProfileId || state.profiles[0].id;
    }
    if (parsed.copy) {
      const migrated = { ...createDefaultUiCopy(), ...parsed.copy };
      // Upgrade pre-v2.0 default pure-abstract sessions (unmodified) to Xiaohongshu real cover typography
      if (!parsed.copy.contentMode || (parsed.copy.contentMode === 'pure-abstract' && !parsed.copy._userEdited && !parsed.copy._v2ModeSet)) {
        const preset = MODE_PRESETS['cover-editorial']?.[0] || {};
        Object.assign(migrated, preset, {
          contentMode: 'cover-editorial',
          focalMode: 'auto-art',
          hideChrome: true,
          hideTitle: false,
        });
      }
      state.copy = migrated;
    }
    if (parsed.aspect && ASPECT_SPECS[parsed.aspect]) state.aspect = parsed.aspect;
  } catch {
    // start clean
  }
}

/* =========================================================================
 * Proportional Cover Preview Mount (exact 1:1 visual fidelity with @2x PNG)
 * ========================================================================= */
const styleElMap = new Map();

function mountCover(container, genome, aspect, maxW, maxH, opts = {}) {
  if (!container || !genome) return null;
  const lockedFont = activeProfile()?.constraints?.lockedFont;
  const effectiveGenome = lockedFont && genome.fontId !== lockedFont ? { ...genome, fontId: lockedFont } : genome;
  const frag = renderCoverFragment(effectiveGenome, state.copy, {
    aspect,
    highDetail: Boolean(opts.highDetail),
  });
  const scale = Math.min(maxW / frag.w, maxH / frag.h);
  const boxW = Math.round(frag.w * scale);
  const boxH = Math.round(frag.h * scale);

  container.style.width = `${boxW}px`;
  container.style.height = `${boxH}px`;
  container.innerHTML = `<div class="cl-preview-scaler" style="width:${frag.w}px; height:${frag.h}px; transform:scale(${scale.toFixed(4)});">${frag.html}</div>`;

  const key = container.id || `anon_${Math.random().toString(36).slice(2, 7)}`;
  if (!container.id) container.id = key;
  let styleTag = styleElMap.get(key);
  if (!styleTag) {
    styleTag = document.createElement('style');
    document.head.appendChild(styleTag);
    styleElMap.set(key, styleTag);
  }
  styleTag.textContent = frag.css;

  const rootEl = container.querySelector('.cl-cover-root');
  if (rootEl && genome.skinId === 'holo-foil') {
    container.onmousemove = (e) => {
      const rect = container.getBoundingClientRect();
      const px = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      const py = Math.round(((e.clientY - rect.top) / rect.height) * 100);
      rootEl.style.setProperty('--holo-x', `${px}%`);
      rootEl.style.setProperty('--holo-y', `${py}%`);
    };
  } else {
    container.onmousemove = null;
  }
  return frag;
}

function genomeCaption(genome) {
  const arch = getArchetype(genome.archetypeId);
  const topo = getTopologyMeta(arch.topology || 'top-title');
  const skin = MATERIAL_SKIN_MAP.get(genome.skinId);
  const art = getArtLayer(genome.artLayerId);
  if (arch.directorNote) {
    return `${arch.name} [${topo.short}] · ${arch.directorNote}`;
  }
  return `${arch.name} [${topo.short}] · ${skin?.name || genome.skinId} · ${art?.name || genome.artLayerId}`;
}

/* =========================================================================
 * View 1: Blind-Pick Duel (1v1 / 180px Mock Feed / 2x2 Quad PL)
 * ========================================================================= */
function renderLockStatusBanner() {
  const banner = $('lock-status-banner');
  if (!banner) return;
  const c = activeProfile().constraints || {};
  const parts = [];
  if (c.lockedPalette) {
    const dots = (c.lockedPalette.hex || []).slice(0, 5)
      .map((h) => `<span class="cl-lock-dot" style="background:${escapeHtml(h)};" title="${escapeHtml(h)}"></span>`)
      .join('');
    parts.push(`<span class="cl-lock-swatches">${dots}</span><span>已锁配色「${escapeHtml(c.lockedPalette.n || c.lockedPalette.id || '当前色板')}」，正在连刷 87 套不同空间排版</span>`);
  }
  if (c.lockedArchetype) {
    parts.push(`<span>已锁排版「${escapeHtml(getArchetype(c.lockedArchetype).name)}」，仅换配色与材质</span>`);
  }
  if (c.lockedTopology) {
    parts.push(`<span>已锁空间拓扑「${escapeHtml(getTopologyMeta(c.lockedTopology).name)}」</span>`);
  }
  if (!parts.length) {
    banner.style.display = 'none';
    banner.innerHTML = '';
    return;
  }
  banner.style.display = 'flex';
  banner.innerHTML = `<div class="cl-lock-banner-info">${parts.join(' · ')}</div>
    <button class="cl-mini-btn" id="btn-banner-clear-lock">✕ 解除锁定恢复全库盲选</button>`;
  $('btn-banner-clear-lock').onclick = () => clearQuickLocks();
}

function updateHeaderMetrics() {
  const prof = activeProfile();
  $('round-pill').textContent = `第 ${prof.rounds} 轮`;
  const gs = getGuessAccuracy(prof, 10);
  $('guess-badge').textContent = gs.total > 0 ? `猜中 ${gs.hits}/${gs.total}` : '猜中 --/10';
  const c = prof.constraints || {};
  const hasQuickLock = Boolean(c.lockedArchetype || c.lockedPalette || c.lockedTopology);
  const clearBtn = $('btn-quick-clear-lock');
  if (clearBtn) clearBtn.style.display = hasQuickLock ? 'inline-block' : 'none';
  renderLockStatusBanner();
}

function nextDuel() {
  const prof = activeProfile();
  if (state.quadMode) {
    state.quad = selectNextQuad(prof, allPalettes());
  } else {
    state.duel = selectNextPair(prof, allPalettes());
  }
  state.duelShownAt = performance.now();
  renderDuel();
}

function renderMockFeed180() {
  const grid = $('feed-grid-180');
  if (!grid || !state.duel) return;
  const { left, right } = state.duel;
  const aspect = state.aspect === '9:16' || state.aspect === '3:4' ? state.aspect : '3:4';

  const makeDistractor = (title, author, likes, bg1, bg2, badge) => `
    <div class="cl-feed-item distractor">
      <div style="width:180px; height:220px; background:linear-gradient(150deg, ${bg1}, ${bg2}); padding:16px; display:flex; flex-direction:column; justify-content:space-between; color:#FFFFFF;">
        <span style="align-self:flex-start; background:rgba(0,0,0,0.35); padding:3px 8px; border-radius:999px; font-size:10px; font-weight:800;">${badge}</span>
        <div style="font-size:20px; font-weight:900; line-height:1.18;">${title}</div>
        <span style="font-size:10px; opacity:0.85;">日常信息流对照卡</span>
      </div>
      <div class="cl-feed-title">${title}</div>
      <div class="cl-feed-meta"><span>${author}</span><span>♥ ${likes}</span></div>
    </div>`;

  grid.innerHTML = `
    <div class="cl-feed-item clickable" id="feed-pick-left">
      <div class="cl-preview-frame" id="preview-feed-left" style="border-radius:0; box-shadow:none;"></div>
      <div class="cl-feed-title">候选 A · ${escapeHtml(state.copy.contentMode === 'pure-abstract' ? '纯视觉构成方案 A' : (state.copy.title || '无字纯画面'))}</div>
      <div class="cl-feed-meta"><span>${escapeHtml(state.copy.contentMode === 'pure-abstract' ? 'PURE FORM' : state.copy.brand)}</span><span>选 A (←)</span></div>
    </div>
    ${makeDistractor('打工人周末 48 小时极简桌面改造实录', '桌面美学志', '2.4k', '#2D3A4B', '#587291', '居家')}
    ${makeDistractor('把常用效率工具精简到只剩 3 个之后', '效率研究社', '1.8k', '#4A3B32', '#8B6D5C', '效率')}
    <div class="cl-feed-item clickable" id="feed-pick-right">
      <div class="cl-preview-frame" id="preview-feed-right" style="border-radius:0; box-shadow:none;"></div>
      <div class="cl-feed-title">候选 B · ${escapeHtml(state.copy.contentMode === 'pure-abstract' ? '纯视觉构成方案 B' : (state.copy.title || '无字纯画面'))}</div>
      <div class="cl-feed-meta"><span>${escapeHtml(state.copy.contentMode === 'pure-abstract' ? 'PURE FORM' : state.copy.brand)}</span><span>选 B (→)</span></div>
    </div>
  `;

  mountCover($('preview-feed-left'), left, aspect, 180, 320, { highDetail: false });
  mountCover($('preview-feed-right'), right, aspect, 180, 320, { highDetail: false });
  $('feed-pick-left').onclick = () => handleDuelPick('left');
  $('feed-pick-right').onclick = () => handleDuelPick('right');
}

function renderQuadStage() {
  const stageEl = $('duel-stage-quad');
  if (!stageEl) return;
  const prof = activeProfile();
  if (!state.quad) state.quad = selectNextQuad(prof, allPalettes());
  const { items, stage } = state.quad;
  $('stage-label').textContent = stage.label;
  $('duel-prob').textContent = '2×2 四图 Plackett-Luce · 按 1/2/3/4 或直接点击';

  const isWide = state.aspect === '16:9' || state.aspect === '4:3';
  const maxW = isWide ? 340 : 210;
  const maxH = isWide ? 210 : 280;

  stageEl.innerHTML = items
    .map(
      (g, i) => `
      <div class="cl-quad-card" data-quad-idx="${i}">
        <span class="cl-quad-key">${i + 1}</span>
        <div class="cl-preview-frame" id="preview-quad-${i}"></div>
        <div class="cl-card-caption">${escapeHtml(getArchetype(g.archetypeId).name)} (${getArchetype(g.archetypeId).grammar || 'G1'})</div>
      </div>`
    )
    .join('');

  items.forEach((g, i) => {
    mountCover($(`preview-quad-${i}`), g, state.aspect, maxW, maxH, { highDetail: false });
  });
  stageEl.querySelectorAll('.cl-quad-card').forEach((card) => {
    card.onclick = () => handleQuadPick(Number(card.dataset.quadIdx));
  });
}

function renderDuel() {
  const prof = activeProfile();
  updateHeaderMetrics();

  $('btn-feed-180').classList.toggle('active', state.feedPreview180);
  $('btn-quad-mode').classList.toggle('active', state.quadMode);
  $('duel-stage-1v1').style.display = !state.quadMode && !state.feedPreview180 ? 'flex' : 'none';
  $('duel-stage-feed').style.display = !state.quadMode && state.feedPreview180 ? 'flex' : 'none';
  $('duel-stage-quad').style.display = state.quadMode ? 'grid' : 'none';

  if (state.quadMode) {
    renderQuadStage();
    if (state.xrayOpen) renderXray();
    return;
  }

  if (!state.duel) state.duel = selectNextPair(prof, allPalettes());
  const { left, right, stage, predictedLeftWinProb } = state.duel;
  $('stage-label').textContent = stage.label;
  $('duel-prob').textContent = `预测 ${(predictedLeftWinProb * 100).toFixed(0)}% vs ${((1 - predictedLeftWinProb) * 100).toFixed(0)}% · GH-BALD 无偏配对`;

  if (state.feedPreview180) {
    renderMockFeed180();
  } else {
    const isWide = state.aspect === '16:9' || state.aspect === '4:3';
    const maxW = isWide ? 470 : 350;
    const maxH = isWide ? 340 : 475;
    mountCover($('preview-left'), left, state.aspect, maxW, maxH, { highDetail: false });
    mountCover($('preview-right'), right, state.aspect, maxW, maxH, { highDetail: false });
    $('caption-left').textContent = genomeCaption(left);
    $('caption-right').textContent = genomeCaption(right);
  }

  if (state.xrayOpen) renderXray();
}

function playNearPeakCrossfade(parentA, child) {
  const overlay = $('both-crossfade');
  if (!overlay || state.feedPreview180 || state.quadMode) return;
  mountCover($('preview-birth-parent'), parentA, state.aspect, 240, 320, { highDetail: false });
  mountCover($('preview-birth-child'), child, state.aspect, 240, 320, { highDetail: false });
  overlay.classList.remove('morph');
  overlay.classList.add('show');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => overlay.classList.add('morph'));
  });
  setTimeout(() => {
    overlay.classList.remove('show', 'morph');
  }, 460);
}

function handleDuelPick(outcome) {
  const prof = activeProfile();
  if (!state.duel) return;
  const rtMs = Math.max(120, performance.now() - state.duelShownAt);
  const prevLeft = state.duel.left;
  const res = recordDuelOutcome(prof, state.duel.left, state.duel.right, outcome, { rtMs });
  persistActiveProfile();
  refreshProfileDropdown();

  if (res.driftTriggered) {
    showToast('检测到口味切换！已启动自适应遗忘并重开探索', 2800);
  } else if (outcome === 'both') {
    if (res.bothMode === 'far-peaks') {
      showToast('已记住你的两种口味！（多峰原型已登记，避免温吞折中）', 2800);
    } else {
      showToast('近峰双爱！已杂交出精修子代进入下一轮');
      if (res.offspring?.[0]) playNearPeakCrossfade(prevLeft, res.offspring[0]);
    }
  } else if (outcome === 'neither') {
    showToast('已记入门槛基准，切换全新美学方向');
  } else if (outcome === 'tie') {
    showToast('已记录平局（Davidson 似然），细化当前审美边界');
  } else if (prof.rounds > 0 && prof.rounds % 10 === 0 && res.guessStats.total >= 5) {
    showToast(`第 ${prof.rounds} 轮诚实复盘：我猜中了你 ${res.guessStats.hits}/${res.guessStats.total} 次！`, 3000);
  }

  nextDuel();
}

function handleQuadPick(idx) {
  const prof = activeProfile();
  if (!state.quad || !state.quad.items[idx]) return;
  const rtMs = Math.max(120, performance.now() - state.duelShownAt);
  recordQuadOutcome(prof, state.quad.items, idx, { rtMs });
  persistActiveProfile();
  refreshProfileDropdown();
  nextDuel();
}

function handleUndo() {
  const prof = activeProfile();
  if (!undoLastOutcome(prof)) {
    showToast('当前没有可撤销的历史轮次');
    return;
  }
  persistActiveProfile();
  refreshProfileDropdown();
  nextDuel();
  showToast(`已精确撤销，回到第 ${prof.rounds} 轮`);
}

function addFavorite(genome, msg = '已收藏进精选库并登记多峰原型') {
  const prof = activeProfile();
  const sref = encodeSrefCode(genome);
  if (!prof.favorites.some((f) => encodeSrefCode(f) === sref)) {
    prof.favorites.unshift(genome);
    if (prof.favorites.length > 36) prof.favorites.pop();
  }
  registerFavoritePrototype(prof, genome);
  persistActiveProfile();
  showToast(msg);
  if (state.activeView === 'export') renderExportView();
}

/* =========================================================================
 * View 1B: 87-Layout Spatial Topology Atlas
 * ========================================================================= */
const ATLAS_CURATED_PALS = [
  'gumroad-macaron', 'os-alert-sky', 'warm-paper-cobalt', 'retro-butter-red',
  'ghibli-howl-sky', 'cn-xuanzhi-mo', 'catppuccin-mocha-lavender', 'flexoki-light',
  'wes-grand-budapest', 'catppuccin-latte-mauve', 'wada-001', 'tokyo-night-storm',
];

function getAtlasSamplePalette(idx) {
  const prof = activeProfile();
  if (state.atlasUseCurrentPal) {
    return prof.constraints?.lockedPalette || state.duel?.left?.palette || PALETTES[0];
  }
  const wantId = ATLAS_CURATED_PALS[idx % ATLAS_CURATED_PALS.length];
  return PALETTES.find((p) => p.id === wantId) || PALETTES[(idx * 17) % PALETTES.length];
}

function getAtlasFilteredArchetypes() {
  const f = state.atlasFilter;
  if (f === 'all') return ALL_ARCHETYPES;
  if (f === 'atelier-editorial') return ALL_ARCHETYPES.filter((a) => a.family === 'atelier-editorial');
  if (f === 'signature-curated') return ALL_ARCHETYPES.filter((a) => a.family === 'signature-curated');
  if (f === 'layout-masters') return ALL_ARCHETYPES.filter((a) => a.family === 'layout-masters');
  return ALL_ARCHETYPES.filter((a) => (a.topology || 'top-title') === f);
}

function syncCatalogControls() {
  const isCatalog = state.atlasMode === 'catalog';
  document.querySelectorAll('#atlas-mode-pills .cl-pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.atlasMode === state.atlasMode);
  });
  if ($('catalog-controls')) $('catalog-controls').style.display = isCatalog ? 'flex' : 'none';
  if ($('atlas-filter-pills')) $('atlas-filter-pills').style.display = isCatalog ? 'none' : 'flex';
  if ($('btn-catalog-favs')) {
    $('btn-catalog-favs').style.display = isCatalog ? 'inline-flex' : 'none';
    $('btn-catalog-favs').classList.toggle('active', Boolean(state.catalogFilter.favoritesOnly));
  }
  if ($('btn-catalog-shuffle')) $('btn-catalog-shuffle').style.display = isCatalog ? 'inline-flex' : 'none';
  if ($('btn-atlas-wireframe')) $('btn-atlas-wireframe').classList.toggle('active', Boolean(state.atlasWireframe));
  if ($('btn-atlas-pal-mode')) $('btn-atlas-pal-mode').classList.toggle('active', Boolean(state.atlasUseCurrentPal));

  if ($('atlas-heading')) {
    $('atlas-heading').textContent = isCatalog
      ? `封面排版总库 · ${LAYOUT_CATALOG_TOTAL.toLocaleString()} 套纯结构排版（不含换色）`
      : `手工精排经典图鉴 · ${ALL_ARCHETYPES.length} 套原创流派骨架`;
  }
  if ($('atlas-sub')) {
    $('atlas-sub').textContent = isCatalog
      ? '36 主构图（含 8 套私心最爱）× 18 标题排法（含 2 套私心最爱）× 10 画框 × 8 边栏 × 6 留白 = 311,040 套真结构排版；顶部输入你的封面标题即可全库实时预览，支持编号 L-000001～L-311040 直达与黑白线框比版。'
      : '保留全部 105 套手工原创骨架（含 18 套编辑部特选、20 套私藏特调与 7 大空间拓扑），随时一键锁定或送入盲选进化。';
  }
  if ($('cat-zone')) $('cat-zone').value = state.catalogFilter.zone || '';
  if ($('cat-headline')) $('cat-headline').value = state.catalogFilter.headline || '';
  if ($('cat-frame')) $('cat-frame').value = state.catalogFilter.frame || '';
  if ($('cat-chrome')) $('cat-chrome').value = state.catalogFilter.chrome || '';
  if ($('cat-space')) $('cat-space').value = state.catalogFilter.space || '';
}

function renderCatalogAtlas(gridEl) {
  const lockTopoBtn = $('btn-atlas-lock-topo');
  if (lockTopoBtn) lockTopoBtn.style.display = 'none';

  const res = queryLayoutCatalogPage(state.catalogFilter, state.catalogPage, 12, state.catalogSeedOffset);
  state.catalogPage = res.page;
  let items = res.items;

  if (state.catalogPinnedId && isLayoutCatalogId(state.catalogPinnedId)) {
    const pinSpec = decodeLayoutCatalogId(state.catalogPinnedId);
    const pinEntry = {
      id: state.catalogPinnedId,
      spec: pinSpec,
      zoneMeta: LAYOUT_ZONES[pinSpec.indices[0]],
      headlineMeta: LAYOUT_HEADLINES[pinSpec.indices[1]],
      frameMeta: LAYOUT_FRAMES[pinSpec.indices[2]],
      chromeMeta: LAYOUT_CHROMES[pinSpec.indices[3]],
      spaceMeta: LAYOUT_SPACES[pinSpec.indices[4]],
      pinned: true,
    };
    items = [pinEntry, ...items.filter((x) => x.id !== state.catalogPinnedId).slice(0, 11)];
  }

  if ($('cat-hit-summary')) {
    $('cat-hit-summary').textContent = `命中 ${res.total.toLocaleString()} / ${LAYOUT_CATALOG_TOTAL.toLocaleString()} 套 · 第 ${res.page.toLocaleString()} / ${res.totalPages.toLocaleString()} 页`;
  }
  if ($('btn-cat-prev')) $('btn-cat-prev').disabled = res.page <= 1;
  if ($('btn-cat-next')) $('btn-cat-next').disabled = res.page >= res.totalPages;

  const isWide = state.aspect === '16:9' || state.aspect === '4:3';
  const maxW = isWide ? 240 : 192;
  const maxH = isWide ? 168 : 256;
  const lockedFont = activeProfile().constraints.lockedFont;
  const cssChunks = [];
  const genomes = [];

  const cardsHtml = items
    .map((entry, idx) => {
      const pal = state.atlasWireframe
        ? WIREFRAME_MONO_PALETTE
        : getAtlasSamplePalette(idx + state.catalogPage * 3 + state.catalogSeedOffset);
      const g = createGenome({
        seed: 2026 + entry.spec.catalogNum,
        archetypeId: entry.id,
        skinId: 'matte-clean',
        artLayerId: 'clean-none',
        palette: pal,
        fontId: lockedFont || 'source-sans',
      });
      genomes.push(g);
      const frag = renderCoverFragment(g, state.copy, {
        aspect: state.aspect,
        highDetail: false,
        uid: `cat${idx}_${entry.id.slice(7)}`,
      });
      cssChunks.push(frag.css);
      const scale = Math.min(maxW / frag.w, maxH / frag.h);
      const boxW = Math.round(frag.w * scale);
      const boxH = Math.round(frag.h * scale);
      const isFavItem = Boolean(entry.zoneMeta.favorite || entry.headlineMeta.favorite);

      return `<article class="cl-atlas-card ${entry.pinned ? 'pinned' : ''}" data-cat-idx="${idx}">
        <div class="cl-preview-frame" style="width:${boxW}px; height:${boxH}px;">
          <div class="cl-preview-scaler" style="width:${frag.w}px; height:${frag.h}px; transform:scale(${scale.toFixed(4)});">${frag.html}</div>
        </div>
        <div class="cl-atlas-meta">
          <span class="cl-atlas-title" title="${escapeHtml(`${entry.zoneMeta.name} × ${entry.headlineMeta.name}`)}">${escapeHtml(entry.zoneMeta.short)} × ${escapeHtml(entry.headlineMeta.short)}</span>
          <button class="cl-atlas-tag ${isFavItem ? 'sig' : 'master'} mono" data-cat-copy="${escapeHtml(entry.spec.catalogCode)}" title="点击复制排版编号 ${escapeHtml(entry.spec.catalogCode)}" style="cursor:pointer; border:none;">${escapeHtml(entry.spec.catalogCode)}</button>
        </div>
        <div class="cl-catalog-sub">
          <span>${escapeHtml(entry.frameMeta.short)} · ${escapeHtml(entry.chromeMeta.short)}</span>
          <span>${escapeHtml(entry.spaceMeta.short)}</span>
        </div>
        <div class="cl-atlas-actions">
          <button class="cl-mini-btn cl-mini-sky" data-cat-lock="${idx}" title="锁定这套精确结构进盲选，只换配色与字体">锁版刷色</button>
          <button class="cl-mini-btn" data-cat-zone="${escapeHtml(entry.spec.zone)}" title="固定这一主构图，横向对比全部 18 种标题排法">同构图比标题</button>
          <button class="cl-mini-btn" data-cat-hybrid="${idx}" title="送入杂交台进行 5 轴排版基因杂交">→ 杂交A</button>
          <button class="cl-mini-btn" data-cat-fav="${idx}" title="收藏进精选库并登记多峰原型">★ 收藏</button>
        </div>
      </article>`;
    })
    .join('');

  let atlasStyle = document.getElementById('cl-atlas-styles');
  if (!atlasStyle) {
    atlasStyle = document.createElement('style');
    atlasStyle.id = 'cl-atlas-styles';
    document.head.appendChild(atlasStyle);
  }
  atlasStyle.textContent = cssChunks.join('\n');
  gridEl.innerHTML = cardsHtml;

  gridEl.querySelectorAll('[data-cat-copy]').forEach((btn) => {
    btn.onclick = () => copyText(btn.dataset.catCopy, `已复制排版编号 ${btn.dataset.catCopy}`);
  });
  gridEl.querySelectorAll('[data-cat-lock]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.catLock)];
      if (!g) return;
      const prof = activeProfile();
      prof.constraints.lockedArchetype = g.archetypeId;
      prof.constraints.lockedTopology = null;
      prof.constraints.lockedFamily = null;
      prof.constraints.lockedPalette = null;
      persistActiveProfile();
      switchView('duel');
      nextDuel();
      showToast(`已锁定排版 ${decodeLayoutCatalogId(g.archetypeId).catalogCode}，进盲选专挑配色！`);
    };
  });
  gridEl.querySelectorAll('[data-cat-zone]').forEach((btn) => {
    btn.onclick = () => {
      state.catalogFilter.zone = btn.dataset.catZone;
      state.catalogFilter.headline = '';
      state.catalogFilter.favoritesOnly = false;
      state.catalogPinnedId = '';
      state.catalogPage = 1;
      renderAtlasView();
      const zMeta = LAYOUT_ZONES.find((z) => z.id === btn.dataset.catZone);
      showToast(`已锁定主构图「${zMeta?.name || btn.dataset.catZone}」，横向对比 18 种标题排法！`);
    };
  });
  gridEl.querySelectorAll('[data-cat-hybrid]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.catHybrid)];
      if (!g) return;
      state.hybridA = g;
      switchView('hybrid');
      showToast(`已将 ${decodeLayoutCatalogId(g.archetypeId).catalogCode} 送入杂交台母本 A！`);
    };
  });
  gridEl.querySelectorAll('[data-cat-fav]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.catFav)];
      if (g) addFavorite(g, `已收藏排版 ${decodeLayoutCatalogId(g.archetypeId).catalogCode}`);
    };
  });
}

function renderAtlasView() {
  const filterWrap = $('atlas-filter-pills');
  const gridEl = $('atlas-grid');
  if (!filterWrap || !gridEl) return;

  syncCatalogControls();
  if (state.atlasMode === 'catalog') {
    renderCatalogAtlas(gridEl);
    return;
  }

  const atelierCount = ALL_ARCHETYPES.filter((a) => a.family === 'atelier-editorial').length;
  const sigCount = ALL_ARCHETYPES.filter((a) => a.family === 'signature-curated').length;
  const masterCount = ALL_ARCHETYPES.filter((a) => a.family === 'layout-masters').length;
  const filters = [
    { id: 'all', label: `全部 (${ALL_ARCHETYPES.length})` },
    { id: 'atelier-editorial', label: `✦ 编辑部特选 (${atelierCount})` },
    { id: 'signature-curated', label: `★ 私藏特调 (${sigCount})` },
    { id: 'layout-masters', label: `GitHub 破格 (${masterCount})` },
    ...TOPOLOGY_CATEGORIES.map((t) => ({
      id: t.id,
      label: `${t.short} (${ALL_ARCHETYPES.filter((a) => (a.topology || 'top-title') === t.id).length})`,
    })),
  ];

  filterWrap.innerHTML = filters
    .map((item) => `<button class="cl-pill-btn ${state.atlasFilter === item.id ? 'active' : ''}" data-atlas-filter="${escapeHtml(item.id)}">${escapeHtml(item.label)}</button>`)
    .join('');

  filterWrap.querySelectorAll('[data-atlas-filter]').forEach((btn) => {
    btn.onclick = () => {
      state.atlasFilter = btn.dataset.atlasFilter;
      renderAtlasView();
    };
  });

  const isTopoFilter = TOPOLOGY_CATEGORIES.some((t) => t.id === state.atlasFilter);
  const lockTopoBtn = $('btn-atlas-lock-topo');
  if (lockTopoBtn) {
    lockTopoBtn.style.display = isTopoFilter ? 'inline-block' : 'none';
    if (isTopoFilter) {
      lockTopoBtn.textContent = `锁定「${getTopologyMeta(state.atlasFilter).short}」刷盲选`;
    }
  }

  const items = getAtlasFilteredArchetypes();
  const isWide = state.aspect === '16:9' || state.aspect === '4:3';
  const maxW = isWide ? 240 : 192;
  const maxH = isWide ? 168 : 256;

  const cssChunks = [];
  const genomes = [];
  const cardsHtml = items.map((arch, idx) => {
    const g = createGenome({
      seed: 2026 + idx * 37,
      archetypeId: arch.id,
      skinId: 'matte-clean',
      artLayerId: 'clean-none',
      palette: state.atlasWireframe ? WIREFRAME_MONO_PALETTE : getAtlasSamplePalette(idx),
      fontId: activeProfile().constraints.lockedFont || 'source-sans',
    });
    genomes.push(g);
    const frag = renderCoverFragment(g, state.copy, { aspect: state.aspect, highDetail: false, uid: `at${idx}_${arch.id.replace(/[^a-z0-9]/gi, '').slice(0, 6)}` });
    cssChunks.push(frag.css);
    const scale = Math.min(maxW / frag.w, maxH / frag.h);
    const boxW = Math.round(frag.w * scale);
    const boxH = Math.round(frag.h * scale);
    const topo = getTopologyMeta(arch.topology || 'top-title');
    const badgeCls =
      arch.family === 'atelier-editorial' || arch.family === 'signature-curated'
        ? 'sig'
        : arch.family === 'layout-masters'
          ? 'master'
          : '';
    const badgeTxt =
      arch.family === 'atelier-editorial'
        ? `编辑部 · ${topo.short}`
        : arch.family === 'signature-curated'
          ? `私藏 · ${topo.short}`
          : arch.family === 'layout-masters'
            ? `破格 · ${topo.short}`
            : topo.short;

    return `<article class="cl-atlas-card" data-atlas-idx="${idx}">
      <div class="cl-preview-frame" style="width:${boxW}px; height:${boxH}px;">
        <div class="cl-preview-scaler" style="width:${frag.w}px; height:${frag.h}px; transform:scale(${scale.toFixed(4)});">${frag.html}</div>
      </div>
      <div class="cl-atlas-meta">
        <span class="cl-atlas-title" title="${escapeHtml(arch.name)}">${escapeHtml(arch.name)}</span>
        <span class="cl-atlas-tag ${badgeCls}">${escapeHtml(badgeTxt)}</span>
      </div>
      <div class="cl-atlas-actions">
        <button class="cl-mini-btn" data-at-lock="${idx}" title="锁定这套排版，只换配色与材质">锁此排版</button>
        <button class="cl-mini-btn cl-mini-sky" data-at-keeppal="${idx}" title="锁这套配色，连刷全库排版">留色刷全库</button>
        <button class="cl-mini-btn" data-at-hybrid="${idx}" title="送入双图杂交台母本 A">→ 杂交A</button>
        <button class="cl-mini-btn" data-at-fav="${idx}" title="收藏进精选库并登记原型">★ 收藏</button>
      </div>
    </article>`;
  }).join('');

  let atlasStyle = document.getElementById('cl-atlas-styles');
  if (!atlasStyle) {
    atlasStyle = document.createElement('style');
    atlasStyle.id = 'cl-atlas-styles';
    document.head.appendChild(atlasStyle);
  }
  atlasStyle.textContent = cssChunks.join('\n');
  gridEl.innerHTML = cardsHtml;

  gridEl.querySelectorAll('[data-at-lock]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.atLock)];
      if (!g) return;
      const prof = activeProfile();
      prof.constraints.lockedArchetype = g.archetypeId;
      prof.constraints.lockedTopology = null;
      prof.constraints.lockedFamily = null;
      prof.constraints.lockedPalette = null;
      persistActiveProfile();
      switchView('duel');
      nextDuel();
      showToast(`已锁定排版「${getArchetype(g.archetypeId).name}」，仅换配色对比！`);
    };
  });

  gridEl.querySelectorAll('[data-at-keeppal]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.atKeeppal)];
      if (!g) return;
      lockPaletteFromGenome(g);
      switchView('duel');
    };
  });

  gridEl.querySelectorAll('[data-at-hybrid]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.atHybrid)];
      if (!g) return;
      state.hybridA = g;
      showToast(`已将「${getArchetype(g.archetypeId).name}」送入杂交台母本 A`);
    };
  });

  gridEl.querySelectorAll('[data-at-fav]').forEach((btn) => {
    btn.onclick = () => {
      const g = genomes[Number(btn.dataset.atFav)];
      if (!g) return;
      addFavorite(g, `已收藏「${getArchetype(g.archetypeId).name}」并登记原型`);
    };
  });
}

/* =========================================================================
 * View 2: SIGGRAPH 1D Sequential Line Search Slider (Dual-Track + 9-Frame Filmstrip)
 * ========================================================================= */
function initSliderSegment(forceNew = false) {
  if (!state.sliderSeg || forceNew) {
    state.sliderSeg = createLineSearchSegment(activeProfile(), allPalettes(), {
      mode: state.sliderTrack,
    });
    state.sliderT = 0.5;
    $('input-sls-range').value = '50';
    renderSliderFilmstrip();
  }
  renderSliderView();
}

function renderSliderFilmstrip() {
  const strip = $('slider-filmstrip');
  if (!strip || !state.sliderSeg) return;
  const frames = getLineSearchFilmstrip(state.sliderSeg);
  strip.innerHTML = frames
    .map(
      (fr) => `
      <button class="cl-film-thumb" data-film-t="${fr.t}" data-film-idx="${fr.index}" title="跳转到 ${Math.round(fr.t * 100)}%">
        <div class="cl-preview-frame" id="film-thumb-${fr.index}" style="border-radius:4px; box-shadow:none;"></div>
        <span class="cl-film-lbl">${Math.round(fr.t * 100)}%</span>
      </button>`
    )
    .join('');

  frames.forEach((fr) => {
    mountCover($(`film-thumb-${fr.index}`), fr.genome, '3:4', 56, 74, { highDetail: false });
  });
  strip.querySelectorAll('.cl-film-thumb').forEach((btn) => {
    btn.onclick = () => {
      state.sliderT = Number(btn.dataset.filmT);
      $('input-sls-range').value = String(Math.round(state.sliderT * 100));
      renderSliderView();
    };
  });
}

function renderSliderView() {
  if (!state.sliderSeg) {
    state.sliderSeg = createLineSearchSegment(activeProfile(), allPalettes(), { mode: state.sliderTrack });
    renderSliderFilmstrip();
  }
  const seg = state.sliderSeg;
  const t = state.sliderT;
  const genome = evaluateLineSearchPoint(seg, t);
  $('slider-pct-val').textContent = `${Math.round(t * 100)}%`;
  $('slider-end-label').textContent = seg.mode === 'refine'
    ? '100% · 最大不确定连续主轴（零跳变）'
    : `100% · 单基因跨界 (${seg.mutatedGene || 'skinId'})`;

  const isWide = state.aspect === '16:9' || state.aspect === '4:3';
  const maxW = isWide ? 560 : 370;
  const maxH = isWide ? 360 : 490;
  const layerA = $('preview-slider');
  const layerB = $('preview-slider-b');

  // A3.1 Crossbreed track smooth opacity crossfade in t in [0.42, 0.58] (zero flicker!)
  if (seg.mode === 'crossbreed' && t >= 0.42 && t <= 0.58) {
    const alpha = (t - 0.42) / 0.16;
    const gA = evaluateLineSearchPoint(seg, 0.41);
    const gB = evaluateLineSearchPoint(seg, 0.59);
    mountCover(layerA, gA, state.aspect, maxW, maxH, { highDetail: true });
    mountCover(layerB, gB, state.aspect, maxW, maxH, { highDetail: true });
    layerA.style.opacity = String((1 - alpha).toFixed(3));
    layerB.style.opacity = String(alpha.toFixed(3));
  } else {
    mountCover(layerA, genome, state.aspect, maxW, maxH, { highDetail: true });
    layerA.style.opacity = '1';
    layerB.style.opacity = '0';
  }

  $('caption-slider').textContent = genomeCaption(genome);

  // Highlight nearest ghost filmstrip frame
  const nearestIdx = Math.round(t * 8);
  document.querySelectorAll('#slider-filmstrip .cl-film-thumb').forEach((el) => {
    el.classList.toggle('active', Number(el.dataset.filmIdx) === nearestIdx);
  });
  return genome;
}

/* =========================================================================
 * View 3: 0%..100% Free Dual-Genome Hybridizer
 * ========================================================================= */
function getHybridPool() {
  const prof = activeProfile();
  const list = [];
  const pushUnique = (label, g) => { if (g) list.push({ label, genome: g }); };
  if (state.duel) {
    pushUnique(`当前左图 · ${getArchetype(state.duel.left.archetypeId).name}`, state.duel.left);
    pushUnique(`当前右图 · ${getArchetype(state.duel.right.archetypeId).name}`, state.duel.right);
  }
  prof.favorites.forEach((g, i) => pushUnique(`收藏 #${i + 1} · ${getArchetype(g.archetypeId).name}`, g));
  prof.champions.slice(0, 8).forEach((g, i) => pushUnique(`冠军 #${i + 1} · ${getArchetype(g.archetypeId).name}`, g));
  if (list.length < 2) {
    const pair = selectNextPair(prof, allPalettes());
    pushUnique(`样例 A · ${getArchetype(pair.left.archetypeId).name}`, pair.left);
    pushUnique(`样例 B · ${getArchetype(pair.right.archetypeId).name}`, pair.right);
  }
  return list;
}

function renderHybridView() {
  const pool = getHybridPool();
  if (!state.hybridA) state.hybridA = pool[0].genome;
  if (!state.hybridB) state.hybridB = pool[Math.min(1, pool.length - 1)].genome;

  const fillSelect = (selEl, current) => {
    const curCode = encodeSrefCode(current);
    selEl.innerHTML = pool
      .map((item, idx) => `<option value="${idx}" ${encodeSrefCode(item.genome) === curCode ? 'selected' : ''}>${escapeHtml(item.label)}</option>`)
      .join('');
    selEl.onchange = () => {
      const chosen = pool[Number(selEl.value)]?.genome;
      if (!chosen) return;
      if (selEl.id === 'hybrid-select-a') state.hybridA = chosen;
      else state.hybridB = chosen;
      renderHybridPreviews();
    };
  };

  fillSelect($('hybrid-select-a'), state.hybridA);
  fillSelect($('hybrid-select-b'), state.hybridB);
  renderHybridPreviews();
}

function renderHybridPreviews() {
  const child = hybridizeGenomes(state.hybridA, state.hybridB, state.hybridT);
  $('hybrid-pct-val').textContent = `${Math.round(state.hybridT * 100)}%`;
  mountCover($('preview-hybrid-a'), state.hybridA, state.aspect, 240, 320, { highDetail: false });
  mountCover($('preview-hybrid-b'), state.hybridB, state.aspect, 240, 320, { highDetail: false });
  mountCover($('preview-hybrid-child'), child, state.aspect, 330, 440, { highDetail: true });
  $('caption-hybrid').textContent = genomeCaption(child);
  return child;
}

/* =========================================================================
 * View 4: Channel A Local Inspiration Folder Blind-Pick & 12D Mood Extractor
 * ========================================================================= */
async function analyzeImageElementMood(imgUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = Math.min(144, img.naturalWidth || 144);
        const h = Math.max(1, Math.round((w / Math.max(1, img.naturalWidth)) * (img.naturalHeight || 192)));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        resolve(analyzePixelBuffer(data, w, h));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imgUrl;
  });
}

async function loadInspirationItems(files) {
  if (!files || files.length < 2) {
    showToast('请至少加载 2 张本地图片开启盲选');
    return;
  }
  $('insp-status').textContent = `正在本地 OKLab+Sobel 分析 ${files.length} 张参考图 (12 维自标定)...`;
  const enriched = [];
  for (const f of files.slice(0, 40)) {
    const mood = await analyzeImageElementMood(f.url);
    enriched.push({ ...f, mood });
  }
  state.inspRanker = createInspirationRanker(enriched);
  state.inspDuel = pickInspirationDuel(state.inspRanker);
  $('insp-status').textContent = `已本地解析 ${enriched.length} 张参考图（0 上传，12 维全量特征），点击图片盲选`;
  $('btn-insp-inject').disabled = false;
  renderInspirationView();
}

function renderInspirationView() {
  $('insp-server-row').style.display = state.serverMode ? 'flex' : 'none';
  const duelArea = $('insp-duel-area');
  if (state.inspRanker.items.length < 2) {
    duelArea.style.display = 'none';
    $('insp-leaderboard').innerHTML = '';
    return;
  }
  if (!state.inspDuel) state.inspDuel = pickInspirationDuel(state.inspRanker);
  duelArea.style.display = 'flex';
  $('insp-img-left').src = state.inspDuel.left.url;
  $('insp-cap-left').textContent = `${state.inspDuel.left.name} · TrueSkill ${state.inspDuel.left.mu.toFixed(1)}`;
  $('insp-img-right').src = state.inspDuel.right.url;
  $('insp-cap-right').textContent = `${state.inspDuel.right.name} · TrueSkill ${state.inspDuel.right.mu.toFixed(1)}`;

  const top = getInspirationLeaderboard(state.inspRanker).slice(0, 8);
  $('insp-leaderboard').innerHTML = top
    .map((item, idx) => {
      const slots = item.mood?.slots ? Object.entries(item.mood.slots) : [];
      const swatches = slots
        .map(([k, hex]) => `<span class="cl-swatch" style="background:${hex}" title="${k}: ${hex}"></span>`)
        .join('');
      const m = item.mood?.metrics;
      const summary = m ? `留白 ${Math.round(m.whitespaceScore * 100)}% · 对称 ${m.symmetry.toFixed(2)} · 东方 ${m.eastern.toFixed(2)}` : '';
      return `<div class="cl-mood-tile">
        <img src="${item.url}" alt="${escapeHtml(item.name)}"/>
        <div style="font-size:12px; font-weight:800;">#${idx + 1} ${escapeHtml(item.name)}</div>
        <div class="cl-muted-mono">μ=${item.mu.toFixed(1)} · ${summary}</div>
        <div class="cl-swatch-row">${swatches}</div>
      </div>`;
    })
    .join('');
}

/* =========================================================================
 * View 5: Profiles, Shortcodes, DESIGN.md & 4-Size @2x PNG Export
 * ========================================================================= */
function renderExportView() {
  const prof = activeProfile();
  const topRecs = getTopRecommendations(prof, allPalettes(), 6);
  const hero = prof.favorites[0] || topRecs[0] || state.duel?.left || createGenome();

  $('textarea-code').value = `${encodeProfileCode(prof)}\n${encodeSrefCode(hero)}`;
  $('pre-design-md').textContent = exportDesignMarkdown(prof, prof.favorites.length ? prof.favorites : topRecs);

  const vaultItems = prof.favorites.length ? prof.favorites : topRecs;
  const vaultEl = $('favorites-vault');
  vaultEl.innerHTML = '';

  vaultItems.slice(0, 8).forEach((g, idx) => {
    const card = document.createElement('div');
    card.className = 'cl-vault-card';
    const previewId = `vault-prev-${idx}`;
    card.innerHTML = `
      <div class="cl-preview-frame" id="${previewId}"></div>
      <div class="cl-card-caption">${escapeHtml(getArchetype(g.archetypeId).name)}</div>
      <div class="cl-btn-row" style="justify-content:center;">
        <button class="cl-mini-btn" data-v-sref="${idx}">复制码</button>
        <button class="cl-mini-btn" data-v-export="${idx}">导出4尺寸</button>
      </div>
    `;
    vaultEl.appendChild(card);
    mountCover(document.getElementById(previewId), g, '3:4', 156, 208, { highDetail: false });

    card.querySelector(`[data-v-sref="${idx}"]`).onclick = () => copyText(encodeSrefCode(g), '已复制 --sref 短码');
    card.querySelector(`[data-v-export="${idx}"]`).onclick = () => triggerFourSizeExport(g);
  });
}

async function triggerFourSizeExport(genome) {
  if (!state.serverMode) {
    const html = renderCoverDocument(genome, state.copy, { aspect: state.aspect });
    downloadFile(`ChooseLove_${genome.archetypeId}_${state.aspect.replace(':', 'x')}.html`, html, 'text/html');
    showToast('离线模式已导出高清 HTML 封面（启动 server.mjs 可一键导出 4 尺寸 @2x PNG）');
    return;
  }
  $('export-status').textContent = '正在调用无头 Chrome 渲染 4 尺寸 @2x PNG...';
  showToast('正在渲染四尺寸 @2x PNG + 180px 缩略图检验表...');
  try {
    const res = await fetch('/api/export-4sizes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genome, copy: state.copy, label: activeProfile().name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '导出失败');
    $('export-status').textContent = `已输出 5 张图 -> ${data.folderName}`;
    $('export-result-links').innerHTML = data.files
      .map((f) => `<a href="${f.url}" target="_blank" rel="noopener">${escapeHtml(f.aspect)} (${f.pixelWidth}x${f.pixelHeight})</a>`)
      .join('');
    showToast('四尺寸 @2x PNG + 180px 检验表导出完成！');
  } catch (err) {
    $('export-status').textContent = `导出异常: ${err.message}`;
    showToast(`导出失败: ${err.message}`);
  }
}

/* =========================================================================
 * Collapsible Geek X-Ray Drawer (12D Radar + v2.0 Bayesian Diagnostics)
 * ========================================================================= */
function renderXray() {
  const prof = activeProfile();
  const w = prof.weights;

  const cx = 120, cy = 110, R = 76;
  const maxAbs = Math.max(1.2, ...w.map((v) => Math.abs(v)));
  const polyPts = [];
  const spokes = [];
  const labels = [];

  LATENT_DIMS.forEach((d, i) => {
    const ang = -Math.PI / 2 + (i / LATENT_DIMS.length) * Math.PI * 2;
    const norm = 0.5 + w[i] / (maxAbs * 2);
    const r = Math.max(10, Math.min(R, norm * R));
    polyPts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
    spokes.push(`<line x1="${cx}" y1="${cy}" x2="${(cx + R * Math.cos(ang)).toFixed(1)}" y2="${(cy + R * Math.sin(ang)).toFixed(1)}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>`);
    const lx = cx + (R + 20) * Math.cos(ang);
    const ly = cy + (R + 16) * Math.sin(ang);
    labels.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="9.5" opacity="0.82">${d.label.slice(0, 2)}</text>`);
  });

  $('xray-radar').innerHTML = `<svg width="240" height="220" viewBox="0 0 240 220" style="overflow:visible;">
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(255,255,255,0.14)"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.5}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-dasharray="3 3"/>
    ${spokes.join('')}
    <polygon points="${polyPts.join(' ')}" fill="rgba(255,201,0,0.28)" stroke="#FFC900" stroke-width="2.2"/>
    ${labels.join('')}
  </svg>`;

  $('xray-bars').innerHTML = LATENT_DIMS.map((d, i) => {
    const val = w[i] || 0;
    const pct = Math.min(50, (Math.abs(val) / maxAbs) * 50);
    const left = val >= 0 ? 50 : 50 - pct;
    const color = val >= 0 ? '#B1FF6B' : '#FF90E8';
    return `<div class="cl-bar-row">
      <span>${d.label}</span>
      <div class="cl-bar-track"><div class="cl-bar-fill" style="left:${left}%; width:${pct}%; background:${color};"></div></div>
      <span class="mono" style="text-align:right;">${val >= 0 ? '+' : ''}${val.toFixed(2)}</span>
    </div>`;
  }).join('');

  // v2.2 Bayesian Diagnostics (numeric cards only, zero progress bars!)
  const gs = getGuessAccuracy(prof, 10);
  const topRes = Object.entries(prof.residuals || {})
    .filter(([k]) => k.startsWith('arch:'))
    .sort((a, b) => b[1] - a[1])[0];
  const topTopo = Object.entries(prof.residuals || {})
    .filter(([k]) => k.startsWith('topo:'))
    .sort((a, b) => b[1] - a[1])[0];
  const topZone = Object.entries(prof.residuals || {})
    .filter(([k]) => k.startsWith('lzone:'))
    .sort((a, b) => b[1] - a[1])[0];
  const topHead = Object.entries(prof.residuals || {})
    .filter(([k]) => k.startsWith('lhead:'))
    .sort((a, b) => b[1] - a[1])[0];
  const topZoneName = topZone ? (LAYOUT_ZONES.find((z) => z.id === topZone[0].slice(6))?.name || topZone[0].slice(6)) : '';
  const topHeadName = topHead ? (LAYOUT_HEADLINES.find((h) => h.id === topHead[0].slice(6))?.name || topHead[0].slice(6)) : '';
  $('xray-diag').innerHTML = `
    <div class="cl-diag-cell"><span>滚动猜中率</span><strong>${gs.total ? `${gs.hits}/${gs.total} (${Math.round(gs.ratio * 100)}%)` : '--'}</strong></div>
    <div class="cl-diag-cell"><span>多峰 RBF 原型</span><strong>${(prof.rbfCenters || []).length} / 6</strong></div>
    <div class="cl-diag-cell"><span>左右位偏置 b_pos</span><strong>${(prof.posBias || 0) >= 0 ? '+' : ''}${(prof.posBias || 0).toFixed(2)}</strong></div>
    <div class="cl-diag-cell"><span>漂移 CUSUM / 次数</span><strong>${(prof.cusumS || 0).toFixed(2)} / ${prof.driftEvents || 0}</strong></div>
    <div class="cl-diag-cell" style="grid-column:1 / 3;"><span>最偏爱封面主构图 (lzone:)</span><strong>${topZone ? `${topZoneName} (${topZone[1] >= 0 ? '+' : ''}${topZone[1].toFixed(2)})` : '盲选几轮后自动显现'}</strong></div>
    <div class="cl-diag-cell" style="grid-column:1 / 3;"><span>最偏爱标题排法 (lhead:)</span><strong>${topHead ? `${topHeadName} (${topHead[1] >= 0 ? '+' : ''}${topHead[1].toFixed(2)})` : '盲选几轮后自动显现'}</strong></div>
    <div class="cl-diag-cell" style="grid-column:1 / 3;"><span>最偏爱空间拓扑 (topo:)</span><strong>${topTopo ? `${getTopologyMeta(topTopo[0].slice(5)).name} (${topTopo[1] >= 0 ? '+' : ''}${topTopo[1].toFixed(2)})` : '尚未显著分化'}</strong></div>
    <div class="cl-diag-cell" style="grid-column:1 / 3;"><span>最偏爱经典骨架 (arch:)</span><strong>${topRes ? `${getArchetype(topRes[0].slice(5)).name} (${topRes[1] >= 0 ? '+' : ''}${topRes[1].toFixed(2)})` : '尚未显著分化'}</strong></div>
  `;

  $('input-explore').value = String(Math.round(prof.exploration * 100));
  $('xray-explore-val').textContent = prof.exploration.toFixed(2);
  $('lock-archetype').value = prof.constraints.lockedArchetype || '';
  if ($('lock-topology')) $('lock-topology').value = prof.constraints.lockedTopology || '';
  $('lock-family').value = prof.constraints.lockedFamily || '';
  $('lock-skin').value = prof.constraints.lockedSkin || '';
  $('lock-collection').value = prof.constraints.lockedCollection || '';
}

function populateStaticControls() {
  refreshProfileDropdown();
  $('lock-archetype').innerHTML = `<option value="">不限 (${ALL_ARCHETYPES.length}套全开)</option>` + ALL_ARCHETYPES.map((a) => `<option value="${a.id}">${a.name} [${getTopologyMeta(a.topology || 'top-title').short}]</option>`).join('');
  if ($('lock-topology')) {
    $('lock-topology').innerHTML = `<option value="">不限空间拓扑 (7大类)</option>` + TOPOLOGY_CATEGORIES.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');
  }
  $('lock-family').innerHTML = `<option value="">不限家族</option>` + ARCHETYPE_FAMILIES.map((f) => `<option value="${f.id}">${f.name}</option>`).join('');
  $('lock-skin').innerHTML = `<option value="">不限材质 (9大皮肤)</option>` + MATERIAL_SKINS.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');

  const cols = [
    ['', '不限色库 (1,633+组)'],
    ['candy', '新粗野糖果马卡龙'],
    ['ghibli', '吉卜力治愈电影'],
    ['wes', '韦斯·安德森电影'],
    ['chinese', '中国传统色 526'],
    ['wada', '日本和田三造 348'],
    ['geek', '极客殿堂 (Dracula/Catppuccin)'],
    ['poetic', '诗意色系 (Flexoki/Kanagawa)'],
    ['daisy', 'DaisyUI 情绪主题'],
    ['nice', 'Nice Palettes 1000'],
  ];
  $('lock-collection').innerHTML = cols.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  $('copy-preset-select').innerHTML = COVER_COPY_PRESETS.map((p) => `<option value="${p.id}">${p.label}</option>`).join('');
  if ($('expr-totem-select')) {
    $('expr-totem-select').innerHTML =
      '<option value="">自动匹配 (12 套)</option>' +
      FOCAL_ART_TOTEMS.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');
  }
  const fillSynthSelect = (elId, items) => {
    const el = $(elId);
    if (!el) return;
    el.innerHTML = '<option value="">🎲 随机探索</option>' + items.map((x) => `<option value="${x.id}">${x.name}</option>`).join('');
  };
  fillSynthSelect('synth-partition', SYNTH_PARTITIONS);
  fillSynthSelect('synth-placement', SYNTH_PLACEMENTS);
  fillSynthSelect('synth-surface', SYNTH_SURFACES);
  fillSynthSelect('synth-lighting', SYNTH_LIGHTINGS);
  fillSynthSelect('synth-frame', SYNTH_FRAMES);
  fillSynthSelect('synth-rhythm', SYNTH_RHYTHMS);
  fillSynthSelect('synth-scale', SYNTH_SCALES);
  fillSynthSelect('synth-ornament', SYNTH_ORNAMENTS);

  // v2.0 Populate 5-axis 311,040 Pure-Structural Cover Layout Catalog filters
  const fillCatalogSelect = (elId, items, allLabel) => {
    const el = $(elId);
    if (!el) return;
    el.innerHTML = `<option value="">${allLabel}</option>` + items.map((x) => `<option value="${x.id}">${x.name}</option>`).join('');
  };
  fillCatalogSelect('cat-zone', LAYOUT_ZONES, '全部主构图 (36)');
  fillCatalogSelect('cat-headline', LAYOUT_HEADLINES, '全部标题排法 (18)');
  fillCatalogSelect('cat-frame', LAYOUT_FRAMES, '全部画框形态 (10)');
  fillCatalogSelect('cat-chrome', LAYOUT_CHROMES, '全部杂志边栏 (8)');
  fillCatalogSelect('cat-space', LAYOUT_SPACES, '全部留白比例 (6)');

  // v2.0 Default UI blind-pick blends 72% 311,040 Pure-Structural Cover Catalog + 28% 105 Handcrafted Classics
  const prof = activeProfile();
  if (prof.constraints.catalogRate === undefined) {
    prof.constraints.catalogRate = 0.72;
    prof.constraints.synthRate = 0;
    prof.constraints.directorCut = false;
  }
  syncDuelSynthPills();
  syncSynthBenchControls();
  syncCopyInputs();
  syncExpressionBar();
}

function syncDuelSynthPills() {
  const c = activeProfile().constraints;
  const cRate = c.catalogRate ?? 0;
  const sRate = c.synthRate ?? 0;
  const dir = Boolean(c.directorCut);
  document.querySelectorAll('#duel-synth-pills .cl-pill-btn').forEach((b) => {
    const bc = Number(b.dataset.catalogRate || 0);
    const bs = Number(b.dataset.synthRate || 0);
    const bDir = b.dataset.director === '1';
    let match = false;
    if (bc >= 0.99) match = cRate >= 0.99;
    else if (bc > 0) match = cRate > 0 && cRate < 0.99;
    else if (bs >= 0.99) match = cRate === 0 && sRate >= 0.99 && bDir === dir;
    else match = cRate === 0 && sRate === 0;
    b.classList.toggle('active', match);
  });
}

function syncSynthBenchControls() {
  const axes = ['partition', 'placement', 'surface', 'lighting', 'frame', 'rhythm', 'scale', 'ornament'];
  for (const ax of axes) {
    const val = state.synthLocked[ax] || '';
    const sel = $(`synth-${ax}`);
    if (sel) sel.value = val;
    const slot = document.querySelector(`.cl-synth-slot[data-axis="${ax}"]`);
    const pill = document.querySelector(`[data-synth-lock="${ax}"]`);
    const isLocked = Boolean(val);
    if (slot) slot.classList.toggle('locked', isLocked);
    if (pill) {
      pill.classList.toggle('locked', isLocked);
      pill.textContent = isLocked ? '已锁' : '随机';
    }
  }
  if ($('btn-synth-pal-mode')) $('btn-synth-pal-mode').classList.toggle('active', state.synthUseCurrentPal);
}

function rollSynthBatch(useDirector = state.synthDirectorMode) {
  state.synthDirectorMode = Boolean(useDirector);
  const locked = {};
  for (const [k, v] of Object.entries(state.synthLocked)) {
    if (v) locked[k] = v;
  }
  const rng = () => Math.random();
  const seen = new Set();
  const batch = [];
  let guard = 0;
  while (batch.length < 12 && guard < 120) {
    guard++;
    const archId = state.synthDirectorMode
      ? sampleDirectorCutSynthId(rng, { locked })
      : randomSynthArchetypeId(rng, { locked });
    if (seen.has(archId) && guard < 80) continue;
    seen.add(archId);
    const pal = state.synthUseCurrentPal
      ? (activeProfile().constraints.lockedPalette || state.duel?.left?.palette || allPalettes()[0])
      : getAtlasSamplePalette(batch.length + state.synthRollNonce * 5);
    batch.push(
      createGenome({
        seed: Math.floor(Math.random() * 0xffffffff),
        archetypeId: archId,
        skinId: 'matte-clean',
        artLayerId: 'clean-none',
        palette: pal,
        fontId: activeProfile().constraints.lockedFont || 'source-sans',
      })
    );
  }
  state.synthRollNonce++;
  state.synthBatch = batch;
}

function renderSynthView(reroll = false, useDirector = state.synthDirectorMode) {
  const gridEl = $('synth-grid');
  if (!gridEl) return;
  syncSynthBenchControls();
  if (reroll || !state.synthBatch.length) rollSynthBatch(useDirector);

  if (state.synthUseCurrentPal) {
    const pinned = activeProfile().constraints.lockedPalette || state.duel?.left?.palette || allPalettes()[0];
    state.synthBatch = state.synthBatch.map((g) => createGenome({ ...g, palette: pinned }));
  }

  const isWide = state.aspect === '16:9' || state.aspect === '4:3';
  const maxW = isWide ? 240 : 192;
  const maxH = isWide ? 168 : 256;
  const cssChunks = [];

  const lockedFont = activeProfile().constraints.lockedFont;
  const cardsHtml = state.synthBatch
    .map((g, idx) => {
      const cardGenome = lockedFont && g.fontId !== lockedFont ? { ...g, fontId: lockedFont } : g;
      const arch = getArchetype(cardGenome.archetypeId);
      const sp = decodeSynthSpec(cardGenome.archetypeId);
      const pName = SYNTH_PARTITIONS[sp.indices[0]].name;
      const suName = SYNTH_SURFACES[sp.indices[7]].name;
      const liName = SYNTH_LIGHTINGS[sp.indices[8]].name;
      const note = arch.directorNote || generateDirectorNote(sp);
      const frag = renderCoverFragment(cardGenome, state.copy, {
        aspect: state.aspect,
        highDetail: false,
        uid: `sy${idx}_${cardGenome.archetypeId.slice(6)}`,
      });
      cssChunks.push(frag.css);
      const scale = Math.min(maxW / frag.w, maxH / frag.h);
      const boxW = Math.round(frag.w * scale);
      const boxH = Math.round(frag.h * scale);

      return `<article class="cl-atlas-card" data-synth-idx="${idx}">
        <div class="cl-preview-frame" style="width:${boxW}px; height:${boxH}px;">
          <div class="cl-preview-scaler" style="width:${frag.w}px; height:${frag.h}px; transform:scale(${scale.toFixed(4)});">${frag.html}</div>
        </div>
        <div class="cl-atlas-meta">
          <span class="cl-atlas-title" title="${escapeHtml(arch.name)}">${escapeHtml(pName)} · ${escapeHtml(suName)}</span>
          <span class="cl-atlas-tag sig">${escapeHtml(liName)}</span>
        </div>
        <div class="cl-director-note" title="${escapeHtml(note)}">${escapeHtml(note)}</div>
        <div class="cl-atlas-actions">
          <button class="cl-mini-btn cl-mini-sky" data-sy-branch="${idx}" title="锁定此图的切分与去框形态，再衍生 12 个变体">衍生12变体</button>
          <button class="cl-mini-btn" data-sy-duel="${idx}" title="送入盲选进化页设为左图继续刷">设为左图</button>
          <button class="cl-mini-btn" data-sy-hybrid="${idx}" title="送入杂交台进行 8 维乐高基因杂交">→ 杂交A</button>
          <button class="cl-mini-btn" data-sy-fav="${idx}" title="收藏此导演合成版式">★ 收藏</button>
        </div>
      </article>`;
    })
    .join('');

  let syStyle = document.getElementById('cl-synth-styles');
  if (!syStyle) {
    syStyle = document.createElement('style');
    syStyle.id = 'cl-synth-styles';
    document.head.appendChild(syStyle);
  }
  syStyle.textContent = cssChunks.join('\n');
  gridEl.innerHTML = cardsHtml;

  gridEl.querySelectorAll('[data-sy-branch]').forEach((btn) => {
    btn.onclick = () => {
      const g = state.synthBatch[Number(btn.dataset.syBranch)];
      if (!g) return;
      const sp = decodeSynthSpec(g.archetypeId);
      state.synthLocked = {
        partition: sp.partition,
        placement: '',
        surface: sp.surface,
        lighting: '',
        frame: '',
        rhythm: '',
        scale: '',
        ornament: '',
      };
      renderSynthView(true, state.synthDirectorMode);
      showToast(`已锁「${SYNTH_PARTITIONS[sp.indices[0]].name} + ${SYNTH_SURFACES[sp.indices[7]].name}」衍生 12 个新变体！`);
    };
  });
  gridEl.querySelectorAll('[data-sy-duel]').forEach((btn) => {
    btn.onclick = () => {
      const g = state.synthBatch[Number(btn.dataset.syDuel)];
      if (!g) return;
      const prof = activeProfile();
      if ((prof.constraints.synthRate ?? 0) === 0) prof.constraints.synthRate = 0.55;
      syncDuelSynthPills();
      const rightG = createGenome({
        ...g,
        seed: Math.floor(Math.random() * 0xffffffff),
        archetypeId: sampleDirectorCutSynthId(Math.random),
      });
      state.duel = {
        left: g,
        right: rightG,
        exploitSide: 'left',
        stage: getFunnelStage(prof.rounds),
        predictedLeftWinProb: 0.5,
      };
      state.duelShownAt = performance.now();
      switchView('duel');
      showToast('已将该导演合成版式送入盲选进化左图！');
    };
  });
  gridEl.querySelectorAll('[data-sy-hybrid]').forEach((btn) => {
    btn.onclick = () => {
      const g = state.synthBatch[Number(btn.dataset.syHybrid)];
      if (!g) return;
      state.hybridA = g;
      switchView('hybrid');
      showToast('已设为杂交台母本 A（支持 8 维导演基因杂交！）');
    };
  });
  gridEl.querySelectorAll('[data-sy-fav]').forEach((btn) => {
    btn.onclick = () => {
      const g = state.synthBatch[Number(btn.dataset.syFav)];
      if (g) addFavorite(g, '已收藏此导演合成排版并登记多峰原型');
    };
  });
}

function refreshActiveView() {
  if (state.activeView === 'duel') renderDuel();
  else if (state.activeView === 'synth') renderSynthView(false);
  else if (state.activeView === 'atlas') renderAtlasView();
  else if (state.activeView === 'slider') renderSliderView();
  else if (state.activeView === 'hybrid') renderHybridPreviews();
  else if (state.activeView === 'export') renderExportView();
}

function syncDynamicFontStyle() {
  let st = document.getElementById('cl-dynamic-fonts');
  if (!st) {
    st = document.createElement('style');
    st.id = 'cl-dynamic-fonts';
    document.head.appendChild(st);
  }
  st.textContent = buildFontFaceCss(state.fontSources);
}

function setLockedFont(fontId, toastMsg = '') {
  const prof = activeProfile();
  prof.constraints.lockedFont = fontId || null;
  persistActiveProfile();
  syncFontControls();
  refreshActiveView();
  if (toastMsg) showToast(toastMsg);
}

function syncFontControls() {
  const locked = activeProfile()?.constraints?.lockedFont || '';
  const allFonts = getAllFontPersonalities();
  const customFonts = listCustomFontPersonalities();

  const sel = $('expr-font-select');
  if (sel) {
    sel.innerHTML =
      `<option value="">自动分配开源字体</option>` +
      allFonts
        .map(
          (f) =>
            `<option value="${escapeHtml(f.id)}" ${locked === f.id ? 'selected' : ''}>${escapeHtml(
              f.isCustom ? `★ ${f.name}${f.persistent ? '' : ' (内存)'}` : f.name
            )}</option>`
        )
        .join('');
    sel.value = locked;
  }

  const fontBtn = $('btn-expr-font');
  if (fontBtn) {
    const activeCustom = customFonts.find((f) => f.id === locked);
    fontBtn.classList.toggle('active', Boolean(activeCustom));
    fontBtn.textContent = activeCustom ? `★ ${activeCustom.shortName}` : '＋ 品牌字体';
  }

  const chipsWrap = $('expr-font-chips');
  if (chipsWrap) {
    if (!customFonts.length) {
      chipsWrap.style.display = 'none';
      chipsWrap.innerHTML = '';
    } else {
      chipsWrap.style.display = 'flex';
      chipsWrap.innerHTML =
        `<span class="cl-expr-label">品牌字体 (${customFonts.length})</span>` +
        customFonts
          .map(
            (f) => `<span class="cl-font-chip ${locked === f.id ? 'active' : ''}" data-font-chip="${escapeHtml(f.id)}" title="${escapeHtml(f.name)}（点击锁定/取消锁定）">
              <span>${escapeHtml(f.shortName)}${f.persistent ? '' : ' · 临时'}</span>
              <button class="cl-font-chip-del" data-font-del="${escapeHtml(f.id)}" title="移除品牌字体">×</button>
            </span>`
          )
          .join('');

      chipsWrap.querySelectorAll('[data-font-chip]').forEach((chip) => {
        chip.onclick = (e) => {
          if (e.target.closest('[data-font-del]')) return;
          const id = chip.dataset.fontChip;
          if (activeProfile().constraints.lockedFont === id) {
            setLockedFont(null, '已恢复自动分配开源字体');
          } else {
            const target = customFonts.find((f) => f.id === id);
            setLockedFont(id, `已锁定品牌字体「${target?.shortName || id}」覆盖全库！`);
          }
        };
      });

      chipsWrap.querySelectorAll('[data-font-del]').forEach((btn) => {
        btn.onclick = async (e) => {
          e.stopPropagation();
          const id = btn.dataset.fontDel;
          const target = customFonts.find((f) => f.id === id);
          if (state.serverMode && target?.persistent && target?.fileName) {
            try {
              const res = await fetch(`/api/fonts/custom/${encodeURIComponent(target.fileName)}`, { method: 'DELETE' });
              if (res.ok) {
                const payload = await res.json();
                state.fontSources = payload.fonts || state.fontSources.filter((s) => s.id !== id);
                syncDynamicFontStyle();
              }
            } catch {
              // fallback local unregister
            }
          } else {
            state.fontSources = state.fontSources.filter((s) => s.id !== id);
            syncDynamicFontStyle();
          }
          unregisterCustomFontPersonality(id);
          if (activeProfile().constraints.lockedFont === id) {
            activeProfile().constraints.lockedFont = null;
            persistActiveProfile();
          }
          syncFontControls();
          refreshActiveView();
          showToast(`已移除品牌字体「${target?.shortName || id}」`);
        };
      });
    }
  }
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function handleUserFontFiles(fileList) {
  const fontFiles = [...(fileList || [])].filter((f) => f && /\.(woff2|ttf|otf)$/i.test(f.name || ''));
  if (!fontFiles.length) return;

  let lastEntry = null;
  for (const file of fontFiles.slice(0, 4)) {
    try {
      const buf = await file.arrayBuffer();
      const meta = sanitizeCustomFontMeta(file.name);

      if (state.serverMode) {
        const res = await fetch('/api/fonts/custom', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            label: meta.label,
            dataBase64: arrayBufferToBase64(buf),
          }),
        });
        const payload = await res.json();
        if (!res.ok) {
          showToast(payload.error || `导入字体失败：${file.name}`, 3200);
          continue;
        }
        state.fontSources = payload.fonts || state.fontSources;
        syncDynamicFontStyle();
        const f = payload.font;
        const entry = registerCustomFontPersonality({
          id: f.id,
          label: f.label,
          familyName: f.family,
          fileName: f.fileName,
          url: f.url,
          format: f.format,
          persistent: true,
        });
        if (document.fonts && typeof document.fonts.load === 'function') {
          await document.fonts.load(`700 24px "${entry.familyName}"`).catch(() => {});
        }
        lastEntry = entry;
      } else {
        if (typeof FontFace === 'function') {
          const face = new FontFace(meta.familyName, buf, { weight: '100 900', style: 'normal' });
          const loaded = await face.load();
          document.fonts.add(loaded);
        }
        const entry = registerCustomFontPersonality({
          id: meta.id,
          label: meta.label,
          familyName: meta.familyName,
          fileName: file.name,
          format: meta.format,
          persistent: false,
        });
        lastEntry = entry;
      }
    } catch (err) {
      showToast(`字体「${file.name}」加载失败：${err?.message || '格式不受支持'}`, 3200);
    }
  }

  if (!lastEntry) return;
  state.exprDrawerOpen = true;
  setLockedFont(
    lastEntry.id,
    lastEntry.persistent
      ? `已持久保存品牌字体「${lastEntry.shortName}」至 fonts/custom/，87 骨架与合成器实时生效！`
      : `已热加载品牌字体「${lastEntry.shortName}」（离线内存生效，87 骨架与合成器已实时切换）`
  );
  syncExpressionBar();
}

function getActiveCollageMedia() {
  const urls = Array.isArray(state.copy.userImages) ? state.copy.userImages : [];
  return urls
    .map((u) => state.uploadedMedia.find((m) => m.dataUrl === u))
    .filter(Boolean)
    .slice(0, 4);
}

function recomputeJointCollagePalette() {
  const items = getActiveCollageMedia();
  if (items.length < 2) {
    state.collagePalette = null;
    return null;
  }
  const samples = items
    .filter((m) => m.rgba48)
    .map((m) => ({ rgba: m.rgba48, width: 48, height: 48 }));
  if (samples.length < 2) {
    state.collagePalette = null;
    return null;
  }
  const pal = extractPaletteFromMultipleRgba(samples, `拼贴${samples.length}图联合色板`);
  state.collagePalette = pal;
  if (pal) {
    state.extraPalettes = [pal, ...state.extraPalettes.filter((p) => p.id !== pal.id && !String(p.id).startsWith('user-collage-'))].slice(0, 8);
  }
  return pal;
}

function syncExpressionBar() {
  const mode = state.copy.contentMode || 'pure-abstract';
  document.querySelectorAll('#expr-mode-pills .cl-pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cmode === mode);
  });
  if ($('btn-duel-text-preview')) {
    const isTextMode = mode !== 'pure-abstract';
    $('btn-duel-text-preview').classList.toggle('active', isTextMode);
    $('btn-duel-text-preview').textContent = isTextMode ? '文字实感 ✓' : '文字实感';
  }
  if ($('btn-expr-notext')) $('btn-expr-notext').classList.toggle('active', Boolean(state.copy.hideTitle));
  if ($('btn-expr-fullbleed')) $('btn-expr-fullbleed').classList.toggle('active', Boolean(state.copy.fullBleedMedia));
  if ($('btn-expr-drawer')) $('btn-expr-drawer').classList.toggle('active', Boolean(state.exprDrawerOpen));
  if ($('expr-custom-drawer')) $('expr-custom-drawer').style.display = state.exprDrawerOpen ? 'flex' : 'none';
  if ($('btn-expr-extract-pal')) {
    const collageCount = state.copy.collageEnabled && Array.isArray(state.copy.userImages) ? state.copy.userImages.length : 0;
    const hasAny = Boolean(state.copy.userImage || collageCount > 0);
    $('btn-expr-extract-pal').style.display = hasAny ? 'inline-flex' : 'none';
    $('btn-expr-extract-pal').textContent = collageCount >= 2 ? `吸组图配色 (${collageCount}张)` : '吸图配色';
  }
  if ($('btn-expr-cycle')) {
    $('btn-expr-cycle').textContent = mode === 'pure-abstract' ? '↻ 换意象' : '↻ 换预设';
  }
  if ($('expr-focal-mode')) $('expr-focal-mode').value = state.copy.focalMode || 'auto-art';
  if ($('expr-totem-select')) $('expr-totem-select').value = state.copy.totemId || '';
  if ($('expr-media-style')) $('expr-media-style').value = state.copy.mediaStyle || 'original';
  if ($('expr-title')) $('expr-title').value = mode === 'pure-abstract' ? '' : (state.copy.title || '');
  if ($('expr-quick-title') && document.activeElement !== $('expr-quick-title')) {
    $('expr-quick-title').value = mode === 'pure-abstract' ? '' : (state.copy.title || '');
  }
  if ($('expr-focal-text')) {
    $('expr-focal-text').value = state.copy.focalMode === 'metric' ? (state.copy.bigNum || '') : (state.copy.glyph || '');
  }
  if ($('expr-hide-chrome')) $('expr-hide-chrome').checked = Boolean(state.copy.hideChrome);
  syncFontControls();
  renderUploadedMediaThumbs();
}

function renderUploadedMediaThumbs() {
  const wrap = $('expr-media-thumbs');
  if (!wrap) return;
  if (!state.uploadedMedia.length) {
    wrap.style.display = 'none';
    wrap.innerHTML = '';
    return;
  }
  const collageUrls = Array.isArray(state.copy.userImages) ? state.copy.userImages : [];
  const canCollage = state.uploadedMedia.length >= 2;
  const collageOn = canCollage && state.copy.collageEnabled !== false && collageUrls.length >= 2;

  wrap.style.display = 'flex';
  const collageToggleHtml = canCollage
    ? `<button class="cl-mini-btn ${collageOn ? 'active' : ''}" id="btn-toggle-collage" title="开启后将已选 2–4 张图自动切入 8 维合成器的 Voronoi / 四象限 / 竖栏 / 拱门画格">${collageOn ? `拼贴已开 (${collageUrls.length}/4)` : '开启合成器拼贴'}</button>`
    : '';
  wrap.innerHTML =
    `<span class="cl-expr-label">我的图片 (${state.uploadedMedia.length})</span>` +
    collageToggleHtml +
    state.uploadedMedia
      .map((m, idx) => {
        const slotIdx = collageUrls.indexOf(m.dataUrl);
        const inCollage = collageOn && slotIdx >= 0;
        const isActive = state.copy.userImage === m.dataUrl;
        return `<div class="cl-expr-thumb ${isActive ? 'active' : ''} ${inCollage ? 'in-collage' : ''}" data-media-idx="${idx}" title="${escapeHtml(m.name)}${canCollage ? '（点击切换拼贴槽位 1-4 / 设为主图）' : ''}">
          <img src="${m.dataUrl}" alt="${escapeHtml(m.name)}"/>
          ${inCollage ? `<span class="cl-expr-thumb-badge">${slotIdx + 1}</span>` : ''}
          <button class="cl-expr-thumb-del" data-del-media="${idx}" title="移除">×</button>
        </div>`;
      })
      .join('');

  const toggleBtn = $('btn-toggle-collage');
  if (toggleBtn) {
    toggleBtn.onclick = () => {
      if (collageOn) {
        state.copy.collageEnabled = false;
      } else {
        state.copy.collageEnabled = true;
        if (collageUrls.length < 2) {
          state.copy.userImages = state.uploadedMedia.slice(0, 4).map((m) => m.dataUrl);
        }
        state.copy.userImage = state.copy.userImages[0] || state.copy.userImage;
        recomputeJointCollagePalette();
      }
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
      showToast(state.copy.collageEnabled ? `已开启 8 维合成器多图拼贴（${state.copy.userImages.length} 张）` : '已切回单图模式');
    };
  }

  wrap.querySelectorAll('.cl-expr-thumb').forEach((el) => {
    el.onclick = (e) => {
      if (e.target.closest('[data-del-media]')) return;
      const item = state.uploadedMedia[Number(el.dataset.mediaIdx)];
      if (!item) return;
      if (canCollage && state.copy.collageEnabled !== false) {
        const cur = Array.isArray(state.copy.userImages) ? [...state.copy.userImages] : [];
        const existAt = cur.indexOf(item.dataUrl);
        if (existAt >= 0 && cur.length > 1) {
          cur.splice(existAt, 1);
        } else if (existAt < 0) {
          if (cur.length >= 4) cur.shift();
          cur.push(item.dataUrl);
        }
        state.copy.userImages = cur;
        state.copy.userImage = cur[0] || item.dataUrl;
        recomputeJointCollagePalette();
      } else {
        state.copy.userImage = item.dataUrl;
      }
      state.copy.focalMode = 'user-image';
      if (state.copy.contentMode === 'pure-abstract' || state.copy.contentMode === 'data-promo') {
        state.copy.contentMode = 'media-showcase';
      }
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
    };
  });
  wrap.querySelectorAll('[data-del-media]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.delMedia);
      const removed = state.uploadedMedia.splice(idx, 1)[0];
      if (removed) {
        if (Array.isArray(state.copy.userImages)) {
          state.copy.userImages = state.copy.userImages.filter((u) => u !== removed.dataUrl);
        }
        if (state.copy.userImage === removed.dataUrl) {
          state.copy.userImage = state.copy.userImages?.[0] || state.uploadedMedia[0]?.dataUrl || '';
        }
        recomputeJointCollagePalette();
      }
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
    };
  });
}

function switchContentMode(modeId) {
  const meta = getContentModeMeta(modeId);
  state.copy.contentMode = meta.id;
  state.copy._v2ModeSet = true;
  state.copy.focalMode =
    meta.id === 'media-showcase'
      ? 'user-image'
      : meta.id === 'free-custom'
        ? (state.copy.userImage ? 'user-image' : state.copy.focalMode || 'auto-art')
        : meta.defaultFocalMode;
  state.copy.hideChrome = Boolean(meta.hideChrome);
  state.copy._userEdited = false;

  if (meta.id === 'pure-abstract') {
    state.copy.fullBleedMedia = false;
  } else if (meta.id === 'free-custom') {
    state.exprDrawerOpen = true;
    if (!state.copy.title || state.copy.title === 'FORM') {
      state.copy.title = '用你自己的语言|自由表达';
      state.copy.titleShort = '自由表达';
    }
  } else if (MODE_PRESETS[meta.id]?.length) {
    const p = MODE_PRESETS[meta.id][(state.copy.presetIndex || 0) % MODE_PRESETS[meta.id].length];
    Object.assign(state.copy, p);
  } else if (meta.id === 'data-promo') {
    const p = COVER_COPY_PRESETS[(state.copy.presetIndex || 0) % COVER_COPY_PRESETS.length].copy;
    Object.assign(state.copy, p);
  }

  saveLocal();
  syncCopyInputs();
  syncExpressionBar();
  refreshActiveView();
  showToast(`已切换表达模式：${meta.label}`);
}

function compressImageToDataUrl(file, maxSide = 1080) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        // Also extract 48x48 RGBA for one-click palette extraction
        const sc = document.createElement('canvas');
        sc.width = 48;
        sc.height = 48;
        const sctx = sc.getContext('2d');
        sctx.drawImage(img, 0, 0, 48, 48);
        const rgba = sctx.getImageData(0, 0, 48, 48).data;
        const palette = extractPaletteFromRgba(rgba, 48, 48, `取自「${(file.name || '我的图').replace(/\.[^.]+$/, '').slice(0, 10)}」`);
        resolve({
          name: file.name || `paste_${Date.now()}.jpg`,
          dataUrl: canvas.toDataURL('image/jpeg', 0.86),
          palette,
          rgba48: new Uint8ClampedArray(rgba),
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleUserImageFiles(fileList) {
  const imgs = [...(fileList || [])].filter((f) => f && f.type && f.type.startsWith('image/'));
  if (!imgs.length) return;
  const added = [];
  for (const f of imgs.slice(0, 6)) {
    try {
      const processed = await compressImageToDataUrl(f);
      state.uploadedMedia.unshift(processed);
      if (state.uploadedMedia.length > 8) state.uploadedMedia.pop();
      added.push(processed);
    } catch {
      // skip invalid file
    }
  }
  if (!added.length) return;
  const primary = added[0];
  state.copy.userImage = primary.dataUrl;
  state.copy.contentMode = 'media-showcase';
  state.copy.focalMode = 'user-image';

  // Auto-populate 2-4 photo collage slots when multiple images are present
  if (added.length >= 2) {
    state.copy.userImages = added.slice(0, 4).map((m) => m.dataUrl);
    state.copy.collageEnabled = true;
    state.exprDrawerOpen = true;
  } else if (state.uploadedMedia.length >= 2 && state.copy.collageEnabled !== false) {
    const prev = Array.isArray(state.copy.userImages) ? state.copy.userImages.filter((u) => u !== primary.dataUrl) : [];
    state.copy.userImages = [primary.dataUrl, ...prev].slice(0, 4);
  } else {
    state.copy.userImages = [primary.dataUrl];
  }

  let jointPal = null;
  if (state.copy.userImages.length >= 2 && state.copy.collageEnabled !== false) {
    jointPal = recomputeJointCollagePalette();
  } else if (primary.palette) {
    state.extraPalettes = [primary.palette, ...state.extraPalettes.filter((p) => p.id !== primary.palette.id)].slice(0, 8);
  }
  saveLocal();
  syncExpressionBar();
  refreshActiveView();
  if (state.copy.userImages.length >= 2 && state.copy.collageEnabled !== false) {
    showToast(
      `已载入 ${state.copy.userImages.length} 张图触发 8 维合成器多图拼贴${jointPal ? '，并联合提取协调 OKLCH 4 色板！' : '！'}`
    );
  } else {
    showToast(`已载入「${primary.name}」融入全部 87 套排版！（再拖入 1–3 张即可触发合成器多图拼贴）`);
  }
}

function applyExtractedImagePalette() {
  const collageActive = state.copy.collageEnabled !== false && Array.isArray(state.copy.userImages) && state.copy.userImages.length >= 2;
  let pal = collageActive ? (state.collagePalette || recomputeJointCollagePalette()) : null;
  if (!pal) {
    const activeMedia = state.uploadedMedia.find((m) => m.dataUrl === state.copy.userImage) || state.uploadedMedia[0];
    pal = activeMedia?.palette || null;
  }
  if (!pal) {
    showToast('请先上传或粘贴一张图片');
    return;
  }
  state.extraPalettes = [pal, ...state.extraPalettes.filter((p) => p.id !== pal.id)].slice(0, 8);
  const prof = activeProfile();
  prof.constraints.lockedPalette = pal;
  prof.constraints.lockedArchetype = null;
  prof.constraints.lockedTopology = null;
  persistActiveProfile();
  if (state.activeView === 'duel') nextDuel();
  else refreshActiveView();
  showToast(
    pal.sourceCount >= 2
      ? `已联合 ${pal.sourceCount} 张拼贴图提取协调 OKLCH 4 色板「${pal.n}」并锁色刷新！`
      : `已从图片吸取 4 色板「${pal.n}」并锁色刷新 87 套排版！`
  );
}

function syncCopyInputs() {
  $('copy-brand').value = state.copy.brand || '';
  $('copy-title').value = state.copy.title || '';
  $('copy-bignum').value = state.copy.bigNum || '';
  $('copy-tag').value = state.copy.tag || '';
  $('copy-subline').value = state.copy.subline || '';
}

function refreshProfileDropdown() {
  $('profile-select').innerHTML = state.profiles
    .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === state.activeProfileId ? 'selected' : ''}>${escapeHtml(p.name)} (${p.rounds}轮)</option>`)
    .join('');
}

async function copyText(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(msg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(msg);
  }
}

function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

/* =========================================================================
 * Quick Local-Lock Actions (Q / W / E)
 * ========================================================================= */
function lockPaletteFromGenome(base) {
  if (!base) return;
  const prof = activeProfile();
  prof.constraints.lockedPalette = base.palette;
  prof.constraints.lockedArchetype = null;
  prof.constraints.lockedTopology = null;
  prof.constraints.lockedFamily = null;
  persistActiveProfile();
  nextDuel();
  showToast(`已锁配色「${base.palette?.n || base.palette?.id || '当前色板'}」，连刷 87 套不同空间排版！`);
}

function clearQuickLocks() {
  const c = activeProfile().constraints;
  c.lockedArchetype = null;
  c.lockedTopology = null;
  c.lockedPalette = null;
  c.lockedCollection = null;
  persistActiveProfile();
  nextDuel();
  showToast('已解除快捷锁定，恢复 87 套全库盲选');
}

function quickLockArchetypeSwapPalette() {
  const prof = activeProfile();
  const base = state.duel?.left || prof.champions[0];
  if (!base) return;
  prof.constraints.lockedArchetype = base.archetypeId;
  prof.constraints.lockedTopology = null;
  prof.constraints.lockedPalette = null;
  prof.constraints.lockedCollection = null;
  persistActiveProfile();
  nextDuel();
  showToast(`Q 已锁定骨架「${getArchetype(base.archetypeId).name}」，仅换配色对比！`);
}

function quickLockPaletteSwapArchetype() {
  const prof = activeProfile();
  const base = state.duel?.left || prof.champions[0];
  lockPaletteFromGenome(base);
}

function quickSingleGeneMutationDuel() {
  const prof = activeProfile();
  const base = state.duel?.left || prof.champions[0];
  if (!base) return;
  const { genome: mutant, mutatedGene } = mutateSingleGene(base, allPalettes(), Math.random, null, prof.constraints);
  const swap = Math.random() < 0.5;
  state.duel = {
    left: swap ? mutant : base,
    right: swap ? base : mutant,
    exploitSide: swap ? 'right' : 'left',
    stage: getFunnelStage(prof.rounds),
    predictedLeftWinProb: 0.5,
  };
  state.duelShownAt = performance.now();
  renderDuel();
  showToast(`E 单基因微变对决：仅变动 ${mutatedGene}`);
}

/* =========================================================================
 * View Switching & Event Wiring
 * ========================================================================= */
function switchView(viewId) {
  state.activeView = viewId;
  document.querySelectorAll('.cl-tab').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));
  document.querySelectorAll('.cl-view').forEach((s) => s.classList.toggle('active', s.id === `view-${viewId}`));
  if (viewId === 'duel') renderDuel();
  if (viewId === 'synth') renderSynthView(false);
  if (viewId === 'atlas') renderAtlasView();
  if (viewId === 'slider') initSliderSegment(false);
  if (viewId === 'hybrid') renderHybridView();
  if (viewId === 'inspiration') renderInspirationView();
  if (viewId === 'export') renderExportView();
}

function wireEvents() {
  document.querySelectorAll('.cl-tab').forEach((btn) => {
    btn.onclick = () => switchView(btn.dataset.view);
  });

  $('btn-theme').onclick = () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  };
  $('btn-xray').onclick = () => {
    state.xrayOpen = !state.xrayOpen;
    const dr = $('xray-drawer');
    dr.classList.toggle('open', state.xrayOpen);
    dr.setAttribute('aria-hidden', String(!state.xrayOpen));
    if (state.xrayOpen) renderXray();
  };

  $('profile-select').onchange = (e) => {
    state.activeProfileId = e.target.value;
    state.duel = null;
    state.quad = null;
    state.sliderSeg = null;
    saveLocal();
    updateHeaderMetrics();
    syncFontControls();
    switchView(state.activeView);
    if (state.xrayOpen) renderXray();
    showToast(`已切换档案：${activeProfile().name}`);
  };

  document.querySelectorAll('#duel-aspect-pills .cl-pill-btn').forEach((btn) => {
    btn.onclick = () => {
      state.aspect = btn.dataset.aspect;
      document.querySelectorAll('#duel-aspect-pills .cl-pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      saveLocal();
      renderDuel();
    };
  });

  if ($('btn-duel-text-preview')) {
    $('btn-duel-text-preview').onclick = () => {
      const nextMode = (state.copy.contentMode || 'cover-editorial') === 'pure-abstract' ? 'cover-editorial' : 'pure-abstract';
      switchContentMode(nextMode);
    };
  }
  $('btn-feed-180').onclick = () => {
    state.feedPreview180 = !state.feedPreview180;
    if (state.feedPreview180) state.quadMode = false;
    renderDuel();
  };
  $('btn-quad-mode').onclick = () => {
    state.quadMode = !state.quadMode;
    if (state.quadMode) state.feedPreview180 = false;
    nextDuel();
  };

  // Duel interactions
  $('card-left').onclick = (e) => { if (!e.target.closest('button')) handleDuelPick('left'); };
  $('card-right').onclick = (e) => { if (!e.target.closest('button')) handleDuelPick('right'); };
  $('btn-pick-left').onclick = () => handleDuelPick('left');
  $('btn-pick-right').onclick = () => handleDuelPick('right');
  $('btn-pick-both').onclick = () => handleDuelPick('both');
  $('btn-pick-tie').onclick = () => handleDuelPick('tie');
  $('btn-pick-neither').onclick = () => handleDuelPick('neither');
  $('btn-undo').onclick = () => handleUndo();
  $('btn-fav-space').onclick = () => { if (state.duel) addFavorite(state.duel.left, 'Space 已收藏左图并登记多峰原型'); };

  $('btn-lock-arch-swap-pal').onclick = () => quickLockArchetypeSwapPalette();
  $('btn-lock-pal-swap-arch').onclick = () => quickLockPaletteSwapArchetype();
  if ($('btn-hero-keep-color')) $('btn-hero-keep-color').onclick = () => quickLockPaletteSwapArchetype();
  if ($('btn-open-atlas-quick')) $('btn-open-atlas-quick').onclick = () => switchView('atlas');
  if ($('btn-open-synth-quick')) $('btn-open-synth-quick').onclick = () => switchView('synth');

  // v2.0 Duel Layout Pool Switcher (311k Pure-Structural Catalog / 105 Classics / Director Synth)
  document.querySelectorAll('#duel-synth-pills .cl-pill-btn').forEach((btn) => {
    btn.onclick = () => {
      const cRate = Number(btn.dataset.catalogRate || 0);
      const sRate = Number(btn.dataset.synthRate || 0);
      const isDir = btn.dataset.director === '1';
      const prof = activeProfile();
      prof.constraints.catalogRate = cRate;
      prof.constraints.synthRate = sRate;
      prof.constraints.directorCut = isDir;
      persistActiveProfile();
      syncDuelSynthPills();
      nextDuel();
      const label =
        cRate >= 0.99
          ? '纯 311,040 套封面排版总库'
          : cRate > 0
            ? '31.1万封面库 + 105手工经典混合进化'
            : sRate >= 0.99
              ? '导演特调无限合成模式 ∞'
              : '105 套手工精排经典';
      showToast(`盲选排版库已切换：${label}`);
    };
  });
  if ($('btn-synth-director')) {
    $('btn-synth-director').onclick = () => {
      renderSynthView(true, true);
      showToast('已按导演直觉（无框呼吸 · 破框张力 · 电影光影）生成 12 套新灵感！');
    };
  }
  if ($('btn-synth-roll')) $('btn-synth-roll').onclick = () => renderSynthView(true, false);
  if ($('btn-synth-pal-mode')) {
    $('btn-synth-pal-mode').onclick = () => {
      state.synthUseCurrentPal = !state.synthUseCurrentPal;
      renderSynthView(false);
    };
  }
  if ($('btn-synth-unlock-all')) {
    $('btn-synth-unlock-all').onclick = () => {
      state.synthLocked = { partition: '', placement: '', surface: '', lighting: '', frame: '', rhythm: '', scale: '', ornament: '' };
      renderSynthView(true, state.synthDirectorMode);
      showToast('已清空 8 维锁定，全维度自由合成！');
    };
  }
  for (const ax of ['partition', 'placement', 'surface', 'lighting', 'frame', 'rhythm', 'scale', 'ornament']) {
    const sel = $(`synth-${ax}`);
    if (sel) {
      sel.onchange = (e) => {
        state.synthLocked[ax] = e.target.value || '';
        renderSynthView(true, state.synthDirectorMode);
      };
    }
    const pill = document.querySelector(`[data-synth-lock="${ax}"]`);
    if (pill) {
      pill.onclick = () => {
        if (state.synthLocked[ax]) {
          state.synthLocked[ax] = '';
        } else {
          const first = state.synthBatch[0];
          const sp = first ? decodeSynthSpec(first.archetypeId) : null;
          state.synthLocked[ax] = sp ? sp[ax] : '';
        }
        renderSynthView(true, state.synthDirectorMode);
      };
    }
  }
  $('btn-single-mutate').onclick = () => quickSingleGeneMutationDuel();
  $('btn-quick-clear-lock').onclick = () => clearQuickLocks();

  // v2.0 311,040 Cover Layout Catalog + 105 Classic Atlas Events
  document.querySelectorAll('#atlas-mode-pills .cl-pill-btn').forEach((btn) => {
    btn.onclick = () => {
      state.atlasMode = btn.dataset.atlasMode === 'classic' ? 'classic' : 'catalog';
      renderAtlasView();
    };
  });
  if ($('btn-catalog-favs')) {
    $('btn-catalog-favs').onclick = () => {
      state.catalogFilter.favoritesOnly = !state.catalogFilter.favoritesOnly;
      if (state.catalogFilter.favoritesOnly) state.catalogFilter.zone = '';
      state.catalogPinnedId = '';
      state.catalogPage = 1;
      renderAtlasView();
      showToast(state.catalogFilter.favoritesOnly ? '已切到 ♥ 私心最爱 8 套压箱底主构图！' : '已恢复全部 36 套主构图（311,040 套）');
    };
  }
  if ($('btn-atlas-wireframe')) {
    $('btn-atlas-wireframe').onclick = () => {
      state.atlasWireframe = !state.atlasWireframe;
      renderAtlasView();
      showToast(state.atlasWireframe ? '已开启纯黑白线框视图：零色彩干扰直比排版结构' : '已恢复彩色样板预览');
    };
  }
  if ($('btn-catalog-shuffle')) {
    $('btn-catalog-shuffle').onclick = () => {
      state.catalogSeedOffset = (state.catalogSeedOffset + 1 + Math.floor(Math.random() * 17)) % 9973;
      state.catalogPinnedId = '';
      renderAtlasView();
    };
  }
  const bindCatSelect = (elId, key) => {
    const el = $(elId);
    if (!el) return;
    el.onchange = (e) => {
      state.catalogFilter[key] = e.target.value || '';
      if (key === 'zone' && state.catalogFilter.zone) state.catalogFilter.favoritesOnly = false;
      state.catalogPinnedId = '';
      state.catalogPage = 1;
      renderAtlasView();
    };
  };
  bindCatSelect('cat-zone', 'zone');
  bindCatSelect('cat-headline', 'headline');
  bindCatSelect('cat-frame', 'frame');
  bindCatSelect('cat-chrome', 'chrome');
  bindCatSelect('cat-space', 'space');

  const triggerCatalogJump = () => {
    const raw = $('cat-jump-input')?.value?.trim();
    if (!raw) return;
    const layoutId = catalogNumToLayoutId(raw);
    const sp = decodeLayoutCatalogId(layoutId);
    state.atlasMode = 'catalog';
    state.catalogPinnedId = layoutId;
    renderAtlasView();
    showToast(`已直达排版 ${sp.catalogCode}（${LAYOUT_ZONES[sp.indices[0]].short} × ${LAYOUT_HEADLINES[sp.indices[1]].short}）`);
  };
  if ($('btn-cat-jump')) $('btn-cat-jump').onclick = triggerCatalogJump;
  if ($('cat-jump-input')) {
    $('cat-jump-input').onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerCatalogJump();
      }
    };
  }
  if ($('btn-cat-reset')) {
    $('btn-cat-reset').onclick = () => {
      state.catalogFilter = { zone: '', headline: '', frame: '', chrome: '', space: '', favoritesOnly: false };
      state.catalogPinnedId = '';
      state.catalogPage = 1;
      if ($('cat-jump-input')) $('cat-jump-input').value = '';
      renderAtlasView();
      showToast('已重置 5 轴筛选，回到全部 311,040 套封面排版');
    };
  }
  if ($('btn-cat-prev')) {
    $('btn-cat-prev').onclick = () => {
      if (state.catalogPage > 1) {
        state.catalogPage -= 1;
        state.catalogPinnedId = '';
        renderAtlasView();
      }
    };
  }
  if ($('btn-cat-next')) {
    $('btn-cat-next').onclick = () => {
      state.catalogPage += 1;
      state.catalogPinnedId = '';
      renderAtlasView();
    };
  }

  if ($('btn-atlas-pal-mode')) {
    $('btn-atlas-pal-mode').onclick = () => {
      state.atlasUseCurrentPal = !state.atlasUseCurrentPal;
      if (state.atlasUseCurrentPal) state.atlasWireframe = false;
      renderAtlasView();
    };
  }
  if ($('btn-atlas-lock-topo')) {
    $('btn-atlas-lock-topo').onclick = () => {
      if (!TOPOLOGY_CATEGORIES.some((t) => t.id === state.atlasFilter)) return;
      const prof = activeProfile();
      prof.constraints.lockedTopology = state.atlasFilter;
      prof.constraints.lockedArchetype = null;
      prof.constraints.lockedFamily = null;
      persistActiveProfile();
      switchView('duel');
      nextDuel();
      showToast(`已锁定空间拓扑「${getTopologyMeta(state.atlasFilter).name}」刷盲选！`);
    };
  }

  const kpL = document.querySelector('[data-action="keep-pal-left"]');
  const kpR = document.querySelector('[data-action="keep-pal-right"]');
  if (kpL) kpL.onclick = (e) => { e.stopPropagation(); lockPaletteFromGenome(state.duel?.left); };
  if (kpR) kpR.onclick = (e) => { e.stopPropagation(); lockPaletteFromGenome(state.duel?.right); };

  document.querySelector('[data-action="fav-left"]').onclick = (e) => { e.stopPropagation(); addFavorite(state.duel.left); };
  document.querySelector('[data-action="fav-right"]').onclick = (e) => { e.stopPropagation(); addFavorite(state.duel.right); };
  document.querySelector('[data-action="hybrid-a-left"]').onclick = (e) => {
    e.stopPropagation();
    state.hybridA = state.duel.left;
    showToast('已设为杂交台母本 A');
  };
  document.querySelector('[data-action="hybrid-b-right"]').onclick = (e) => {
    e.stopPropagation();
    state.hybridB = state.duel.right;
    showToast('已设为杂交台母本 B');
  };

  // Full Keyboard Shortcuts (←/→/↑/↓/T/Z/Q/W/E/Space + 1/2/3/4 in Quad mode)
  window.addEventListener('keydown', (e) => {
    if (state.activeView !== 'duel') return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select'].includes(tag)) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }
    const k = e.key.toLowerCase();
    if (state.quadMode && ['1', '2', '3', '4'].includes(k)) {
      e.preventDefault();
      handleQuadPick(Number(k) - 1);
      return;
    }
    if (e.key === 'ArrowLeft') { e.preventDefault(); handleDuelPick('left'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); handleDuelPick('right'); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); handleDuelPick('both'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); handleDuelPick('neither'); }
    else if (k === 't') { e.preventDefault(); handleDuelPick('tie'); }
    else if (k === 'z') { e.preventDefault(); handleUndo(); }
    else if (k === 'q') { e.preventDefault(); quickLockArchetypeSwapPalette(); }
    else if (k === 'w') { e.preventDefault(); quickLockPaletteSwapArchetype(); }
    else if (k === 'e') { e.preventDefault(); quickSingleGeneMutationDuel(); }
    else if (e.code === 'Space') { e.preventDefault(); if (state.duel) addFavorite(state.duel.left, 'Space 已收藏左图'); }
  });

  // 1D Sequential Line Search Slider (Dual-Track + 9-Frame Filmstrip)
  document.querySelectorAll('#slider-track-pills .cl-pill-btn').forEach((btn) => {
    btn.onclick = () => {
      state.sliderTrack = btn.dataset.track;
      document.querySelectorAll('#slider-track-pills .cl-pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
      initSliderSegment(true);
    };
  });
  $('input-sls-range').oninput = (e) => {
    state.sliderT = Number(e.target.value) / 100;
    renderSliderView();
  };
  $('btn-slider-new').onclick = () => initSliderSegment(true);
  $('btn-slider-commit').onclick = () => {
    const prof = activeProfile();
    submitLineSearchChoice(prof, state.sliderSeg, state.sliderT);
    persistActiveProfile();
    refreshProfileDropdown();
    updateHeaderMetrics();
    initSliderSegment(true);
    showToast('已按 9 帧选择集精确更新大脑，并推进下一段搜索线！');
  };
  $('btn-slider-fav').onclick = () => addFavorite(renderSliderView(), '已收藏 1D 精修配方');
  $('btn-slider-export').onclick = () => triggerFourSizeExport(renderSliderView());

  // Dual-Genome Hybridizer
  $('input-hybrid-range').oninput = (e) => {
    state.hybridT = Number(e.target.value) / 100;
    renderHybridPreviews();
  };
  $('btn-hybrid-swap').onclick = () => {
    const tmp = state.hybridA;
    state.hybridA = state.hybridB;
    state.hybridB = tmp;
    renderHybridView();
  };
  $('btn-hybrid-fav').onclick = () => addFavorite(renderHybridPreviews(), '已收藏杂交子代');
  $('btn-hybrid-sref').onclick = () => copyText(encodeSrefCode(renderHybridPreviews()), '已复制子代 --sref 短码');
  $('btn-hybrid-export').onclick = () => triggerFourSizeExport(renderHybridPreviews());

  // Channel A Inspiration Folder
  $('btn-insp-scan').onclick = async () => {
    const dirPath = $('input-insp-dir').value.trim();
    if (!dirPath) return showToast('请先输入本地目录路径');
    try {
      const res = await fetch('/api/inspiration/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dirPath }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '扫描失败');
      await loadInspirationItems(data.files);
    } catch (err) {
      showToast(err.message);
    }
  };

  $('input-insp-files').onchange = async (e) => {
    const list = [...(e.target.files || [])].filter((f) => f.type.startsWith('image/'));
    const mapped = list.map((f, idx) => ({
      id: `local_${idx}_${f.name}`,
      name: f.name,
      url: URL.createObjectURL(f),
    }));
    await loadInspirationItems(mapped);
  };

  $('insp-left').onclick = () => {
    if (!state.inspDuel) return;
    recordInspirationPick(state.inspRanker, state.inspDuel.left.id, state.inspDuel.right.id);
    state.inspDuel = pickInspirationDuel(state.inspRanker);
    renderInspirationView();
  };
  $('insp-right').onclick = () => {
    if (!state.inspDuel) return;
    recordInspirationPick(state.inspRanker, state.inspDuel.right.id, state.inspDuel.left.id);
    state.inspDuel = pickInspirationDuel(state.inspRanker);
    renderInspirationView();
  };

  $('btn-insp-inject').onclick = () => {
    const top = getInspirationLeaderboard(state.inspRanker);
    const { prior, palettes, defaultStrength } = buildPriorFromInspiration(top);
    applyPriorVector(activeProfile(), prior, defaultStrength ?? 0.3);
    state.extraPalettes = palettes;
    persistActiveProfile();
    state.duel = null;
    switchView('duel');
    showToast(`已将 ${palettes.length} 组本地灵感全 12 维先验 (强度 0.30) 注入盲选大脑！`);
  };

  // Export & Multi-Profile controls
  $('btn-create-profile').onclick = () => {
    const name = $('input-new-profile').value.trim();
    if (!name) return showToast('请输入新档案名称');
    const p = createTasteProfile({ name });
    state.profiles.push(p);
    state.activeProfileId = p.id;
    $('input-new-profile').value = '';
    persistActiveProfile();
    refreshProfileDropdown();
    state.duel = null;
    renderExportView();
    showToast(`已新建独立品味档案「${name}」`);
  };

  $('btn-delete-profile').onclick = async () => {
    if (state.profiles.length <= 1) return showToast('至少保留 1 套品味档案');
    const delId = activeProfile().id;
    state.profiles = state.profiles.filter((p) => p.id !== delId);
    state.activeProfileId = state.profiles[0].id;
    saveLocal();
    if (state.serverMode) {
      fetch(`/api/profiles/${encodeURIComponent(delId)}`, { method: 'DELETE' }).catch(() => {});
    }
    refreshProfileDropdown();
    renderExportView();
    showToast('已删除当前档案');
  };

  $('btn-copy-p').onclick = () => copyText(encodeProfileCode(activeProfile()), '已复制 --p 品味档案短码');
  $('btn-copy-sref').onclick = () => {
    const prof = activeProfile();
    const g = prof.favorites[0] || state.duel?.left || createGenome();
    copyText(encodeSrefCode(g), '已复制 --sref 单图短码');
  };
  $('btn-download-json').onclick = () => {
    const prof = activeProfile();
    downloadFile(`chooselove_${prof.id}.json`, JSON.stringify(prof, null, 2), 'application/json');
  };

  $('btn-import-code').onclick = () => {
    const raw = $('input-import-code').value.trim();
    if (!raw) return showToast('请粘贴 --p 或 --sref 短码');
    try {
      if (raw.includes('CLP1_') || raw.startsWith('--p')) {
        const imported = decodeProfileCode(raw);
        const prof = createTasteProfile(imported);
        state.profiles.push(prof);
        state.activeProfileId = prof.id;
        persistActiveProfile();
        refreshProfileDropdown();
        renderExportView();
        showToast(`已导入品味档案「${prof.name}」`);
      } else {
        const g = decodeSrefCode(raw);
        addFavorite(g, '已导入 --sref 风格进收藏与杂交台');
        state.hybridA = g;
        renderExportView();
      }
      $('input-import-code').value = '';
    } catch {
      showToast('短码格式有误，请检查是否完整复制');
    }
  };

  $('btn-gen-design-md').onclick = () => {
    const prof = activeProfile();
    const md = exportDesignMarkdown(prof, prof.favorites.length ? prof.favorites : getTopRecommendations(prof, allPalettes(), 3));
    $('pre-design-md').textContent = md;
    copyText(md, '已复制 AI 可读 DESIGN.md 审美宪法！');
  };
  $('btn-download-design-md').onclick = () => {
    const prof = activeProfile();
    const md = exportDesignMarkdown(prof, prof.favorites.length ? prof.favorites : getTopRecommendations(prof, allPalettes(), 3));
    downloadFile('DESIGN.md', md, 'text/markdown;charset=utf-8');
  };
  $('btn-copy-tokens').onclick = () => {
    const prof = activeProfile();
    const g = prof.favorites[0] || state.duel?.left || createGenome();
    copyText(exportDesignTokensCss(g, prof.name), '已复制 CSS Design Tokens！');
  };

  // Reset & Pre-Reset Snapshot Modal (Topbar / Duel / Export / X-Ray unified entry)
  const countProfileLocks = (prof) => {
    const c = prof?.constraints || {};
    let n = 0;
    for (const k of ['lockedArchetype', 'lockedTopology', 'lockedFamily', 'lockedSkin', 'lockedArt', 'lockedFont', 'lockedCollection', 'lockedPalette']) {
      if (c[k]) n++;
    }
    for (const k of ['blockedArchetypes', 'blockedFamilies', 'blockedSkins', 'blockedArts']) {
      if (Array.isArray(c[k])) n += c[k].length;
    }
    return n;
  };

  const openResetModal = () => {
    const modal = $('reset-modal');
    if (!modal) return;
    const prof = activeProfile();
    const rounds = prof.rounds || 0;
    const favCount = (prof.favorites || []).length;
    const lockCount = countProfileLocks(prof);
    const hasProgress = rounds > 0 || favCount > 0;
    const summaryEl = $('reset-modal-summary');
    if (summaryEl) {
      summaryEl.innerHTML =
        `当前档案：<strong>${escapeHtml(prof.name || '默认品味档案')}</strong><br/>` +
        `已完成盲选 <strong>${rounds} 轮</strong> · 精选收藏 <strong>${favCount} 个</strong> · 锁定/拉黑 <strong>${lockCount} 项</strong>`;
    }
    if ($('reset-opt-snapshot')) $('reset-opt-snapshot').checked = hasProgress;
    if ($('reset-opt-clear-favs')) $('reset-opt-clear-favs').checked = false;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  };

  const closeResetModal = () => {
    const modal = $('reset-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  const executeProfileReset = () => {
    const prof = activeProfile();
    const saveSnapshot = Boolean($('reset-opt-snapshot')?.checked);
    const clearFavs = Boolean($('reset-opt-clear-favs')?.checked);
    const prevRounds = prof.rounds || 0;
    const prevFavs = prof.favorites || [];
    let savedSnapName = '';

    if (saveSnapshot && (prevRounds > 0 || prevFavs.length > 0)) {
      const now = new Date();
      const pad2 = (v) => String(v).padStart(2, '0');
      const stamp = `${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
      const baseName = String(prof.name || '品味档案').replace(/\s*·\s*快照\(.*\)$/, '').trim() || '品味档案';
      const cloned = JSON.parse(JSON.stringify(prof));
      cloned.id = `snap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
      cloned.name = `${baseName} · 快照(${prevRounds}轮 ${stamp})`;
      const snapProf = createTasteProfile(cloned);
      state.profiles.push(snapProf);
      syncProfileToServer(snapProf);
      savedSnapName = snapProf.name;
    }

    const keptFavs = clearFavs ? [] : JSON.parse(JSON.stringify(prevFavs));
    const fresh = createTasteProfile({ id: prof.id, name: prof.name, favorites: keptFavs });
    fresh.constraints.catalogRate = 0.72;
    fresh.constraints.synthRate = 0;
    fresh.constraints.directorCut = false;
    Object.assign(prof, fresh);

    state.duel = null;
    state.quad = null;
    state.sliderSeg = null;
    persistActiveProfile();
    refreshProfileDropdown();
    syncFontControls();
    syncDuelSynthPills();
    closeResetModal();
    nextDuel();
    if (state.activeView !== 'duel') refreshActiveView();
    if (state.xrayOpen) renderXray();

    showToast(
      savedSnapName
        ? `已重置「${prof.name}」为第 0 轮，旧偏好已存为「${savedSnapName}」（顶栏可随时切回）`
        : `已重置「${prof.name}」为第 0 轮${clearFavs ? '（已清空收藏夹）' : '（已保留收藏夹）'}`,
      3600
    );
  };

  if ($('btn-top-reset')) $('btn-top-reset').onclick = openResetModal;
  if ($('btn-duel-reset')) $('btn-duel-reset').onclick = openResetModal;
  if ($('btn-export-reset')) $('btn-export-reset').onclick = openResetModal;
  if ($('btn-reset-weights')) $('btn-reset-weights').onclick = openResetModal;
  if ($('btn-reset-close')) $('btn-reset-close').onclick = closeResetModal;
  if ($('btn-reset-cancel')) $('btn-reset-cancel').onclick = closeResetModal;
  if ($('btn-reset-confirm')) $('btn-reset-confirm').onclick = executeProfileReset;
  if ($('reset-modal')) {
    $('reset-modal').onclick = (e) => {
      if (e.target === $('reset-modal')) closeResetModal();
    };
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (!$('reset-modal')?.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeResetModal();
      }
      e.stopImmediatePropagation();
    },
    true
  );

  $('input-explore').oninput = (e) => {
    const prof = activeProfile();
    prof.exploration = Number(e.target.value) / 100;
    $('xray-explore-val').textContent = prof.exploration.toFixed(2);
    persistActiveProfile();
  };

  const bindConstraint = (elId, key) => {
    $(elId).onchange = (e) => {
      activeProfile().constraints[key] = e.target.value || null;
      persistActiveProfile();
      nextDuel();
    };
  };
  bindConstraint('lock-archetype', 'lockedArchetype');
  if ($('lock-topology')) bindConstraint('lock-topology', 'lockedTopology');
  bindConstraint('lock-family', 'lockedFamily');
  bindConstraint('lock-skin', 'lockedSkin');
  bindConstraint('lock-collection', 'lockedCollection');

  $('btn-block-left').onclick = () => {
    if (!state.duel) return;
    const id = state.duel.left.archetypeId;
    const arr = activeProfile().constraints.blockedArchetypes;
    if (!arr.includes(id)) arr.push(id);
    persistActiveProfile();
    nextDuel();
    showToast(`已拉黑流派：${getArchetype(id).name}`);
  };
  $('btn-block-right').onclick = () => {
    if (!state.duel) return;
    const id = state.duel.right.archetypeId;
    const arr = activeProfile().constraints.blockedArchetypes;
    if (!arr.includes(id)) arr.push(id);
    persistActiveProfile();
    nextDuel();
    showToast(`已拉黑流派：${getArchetype(id).name}`);
  };
  $('btn-clear-constraints').onclick = () => {
    activeProfile().constraints = {
      lockedArchetype: null, lockedTopology: null, lockedFamily: null, lockedSkin: null,
      lockedArt: null, lockedFont: null, lockedCollection: null, lockedPalette: null,
      blockedArchetypes: [], blockedFamilies: [], blockedSkins: [], blockedArts: [],
    };
    persistActiveProfile();
    renderXray();
    nextDuel();
    showToast('已清空全部锁定与拉黑限制');
  };

  $('copy-preset-select').onchange = (e) => {
    const hit = COVER_COPY_PRESETS.find((p) => p.id === e.target.value);
    if (!hit) return;
    state.copy = { ...state.copy, ...hit.copy, contentMode: 'data-promo', focalMode: 'metric', hideChrome: false, _userEdited: false };
    syncCopyInputs();
    syncExpressionBar();
    saveLocal();
    refreshActiveView();
  };

  const bindCopyInput = (elId, key) => {
    $(elId).oninput = (e) => {
      state.copy[key] = e.target.value;
      state.copy._userEdited = true;
      if (state.copy.contentMode === 'pure-abstract') {
        state.copy.contentMode = 'free-custom';
      }
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
    };
  };
  bindCopyInput('copy-brand', 'brand');
  bindCopyInput('copy-title', 'title');
  bindCopyInput('copy-bignum', 'bigNum');
  bindCopyInput('copy-tag', 'tag');
  bindCopyInput('copy-subline', 'subline');

  // v2.3 Global Content Liberation / Expression Bar Events
  document.querySelectorAll('#expr-mode-pills .cl-pill-btn').forEach((btn) => {
    btn.onclick = () => switchContentMode(btn.dataset.cmode);
  });

  if ($('btn-expr-upload') && $('input-expr-image')) {
    $('btn-expr-upload').onclick = () => $('input-expr-image').click();
    $('input-expr-image').onchange = (e) => {
      handleUserImageFiles(e.target.files);
      e.target.value = '';
    };
  }
  if ($('btn-expr-font') && $('input-expr-font')) {
    $('btn-expr-font').onclick = () => $('input-expr-font').click();
    $('input-expr-font').onchange = (e) => {
      handleUserFontFiles(e.target.files);
      e.target.value = '';
    };
  }
  if ($('expr-font-select')) {
    $('expr-font-select').onchange = (e) => {
      const val = e.target.value;
      const target = getAllFontPersonalities().find((f) => f.id === val);
      setLockedFont(val || null, target ? `已锁定字体：${target.name}` : '已恢复自动分配开源字体');
    };
  }
  if ($('btn-expr-extract-pal')) {
    $('btn-expr-extract-pal').onclick = () => applyExtractedImagePalette();
  }
  if ($('btn-expr-cycle')) {
    $('btn-expr-cycle').onclick = () => {
      const mode = state.copy.contentMode || 'pure-abstract';
      if (mode === 'pure-abstract') {
        state.copy.totemSeedOffset = ((state.copy.totemSeedOffset || 0) + 1) % FOCAL_ART_TOTEMS.length;
        state.copy.totemId = '';
        showToast('已切换新一轮纯抽象矢量意象');
      } else if (MODE_PRESETS[mode]?.length) {
        state.copy.presetIndex = ((state.copy.presetIndex || 0) + 1) % MODE_PRESETS[mode].length;
        state.copy._userEdited = false;
        const p = MODE_PRESETS[mode][state.copy.presetIndex];
        Object.assign(state.copy, p);
        showToast(`已切换题材预设：${p.label}`);
      } else {
        state.copy.presetIndex = ((state.copy.presetIndex || 0) + 1) % COVER_COPY_PRESETS.length;
        const p = COVER_COPY_PRESETS[state.copy.presetIndex];
        Object.assign(state.copy, p.copy);
        showToast(`已切换数据预设：${p.label}`);
      }
      saveLocal();
      syncCopyInputs();
      syncExpressionBar();
      refreshActiveView();
    };
  }
  if ($('btn-expr-notext')) {
    $('btn-expr-notext').onclick = () => {
      state.copy.hideTitle = !state.copy.hideTitle;
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
      showToast(state.copy.hideTitle ? '已开启「无字纯画面」模式' : '已恢复标题/结构位显示');
    };
  }
  if ($('btn-expr-fullbleed')) {
    $('btn-expr-fullbleed').onclick = () => {
      state.copy.fullBleedMedia = !state.copy.fullBleedMedia;
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
      showToast(state.copy.fullBleedMedia ? '已开启全幅沉浸底图模式' : '已关闭全幅底图模式');
    };
  }
  if ($('btn-expr-drawer')) {
    $('btn-expr-drawer').onclick = () => {
      state.exprDrawerOpen = !state.exprDrawerOpen;
      syncExpressionBar();
    };
  }
  if ($('expr-focal-mode')) {
    $('expr-focal-mode').onchange = (e) => {
      state.copy.focalMode = e.target.value;
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
    };
  }
  if ($('expr-totem-select')) {
    $('expr-totem-select').onchange = (e) => {
      state.copy.totemId = e.target.value;
      state.copy.focalMode = 'auto-art';
      saveLocal();
      syncExpressionBar();
      refreshActiveView();
    };
  }
  if ($('expr-media-style')) {
    $('expr-media-style').onchange = (e) => {
      state.copy.mediaStyle = e.target.value;
      saveLocal();
      refreshActiveView();
    };
  }
  const applyQuickTitle = (v) => {
    state.copy.title = v;
    const punchPart = v.includes('|') ? v.split('|').slice(1).join('').trim() : v;
    state.copy.titleShort = (punchPart || v).replace(/\|/g, '').slice(0, 8);
    state.copy.hideTitle = !v.trim();
    state.copy._userEdited = true;
    state.copy._v2ModeSet = true;
    if (state.copy.contentMode === 'pure-abstract' && v.trim()) {
      state.copy.contentMode = 'cover-editorial';
    }
    saveLocal();
    syncCopyInputs();
    syncExpressionBar();
    refreshActiveView();
  };
  if ($('expr-title')) {
    $('expr-title').oninput = (e) => applyQuickTitle(e.target.value);
  }
  if ($('expr-quick-title')) {
    $('expr-quick-title').oninput = (e) => applyQuickTitle(e.target.value);
  }
  if ($('expr-focal-text')) {
    $('expr-focal-text').oninput = (e) => {
      const v = e.target.value;
      if (state.copy.focalMode === 'metric') {
        state.copy.bigNum = v;
      } else {
        state.copy.glyph = v.slice(0, 2);
        state.copy.bigNum = v;
        if (v.trim() && state.copy.focalMode === 'auto-art') state.copy.focalMode = 'glyph';
      }
      state.copy._userEdited = true;
      saveLocal();
      syncCopyInputs();
      syncExpressionBar();
      refreshActiveView();
    };
  }
  if ($('expr-hide-chrome')) {
    $('expr-hide-chrome').onchange = (e) => {
      state.copy.hideChrome = Boolean(e.target.checked);
      saveLocal();
      refreshActiveView();
    };
  }

  // Global Drag-and-Drop & Ctrl+V Clipboard Paste for Any Local Image
  const shellEl = $('app');
  if (shellEl) {
    let dragDepth = 0;
    window.addEventListener('dragenter', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) {
        dragDepth++;
        shellEl.classList.add('drag-over');
      }
    });
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
    });
    window.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) shellEl.classList.remove('drag-over');
    });
    window.addEventListener('drop', (e) => {
      dragDepth = 0;
      shellEl.classList.remove('drag-over');
      if (e.dataTransfer?.files?.length) {
        e.preventDefault();
        const files = [...e.dataTransfer.files];
        const fontFiles = files.filter((f) => /\.(woff2|ttf|otf)$/i.test(f.name || ''));
        const imgFiles = files.filter((f) => f.type?.startsWith('image/'));
        if (fontFiles.length) handleUserFontFiles(fontFiles);
        if (imgFiles.length) handleUserImageFiles(imgFiles);
      }
    });
  }
  window.addEventListener('paste', (e) => {
    const items = [...(e.clipboardData?.items || [])];
    const imgFiles = items.filter((it) => it.type?.startsWith('image/')).map((it) => it.getAsFile()).filter(Boolean);
    if (imgFiles.length) {
      handleUserImageFiles(imgFiles);
    }
  });
}

/* =========================================================================
 * Bootstrap (Detects Server Mode vs Standalone Offline HTML)
 * ========================================================================= */
async function bootstrap() {
  loadLocal();

  if (!window.__CHOOSELOVE_STANDALONE__) {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const health = await res.json();
        state.serverMode = true;
        state.fontSources = health.fonts || [];
        $('mode-badge').textContent = `本地服务 v${APP_VERSION} · 31.1万排版库`;

        for (const f of state.fontSources) {
          if (f.isCustom) {
            registerCustomFontPersonality({
              id: f.id,
              label: f.label,
              familyName: f.family,
              fileName: f.fileName,
              url: f.url,
              format: f.format,
              persistent: true,
            });
          }
        }
        if (state.fontSources.length) {
          syncDynamicFontStyle();
        }

        for (const pUrl of health.plugins || []) {
          try {
            const mod = await import(pUrl);
            const def = mod.artPlugin || mod.default;
            if (def?.id && typeof def.render === 'function') {
              registerArtPlugin(def);
            }
          } catch {
            // ignore broken plugin
          }
        }

        const pRes = await fetch('/api/profiles');
        if (pRes.ok) {
          const { profiles } = await pRes.json();
          if (Array.isArray(profiles) && profiles.length) {
            const byId = new Map(state.profiles.map((p) => [p.id, p]));
            for (const sp of profiles) {
              const existing = byId.get(sp.id);
              if (!existing || (sp.rounds || 0) >= (existing.rounds || 0)) {
                byId.set(sp.id, createTasteProfile(sp));
              }
            }
            state.profiles = [...byId.values()];
            if (!state.activeProfileId || !byId.has(state.activeProfileId)) {
              state.activeProfileId = state.profiles[0].id;
            }
          }
        }
      }
    } catch {
      state.serverMode = false;
    }
  } else {
    $('mode-badge').textContent = `离线单文件 v${APP_VERSION} · 31.1万排版库`;
  }

  activeProfile();
  populateStaticControls();
  syncFontControls();
  wireEvents();
  nextDuel();
}

bootstrap();
