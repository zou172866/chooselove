/**
 * ChooseLove Soft Aesthetic Harmony Prior (core/harmony.mjs)
 *
 * Pure ES Module (0 DOM, 0 dependencies):
 *  - Tags every component across 5 aesthetic axes:
 *      era     in [-1 classical, +1 future]
 *      culture in [-1 eastern,   +1 western]
 *      energy  in [0 quiet,       1 loud]
 *      finish  in {'flat', 'tactile', 'glow'}
 *      hand    in [0 hand-drawn,  1 precision]
 *  - Computes conflict axis count `conf`, summed energy `loud`, and harmony score:
 *      H(g) = -1.2 * max(0, conf - 1) - 1.0 * max(0, loud - 1.6) + 0.4 * I[conf == 1 && loud <= 1.6]
 *  - High-aesthetic crossbreed ("高级混血"): exactly 1 contrasting axis with controlled loudness (<= 1.6).
 *  - Frankenstein clash ("缝合怪"): >= 2 conflicting axes or excessive loudness (> 1.6).
 *  - Used BOTH for temperature-controlled candidate acceptance exp(H / T) AND as an explicit
 *    explaining-away feature inside the Bayesian preference vector phi(g).
 */

import { hexToOklch, normalizeHex } from './color_engine.mjs';
import { isSynthArchetypeId, getSynthHarmonyTag } from './layout_synthesizer.mjs';
import { isLayoutCatalogId, getLayoutCatalogHarmonyTag } from './layout_catalog.mjs';

const AXIS_TAU = {
  era: 1.25,
  culture: 1.25,
  hand: 0.72,
};

/* =========================================================================
 * 1. Archetype 5-Axis Tags (All 44+ Built-in Archetypes)
 * ========================================================================= */
export const ARCHETYPE_HARMONY_TAGS = {
  // Tech & Retro OS
  'os-alert':           { era:  0.45, culture:  0.55, energy: 0.55, finish: 'flat',    hand: 0.85 },
  'win98-retro':        { era:  0.55, culture:  0.68, energy: 0.35, finish: 'flat',    hand: 0.90 },
  'mac-classic':        { era:  0.30, culture:  0.55, energy: 0.25, finish: 'flat',    hand: 0.90 },
  'nes-rpg':            { era:  0.40, culture: -0.10, energy: 0.50, finish: 'flat',    hand: 0.80 },
  'terminal-hud':       { era:  0.75, culture:  0.40, energy: 0.40, finish: 'flat',    hand: 0.95 },
  'blueprint-tech':     { era:  0.25, culture:  0.50, energy: 0.30, finish: 'flat',    hand: 0.95 },
  'cyber-mech':         { era:  0.95, culture:  0.35, energy: 0.75, finish: 'glow',    hand: 0.95 },

  // Silicon Minimal & Whiteboard
  'bento-grid':         { era:  0.75, culture:  0.35, energy: 0.25, finish: 'flat',    hand: 0.92 },
  'carbon-frame':       { era:  0.70, culture:  0.40, energy: 0.35, finish: 'glow',    hand: 0.90 },
  'shadcn-mono':        { era:  0.65, culture:  0.35, energy: 0.15, finish: 'flat',    hand: 0.95 },
  'excalidraw-board':   { era:  0.10, culture:  0.30, energy: 0.25, finish: 'tactile', hand: 0.05 },

  // Precision Hardware & Transit
  'braun-rams':         { era:  0.00, culture:  0.75, energy: 0.20, finish: 'tactile', hand: 0.95 },
  'split-flap':         { era: -0.10, culture:  0.50, energy: 0.35, finish: 'tactile', hand: 0.90 },
  'metro-map':          { era:  0.15, culture:  0.20, energy: 0.35, finish: 'flat',    hand: 0.92 },
  'vhs-sleeve':         { era: -0.15, culture:  0.45, energy: 0.55, finish: 'tactile', hand: 0.75 },

  // Design History
  'swiss-grid':         { era:  0.00, culture:  0.65, energy: 0.25, finish: 'flat',    hand: 0.95 },
  'art-deco':           { era: -0.40, culture:  0.40, energy: 0.35, finish: 'tactile', hand: 0.85 },
  'constructivism':     { era: -0.35, culture:  0.55, energy: 0.70, finish: 'flat',    hand: 0.88 },
  'bauhaus-split':      { era: -0.20, culture:  0.60, energy: 0.45, finish: 'flat',    hand: 0.92 },
  'memphis-pop':        { era:  0.10, culture:  0.55, energy: 0.75, finish: 'flat',    hand: 0.55 },

  // Minimal Album & Eastern Wabi-Sabi
  'paper-peel':         { era: -0.55, culture:  0.00, energy: 0.20, finish: 'tactile', hand: 0.65 },
  'wabi-sabi':          { era: -0.75, culture: -0.90, energy: 0.10, finish: 'tactile', hand: 0.25 },
  'paper-cut':          { era: -0.25, culture: -0.30, energy: 0.25, finish: 'tactile', hand: 0.45 },
  'penguin-classic':    { era: -0.45, culture:  0.60, energy: 0.20, finish: 'tactile', hand: 0.75 },
  'minimal-typo':       { era:  0.15, culture:  0.15, energy: 0.20, finish: 'flat',    hand: 0.85 },
  'song-edition':       { era: -0.85, culture: -0.95, energy: 0.12, finish: 'tactile', hand: 0.30 },
  'shodo-scroll':       { era: -0.90, culture: -0.95, energy: 0.15, finish: 'tactile', hand: 0.15 },
  'woodblock-ukiyo':    { era: -0.80, culture: -0.90, energy: 0.30, finish: 'tactile', hand: 0.35 },

  // Cinema & Healing
  'ghibli-sky':         { era: -0.35, culture: -0.45, energy: 0.25, finish: 'tactile', hand: 0.20 },
  'wes-cinema':         { era: -0.40, culture:  0.65, energy: 0.30, finish: 'tactile', hand: 0.65 },
  'shan-shui':          { era: -0.85, culture: -0.95, energy: 0.20, finish: 'tactile', hand: 0.15 },
  'art-nouveau':        { era: -0.65, culture:  0.55, energy: 0.35, finish: 'tactile', hand: 0.30 },

  // Print Objects
  'boarding-pass':      { era:  0.10, culture:  0.40, energy: 0.30, finish: 'tactile', hand: 0.85 },
  'vinyl-sleeve':       { era: -0.30, culture:  0.45, energy: 0.35, finish: 'tactile', hand: 0.75 },
  'film-contact':       { era: -0.25, culture:  0.35, energy: 0.30, finish: 'tactile', hand: 0.80 },
  'receipt-slip':       { era:  0.00, culture:  0.20, energy: 0.30, finish: 'tactile', hand: 0.75 },
  'magazine-editorial': { era: -0.15, culture:  0.40, energy: 0.45, finish: 'tactile', hand: 0.80 },
  'polaroid-pin':       { era: -0.25, culture:  0.30, energy: 0.25, finish: 'tactile', hand: 0.40 },
  'tarot-arcana':       { era: -0.45, culture:  0.35, energy: 0.35, finish: 'tactile', hand: 0.82 },
  'periodic-tile':      { era:  0.15, culture:  0.45, energy: 0.35, finish: 'flat',    hand: 0.90 },

  // Pop Comic & Hazard
  'candy-tilt':         { era:  0.35, culture:  0.30, energy: 0.70, finish: 'flat',    hand: 0.70 },
  'manga-panel':        { era:  0.15, culture: -0.55, energy: 0.70, finish: 'flat',    hand: 0.50 },
  'hazard-tape':        { era:  0.35, culture:  0.45, energy: 0.80, finish: 'flat',    hand: 0.90 },
  'before-after-split': { era:  0.30, culture:  0.25, energy: 0.55, finish: 'flat',    hand: 0.88 },

  // Data, Neon & Celestial
  'data-spark':         { era:  0.55, culture:  0.35, energy: 0.40, finish: 'flat',    hand: 0.90 },
  'iso-blocks':         { era:  0.50, culture:  0.25, energy: 0.45, finish: 'flat',    hand: 0.88 },
  'hk-neon-sign':       { era:  0.25, culture: -0.55, energy: 0.80, finish: 'glow',    hand: 0.65 },
  'star-atlas':         { era: -0.55, culture:  0.25, energy: 0.25, finish: 'tactile', hand: 0.80 },
  'glyph-window':       { era:  0.45, culture:  0.15, energy: 0.45, finish: 'flat',    hand: 0.82 },
  // v2.1 Balanced G7 / G8 / G9 Additions
  'stencil-zine':       { era:  0.05, culture:  0.25, energy: 0.65, finish: 'tactile', hand: 0.55 },
  'prism-num-cut':      { era:  0.80, culture:  0.25, energy: 0.60, finish: 'glow',    hand: 0.92 },
  'ticker-wall':        { era:  0.40, culture:  0.25, energy: 0.72, finish: 'flat',    hand: 0.88 },
  'index-broadsheet':   { era: -0.25, culture:  0.30, energy: 0.35, finish: 'tactile', hand: 0.85 },
  'boarding-slip':      { era:  0.15, culture:  0.35, energy: 0.38, finish: 'tactile', hand: 0.86 },
  'apothecary-slip':    { era: -0.75, culture: -0.90, energy: 0.20, finish: 'tactile', hand: 0.45 },

  // v2.2 GitHub-Inspired Master Spatial Layouts (12)
  'mondrian-split':     { era: -0.20, culture:  0.55, energy: 0.50, finish: 'flat',    hand: 0.94 },
  'treemap-mosaic':     { era:  0.45, culture:  0.30, energy: 0.40, finish: 'flat',    hand: 0.92 },
  'orbit-radial':       { era:  0.40, culture:  0.20, energy: 0.45, finish: 'flat',    hand: 0.88 },
  'blob-portal':        { era:  0.25, culture:  0.10, energy: 0.48, finish: 'flat',    hand: 0.32 },
  'rotated-swiss':      { era:  0.15, culture:  0.60, energy: 0.65, finish: 'flat',    hand: 0.92 },
  'side-wing-90':       { era:  0.10, culture:  0.45, energy: 0.45, finish: 'flat',    hand: 0.90 },
  'swiss-quadrant':     { era: -0.10, culture:  0.65, energy: 0.55, finish: 'flat',    hand: 0.95 },
  'obi-book-band':      { era: -0.20, culture: -0.55, energy: 0.28, finish: 'tactile', hand: 0.72 },
  'ransom-collage':     { era:  0.10, culture:  0.25, energy: 0.78, finish: 'tactile', hand: 0.35 },
  'torn-wave-split':    { era:  0.05, culture:  0.15, energy: 0.68, finish: 'tactile', hand: 0.38 },
  'giant-bracket':      { era:  0.40, culture:  0.30, energy: 0.45, finish: 'flat',    hand: 0.94 },
  'newspaper-front':    { era: -0.55, culture:  0.45, energy: 0.32, finish: 'tactile', hand: 0.78 },

  // v2.2 Antigravity Signature Curated Layouts (20)
  'golden-spiral-cut':        { era: -0.10, culture:  0.35, energy: 0.38, finish: 'flat',    hand: 0.92 },
  'kinetic-type-matrix':      { era:  0.30, culture: -0.15, energy: 0.78, finish: 'flat',    hand: 0.85 },
  'louvre-arch-split':        { era: -0.45, culture:  0.50, energy: 0.30, finish: 'tactile', hand: 0.80 },
  'folder-tab-dossier':       { era: -0.25, culture:  0.35, energy: 0.38, finish: 'tactile', hand: 0.78 },
  'ticket-stub-diptych':      { era: -0.35, culture:  0.40, energy: 0.42, finish: 'tactile', hand: 0.82 },
  'crosshair-sniper-hud':     { era:  0.70, culture:  0.35, energy: 0.50, finish: 'flat',    hand: 0.95 },
  'vinyl-obi-corner':         { era: -0.20, culture: -0.45, energy: 0.40, finish: 'tactile', hand: 0.80 },
  'venn-clash-rings':         { era:  0.20, culture:  0.25, energy: 0.52, finish: 'flat',    hand: 0.88 },
  'ribbon-fold-banner':       { era:  0.05, culture:  0.20, energy: 0.62, finish: 'tactile', hand: 0.72 },
  'museum-plaque-wall':       { era: -0.15, culture:  0.15, energy: 0.20, finish: 'tactile', hand: 0.82 },
  'cassette-deck-window':     { era: -0.35, culture:  0.35, energy: 0.48, finish: 'tactile', hand: 0.82 },
  'stairs-terrace-steps':     { era:  0.15, culture:  0.25, energy: 0.60, finish: 'flat',    hand: 0.88 },
  'keyhole-monolith':         { era: -0.10, culture:  0.20, energy: 0.48, finish: 'flat',    hand: 0.86 },
  'price-tag-hang':           { era:  0.20, culture:  0.30, energy: 0.58, finish: 'tactile', hand: 0.75 },
  'mirror-reflection-split':  { era:  0.45, culture:  0.15, energy: 0.52, finish: 'flat',    hand: 0.90 },
  'postage-stamp-perforated': { era: -0.60, culture:  0.30, energy: 0.34, finish: 'tactile', hand: 0.68 },
  'accordion-spine-stripes':  { era: -0.15, culture:  0.15, energy: 0.45, finish: 'tactile', hand: 0.82 },
  'window-blinds-slice':      { era:  0.25, culture:  0.30, energy: 0.58, finish: 'flat',    hand: 0.90 },
  'seismograph-pulse-split':  { era:  0.60, culture:  0.30, energy: 0.65, finish: 'flat',    hand: 0.92 },
  'bookmark-ribbon-spine':    { era: -0.45, culture: -0.65, energy: 0.25, finish: 'tactile', hand: 0.65 },

  // v1.3.0 Atelier Editorial & Contemporary Gallery Layouts (18)
  'vogue-masthead-bleed':     { era: -0.15, culture:  0.45, energy: 0.45, finish: 'tactile', hand: 0.82 },
  'cinema-letterbox-sub':     { era: -0.30, culture:  0.20, energy: 0.35, finish: 'tactile', hand: 0.72 },
  'swiss-diagonal-slash':     { era:  0.15, culture:  0.60, energy: 0.68, finish: 'flat',    hand: 0.94 },
  'gallery-plinth-offset':    { era:  0.05, culture:  0.25, energy: 0.22, finish: 'tactile', hand: 0.85 },
  'polaroid-fan-stack':       { era: -0.25, culture:  0.30, energy: 0.45, finish: 'tactile', hand: 0.45 },
  'broadsheet-three-col':     { era: -0.35, culture:  0.45, energy: 0.35, finish: 'tactile', hand: 0.88 },
  'type-interlock-poster':    { era:  0.30, culture:  0.25, energy: 0.62, finish: 'flat',    hand: 0.90 },
  'kyoto-book-jacket':        { era: -0.50, culture: -0.80, energy: 0.22, finish: 'tactile', hand: 0.55 },
  'duotone-split-curtain':    { era:  0.10, culture:  0.30, energy: 0.55, finish: 'flat',    hand: 0.90 },
  'museum-catalog-index':     { era: -0.10, culture:  0.35, energy: 0.26, finish: 'tactile', hand: 0.92 },
  'horizon-sun-eclipse':      { era: -0.35, culture: -0.35, energy: 0.38, finish: 'tactile', hand: 0.68 },
  'sticker-bomb-zine':        { era:  0.25, culture:  0.25, energy: 0.74, finish: 'flat',    hand: 0.58 },
  'architect-elevation':      { era:  0.20, culture:  0.50, energy: 0.32, finish: 'flat',    hand: 0.96 },
  'kinetic-marquee-band':     { era:  0.40, culture:  0.30, energy: 0.72, finish: 'flat',    hand: 0.90 },
  'split-corner-l-frame':     { era:  0.15, culture:  0.40, energy: 0.48, finish: 'flat',    hand: 0.94 },
  'vintage-vinyl-gatefold':   { era: -0.40, culture:  0.40, energy: 0.40, finish: 'tactile', hand: 0.78 },
  'bento-metric-triptych':    { era:  0.65, culture:  0.35, energy: 0.38, finish: 'flat',    hand: 0.92 },
  'minimal-monolith-strip':   { era:  0.10, culture: -0.20, energy: 0.20, finish: 'flat',    hand: 0.90 },
};

/* =========================================================================
 * 2. Material Skin 5-Axis Tags (All 9 Skins)
 * ========================================================================= */
export const SKIN_HARMONY_TAGS = {
  'matte-clean':     { era:  0.00, culture:  0.00, energy: 0.05, finish: 'flat',    hand: 0.60 },
  'holo-foil':       { era:  0.80, culture:  0.20, energy: 0.85, finish: 'glow',    hand: 0.90 },
  'liquid-glass':    { era:  0.85, culture:  0.30, energy: 0.40, finish: 'glow',    hand: 0.95 },
  'riso-print':      { era: -0.35, culture:  0.00, energy: 0.35, finish: 'tactile', hand: 0.35 },
  'rough-sketch':    { era: -0.10, culture:  0.05, energy: 0.25, finish: 'tactile', hand: 0.08 },
  'crt-glitch':      { era:  0.65, culture:  0.00, energy: 0.55, finish: 'flat',    hand: 0.78 },
  'sunlit-blinds':   { era: -0.15, culture:  0.05, energy: 0.20, finish: 'tactile', hand: 0.55 },
  'clay-soft':       { era:  0.45, culture:  0.10, energy: 0.25, finish: 'tactile', hand: 0.55 },
  'aqua-watercolor': { era:  0.15, culture: -0.10, energy: 0.30, finish: 'tactile', hand: 0.30 },
};

/* =========================================================================
 * 3. Generative Art Layer 5-Axis Tags (All 55+ Built-in Layers + Fallback)
 * ========================================================================= */
export const ART_HARMONY_TAGS = {
  // Basic & Geometry
  'clean-none':         { era:  0.00, culture:  0.00, energy: 0.00, finish: 'flat',    hand: 0.55 },
  'paper-grain':        { era: -0.35, culture:  0.00, energy: 0.08, finish: 'tactile', hand: 0.45 },
  'pixel-grid':         { era:  0.45, culture:  0.20, energy: 0.15, finish: 'flat',    hand: 0.90 },
  'pop-halftone':       { era:  0.05, culture:  0.35, energy: 0.45, finish: 'flat',    hand: 0.65 },
  'topo-contours':      { era:  0.10, culture:  0.05, energy: 0.22, finish: 'flat',    hand: 0.55 },
  'speed-rays':         { era:  0.20, culture: -0.25, energy: 0.65, finish: 'flat',    hand: 0.65 },
  'bauhaus-shapes':     { era: -0.15, culture:  0.45, energy: 0.35, finish: 'flat',    hand: 0.90 },
  'origami-facets':     { era:  0.20, culture: -0.20, energy: 0.30, finish: 'flat',    hand: 0.85 },
  'sine-waves':         { era:  0.25, culture:  0.10, energy: 0.20, finish: 'flat',    hand: 0.75 },
  'orbital-rings':      { era:  0.25, culture:  0.15, energy: 0.25, finish: 'flat',    hand: 0.85 },
  'swiss-crosshair':    { era:  0.15, culture:  0.40, energy: 0.12, finish: 'flat',    hand: 0.95 },
  'hazard-stripes':     { era:  0.35, culture:  0.50, energy: 0.85, finish: 'flat',    hand: 0.95 },
  'moire-lines':        { era:  0.45, culture:  0.20, energy: 0.40, finish: 'flat',    hand: 0.92 },
  'mondrian-subdivide': { era: -0.15, culture:  0.50, energy: 0.30, finish: 'flat',    hand: 0.92 },
  'truchet-tiles':      { era:  0.15, culture:  0.10, energy: 0.28, finish: 'flat',    hand: 0.82 },
  'sound-bars':         { era:  0.55, culture:  0.25, energy: 0.40, finish: 'flat',    hand: 0.88 },

  // Modern Visual & Particles
  'perspective-grid':   { era:  0.65, culture:  0.40, energy: 0.50, finish: 'glow',    hand: 0.92 },
  'meteor-streaks':     { era:  0.70, culture:  0.20, energy: 0.50, finish: 'glow',    hand: 0.82 },
  'border-beam':        { era:  0.75, culture:  0.25, energy: 0.35, finish: 'glow',    hand: 0.92 },
  'vanta-net':          { era:  0.80, culture:  0.25, energy: 0.35, finish: 'glow',    hand: 0.92 },
  'confetti-burst':     { era:  0.25, culture:  0.30, energy: 0.60, finish: 'flat',    hand: 0.60 },
  'comic-sparkles':     { era:  0.20, culture: -0.15, energy: 0.55, finish: 'flat',    hand: 0.45 },
  'doodle-scribbles':   { era:  0.10, culture:  0.15, energy: 0.65, finish: 'flat',    hand: 0.05 },
  'risograph-blocks':   { era: -0.25, culture:  0.05, energy: 0.35, finish: 'tactile', hand: 0.40 },
  'dot-matrix':         { era:  0.25, culture:  0.15, energy: 0.14, finish: 'flat',    hand: 0.88 },
  'spotlight-cone':     { era:  0.30, culture:  0.20, energy: 0.35, finish: 'glow',    hand: 0.75 },
  'barcode-strip':      { era:  0.35, culture:  0.30, energy: 0.22, finish: 'flat',    hand: 0.92 },
  'corner-brackets':    { era:  0.50, culture:  0.25, energy: 0.15, finish: 'flat',    hand: 0.95 },
  'trianglify-mesh':    { era:  0.45, culture:  0.20, energy: 0.35, finish: 'flat',    hand: 0.85 },
  'flow-field':         { era:  0.25, culture:  0.00, energy: 0.28, finish: 'flat',    hand: 0.45 },
  'geo-hexagon':        { era:  0.50, culture:  0.20, energy: 0.25, finish: 'flat',    hand: 0.92 },
  'geo-chevron':        { era:  0.05, culture:  0.25, energy: 0.28, finish: 'flat',    hand: 0.85 },
  'bayer-dither':       { era:  0.40, culture:  0.25, energy: 0.30, finish: 'flat',    hand: 0.88 },
  'organic-blobs':      { era:  0.30, culture:  0.05, energy: 0.25, finish: 'flat',    hand: 0.30 },
  'grainy-mesh':        { era:  0.55, culture:  0.15, energy: 0.30, finish: 'glow',    hand: 0.65 },
  'dual-dither-wave':   { era:  0.35, culture:  0.10, energy: 0.32, finish: 'flat',    hand: 0.78 },

  // Nature, Eastern Craft & Math Physics
  'voronoi-glass':      { era:  0.20, culture:  0.15, energy: 0.35, finish: 'glow',    hand: 0.78 },
  'lsystem-branch':     { era: -0.45, culture: -0.45, energy: 0.18, finish: 'tactile', hand: 0.25 },
  'braille-ascii':      { era:  0.65, culture:  0.30, energy: 0.22, finish: 'flat',    hand: 0.94 },
  'lissajous-scope':    { era:  0.55, culture:  0.30, energy: 0.30, finish: 'glow',    hand: 0.90 },
  'crosshatch-etch':    { era: -0.55, culture:  0.30, energy: 0.22, finish: 'tactile', hand: 0.28 },
  'guilloche-lace':     { era: -0.45, culture:  0.35, energy: 0.25, finish: 'tactile', hand: 0.85 },
  'penrose-tiling':     { era:  0.25, culture:  0.20, energy: 0.30, finish: 'flat',    hand: 0.95 },
  'sashiko-seigaiha':   { era: -0.65, culture: -0.85, energy: 0.20, finish: 'tactile', hand: 0.45 },
  'sashiko-asanoha':    { era: -0.60, culture: -0.85, energy: 0.22, finish: 'tactile', hand: 0.55 },
  'kumiko-lattice':     { era: -0.60, culture: -0.85, energy: 0.22, finish: 'tactile', hand: 0.60 },
  'islamic-girih':      { era: -0.55, culture: -0.25, energy: 0.28, finish: 'tactile', hand: 0.85 },
  'chladni-resonance':  { era:  0.40, culture:  0.20, energy: 0.28, finish: 'flat',    hand: 0.85 },
  'phyllotaxis-spiral': { era:  0.00, culture:  0.00, energy: 0.22, finish: 'flat',    hand: 0.65 },
  'clifford-attractor': { era:  0.55, culture:  0.15, energy: 0.35, finish: 'glow',    hand: 0.72 },
  'wolfram-automata':   { era:  0.65, culture:  0.30, energy: 0.35, finish: 'flat',    hand: 0.95 },
  'circular-labyrinth': { era: -0.45, culture:  0.35, energy: 0.22, finish: 'tactile', hand: 0.80 },
  'ridgeline-waves':    { era:  0.15, culture:  0.30, energy: 0.32, finish: 'flat',    hand: 0.78 },
  'ghibli-clouds':      { era: -0.75, culture: -0.30, energy: 0.25, finish: 'flat',    hand: 0.25 },
  'shan-shui-mist':     { era: -0.80, culture: -0.90, energy: 0.16, finish: 'tactile', hand: 0.18 },
};

/* =========================================================================
 * 4. Font Personality 5-Axis Tags (All 6 Open-Source Fonts)
 * ========================================================================= */
export const FONT_HARMONY_TAGS = {
  'source-sans': { era:  0.10, culture:  0.05, energy: 0.10, finish: 'flat',    hand: 0.80 },
  'source-serif':{ era: -0.40, culture: -0.25, energy: 0.08, finish: 'tactile', hand: 0.55 },
  'smiley-sans': { era:  0.15, culture: -0.15, energy: 0.20, finish: 'flat',    hand: 0.55 },
  'lxgw-wenkai': { era: -0.45, culture: -0.65, energy: 0.08, finish: 'tactile', hand: 0.14 },
  'maple-mono':  { era:  0.40, culture:  0.15, energy: 0.12, finish: 'flat',    hand: 0.75 },
  'geist-mono':  { era:  0.55, culture:  0.30, energy: 0.12, finish: 'flat',    hand: 0.92 },
};

/* =========================================================================
 * 5. Palette Collection 5-Axis Tags (Dynamic OKLCH Refinement Included)
 * ========================================================================= */
export const COLLECTION_HARMONY_TAGS = {
  candy:       { era:  0.40, culture:  0.25, energy: 0.75, finish: 'glow',    hand: 0.65 },
  ghibli:      { era: -0.35, culture: -0.35, energy: 0.20, finish: 'flat',    hand: 0.35 },
  wes:         { era: -0.60, culture:  0.45, energy: 0.25, finish: 'tactile', hand: 0.12 },
  chinese:     { era: -0.65, culture: -0.90, energy: 0.15, finish: 'tactile', hand: 0.40 },
  wada:        { era: -0.45, culture: -0.85, energy: 0.15, finish: 'tactile', hand: 0.50 },
  geek:        { era:  0.70, culture:  0.20, energy: 0.35, finish: 'flat',    hand: 0.75 },
  poetic:      { era: -0.25, culture: -0.20, energy: 0.15, finish: 'tactile', hand: 0.45 },
  daisy:       { era:  0.30, culture:  0.20, energy: 0.35, finish: 'flat',    hand: 0.65 },
  opencolor:   { era:  0.20, culture:  0.20, energy: 0.20, finish: 'flat',    hand: 0.75 },
  nice:        { era:  0.05, culture:  0.10, energy: 0.30, finish: 'flat',    hand: 0.55 },
  poline:      { era:  0.35, culture:  0.10, energy: 0.35, finish: 'flat',    hand: 0.65 },
  hybrid:      { era:  0.10, culture:  0.05, energy: 0.25, finish: 'flat',    hand: 0.55 },
  inspiration: { era:  0.05, culture:  0.00, energy: 0.25, finish: 'flat',    hand: 0.55 },
  custom:      { era:  0.05, culture:  0.00, energy: 0.25, finish: 'flat',    hand: 0.55 },
};

const _palTagCache = new Map();
const _palTagWeak = new WeakMap();

function getPaletteHarmonyTag(palette) {
  const col = palette?.c || palette?.collection || 'custom';
  const hexes = Array.isArray(palette?.hex) ? palette.hex : null;
  if (hexes) {
    const byCol = _palTagWeak.get(hexes);
    if (byCol && byCol[col]) return byCol[col];
  }
  const cacheKey = `${col}|${hexes ? hexes.join(',') : ''}`;
  const hit = _palTagCache.get(cacheKey);
  if (hit) {
    if (hexes) {
      let byCol = _palTagWeak.get(hexes);
      if (!byCol) { byCol = Object.create(null); _palTagWeak.set(hexes, byCol); }
      byCol[col] = hit;
    }
    return hit;
  }

  const base = { ...(COLLECTION_HARMONY_TAGS[col] || COLLECTION_HARMONY_TAGS.custom) };
  if (!hexes || !hexes.length) return base;

  const oks = hexes.map((h) => hexToOklch(normalizeHex(h)));
  const avgL = oks.reduce((s, o) => s + o.L, 0) / oks.length;
  const avgC = oks.reduce((s, o) => s + o.C, 0) / oks.length;
  const maxC = Math.max(...oks.map((o) => o.C));
  const darkBg = oks[0].L < 0.35;

  // Pastel detection (e.g., Vaporwave pastel palettes: high lightness, gentle-medium chroma)
  const isPastel = avgL >= 0.70 && avgC >= 0.05 && avgC <= 0.16 && maxC <= 0.20;
  if (isPastel && (col === 'candy' || col === 'daisy' || col === 'nice' || col === 'poline' || col === 'ghibli')) {
    base.finish = 'flat';
    base.energy = Math.min(base.energy, 0.35);
    base.era = Math.max(0.05, Math.min(0.35, base.era));
  } else if (col === 'candy' && maxC > 0.18) {
    // High-neon / fluorescent candy
    base.finish = 'glow';
    base.energy = 0.85;
  }

  // Restrained 2-3 color palettes have quieter energy
  if (hexes.length <= 3 && avgC < 0.14) {
    base.energy = Math.min(base.energy, 0.18);
  }

  // Dark + neon palettes pull gently toward future tech without forcing culture clash
  if (darkBg && maxC > 0.15 && col !== 'chinese' && col !== 'wada') {
    base.era = Math.max(base.era, 0.65);
    base.culture = Math.min(0.2, Math.max(-0.2, base.culture));
  }

  if (_palTagCache.size > 4096) _palTagCache.clear();
  _palTagCache.set(cacheKey, base);
  if (hexes) {
    let byCol = _palTagWeak.get(hexes);
    if (!byCol) { byCol = Object.create(null); _palTagWeak.set(hexes, byCol); }
    byCol[col] = base;
  }
  return base;
}

/**
 * Evaluates Soft Aesthetic Harmony Prior H(g) for any ChooseLove genome.
 *
 * H(g) = -1.2 * max(0, conf - 1) - 1.0 * max(0, loud - 1.6) + 0.4 * I[conf === 1 && loud <= 1.6]
 */
export function evaluateHarmony(genome) {
  const archId = genome?.archetypeId;
  const archTag =
    ARCHETYPE_HARMONY_TAGS[archId] ||
    (isLayoutCatalogId(archId) ? getLayoutCatalogHarmonyTag(archId) : null) ||
    (isSynthArchetypeId(archId) ? getSynthHarmonyTag(archId) : null) ||
    { era: 0, culture: 0, energy: 0.3, finish: 'flat', hand: 0.6 };
  const palTag = getPaletteHarmonyTag(genome?.palette);

  let minEra = archTag.era < palTag.era ? archTag.era : palTag.era;
  let maxEra = archTag.era > palTag.era ? archTag.era : palTag.era;
  let minCul = archTag.culture < palTag.culture ? archTag.culture : palTag.culture;
  let maxCul = archTag.culture > palTag.culture ? archTag.culture : palTag.culture;
  let minHand = archTag.hand < palTag.hand ? archTag.hand : palTag.hand;
  let maxHand = archTag.hand > palTag.hand ? archTag.hand : palTag.hand;
  let hasTactile = archTag.finish === 'tactile' || palTag.finish === 'tactile';
  let hasGlow = archTag.finish === 'glow' || palTag.finish === 'glow';

  let skinEnergy = 0;
  const skinId = genome?.skinId;
  if (skinId && skinId !== 'matte-clean') {
    const rawSkin = SKIN_HARMONY_TAGS[skinId] || SKIN_HARMONY_TAGS['matte-clean'];
    const skinInt = genome?.skinIntensity ?? 0.72;
    skinEnergy = rawSkin.energy * (0.5 + 0.5 * skinInt);
    const fin = skinId === 'crt-glitch' && skinInt > 0.75 ? 'glow' : rawSkin.finish;
    if (rawSkin.era < minEra) minEra = rawSkin.era;
    if (rawSkin.era > maxEra) maxEra = rawSkin.era;
    if (rawSkin.culture < minCul) minCul = rawSkin.culture;
    if (rawSkin.culture > maxCul) maxCul = rawSkin.culture;
    if (rawSkin.hand < minHand) minHand = rawSkin.hand;
    if (rawSkin.hand > maxHand) maxHand = rawSkin.hand;
    if (fin === 'tactile') hasTactile = true;
    else if (fin === 'glow') hasGlow = true;
  }

  let artEnergy = 0;
  const artId = genome?.artLayerId;
  if (artId && artId !== 'clean-none') {
    const rawArt = ART_HARMONY_TAGS[artId];
    const era = rawArt ? rawArt.era : 0;
    const cul = rawArt ? rawArt.culture : 0;
    const hand = rawArt ? rawArt.hand : 0.6;
    const fin = rawArt ? rawArt.finish : 'flat';
    const artOp = genome?.artOpacity ?? 0.62;
    artEnergy = (rawArt ? rawArt.energy : 0.25) * (0.55 + 0.45 * artOp);
    if (era < minEra) minEra = era;
    if (era > maxEra) maxEra = era;
    if (cul < minCul) minCul = cul;
    if (cul > maxCul) maxCul = cul;
    if (hand < minHand) minHand = hand;
    if (hand > maxHand) maxHand = hand;
    if (fin === 'tactile') hasTactile = true;
    else if (fin === 'glow') hasGlow = true;
  }

  const fontId = genome?.fontId;
  if (fontId === 'lxgw-wenkai' || fontId === 'geist-mono') {
    const fontTag = FONT_HARMONY_TAGS[fontId];
    if (fontTag.era < minEra) minEra = fontTag.era;
    if (fontTag.era > maxEra) maxEra = fontTag.era;
    if (fontTag.culture < minCul) minCul = fontTag.culture;
    if (fontTag.culture > maxCul) maxCul = fontTag.culture;
    if (fontTag.hand < minHand) minHand = fontTag.hand;
    if (fontTag.hand > maxHand) maxHand = fontTag.hand;
    if (fontTag.finish === 'tactile') hasTactile = true;
    else if (fontTag.finish === 'glow') hasGlow = true;
  }

  const conflictAxes = [];
  if (maxEra - minEra > AXIS_TAU.era) conflictAxes.push('era');
  if (maxCul - minCul > AXIS_TAU.culture) conflictAxes.push('culture');
  if (maxHand - minHand > AXIS_TAU.hand) conflictAxes.push('hand');
  if (hasTactile && hasGlow) conflictAxes.push('finish');

  const conf = conflictAxes.length;
  const loud = archTag.energy + skinEnergy + artEnergy + palTag.energy;
  const isHighHybrid = conf === 1 && loud <= 1.6;
  const score =
    -1.2 * Math.max(0, conf - 1) -
    1.0 * Math.max(0, loud - 1.6) +
    (isHighHybrid ? 0.4 : 0);

  return {
    score: Math.round(score * 10000) / 10000,
    conf,
    conflictAxes,
    loud: Math.round(loud * 1000) / 1000,
    isHighHybrid,
    isClash: conf >= 2 || loud > 1.6,
  };
}

/**
 * Returns the acceptance probability exp(min(0, H(g)) / T) for rejection sampling.
 * In exploration (T = 0.35), Frankenstein clashes (H <= -1.2) have acceptance <= 3.2%.
 * On the hybridizer bench (T = 1.5), bold crossbreeds remain welcome while high-hybrids get boosted.
 */
export function harmonyAcceptProb(genome, temperature = 0.35) {
  if (!Number.isFinite(temperature) || temperature <= 0) return 1.0;
  const { score } = evaluateHarmony(genome);
  if (score >= 0) return 1.0;
  return Math.exp(score / temperature);
}
