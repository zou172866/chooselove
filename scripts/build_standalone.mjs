#!/usr/bin/env node
/**
 * ChooseLove Zero-Dependency Standalone Offline HTML Bundler (scripts/build_standalone.mjs)
 *
 * Bundles the entire ChooseLove engine (1,633 palettes + 44 archetypes + 55+ art layers +
 * 9 skins + 12D Bayesian evolution + Channel A analyzer + full interactive UI) into a single
 * self-contained `dist/chooselove-standalone.html` file!
 *
 * Non-technical creators with NO Node.js installed can double-click `chooselove-standalone.html`
 * directly on `file://` with zero ESM CORS restrictions and zero network access.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const OUT_HTML = path.join(DIST_DIR, 'chooselove-standalone.html');

// Topological module order (leaf dependencies first -> ui/app.mjs last)
const MODULE_PATHS = [
  'data/palettes_bundle.mjs',
  'core/color_engine.mjs',
  'core/grammars.mjs',
  'core/typography.mjs',
  'core/content_modes.mjs',
  'core/rough_riso.mjs',
  'core/swiss_grammar.mjs',
  'core/generative_art.mjs',
  'plugins/example_custom_art.mjs',
  'core/archetypes/shared.mjs',
  'core/layout_synthesizer.mjs',
  'core/harmony.mjs',
  'core/archetypes/tech_retro.mjs',
  'core/archetypes/editorial_art.mjs',
  'core/archetypes/pop_objects.mjs',
  'core/archetypes/layouts_master.mjs',
  'core/archetypes/layouts_signature.mjs',
  'core/archetypes/index.mjs',
  'core/cover_renderer.mjs',
  'core/genome.mjs',
  'core/evolution.mjs',
  'core/inspiration_analyzer.mjs',
  'ui/app.mjs',
];

/**
 * Lightweight deterministic ES Module -> CommonJS-in-memory converter for ChooseLove's clean ESM codebase.
 * Handles static imports (default, named, multi-line) and named/default exports without external deps.
 */
function transpileModuleToFactory(relPath, source) {
  const dir = path.posix.dirname(relPath);
  const resolveRel = (spec) => {
    const joined = path.posix.normalize(path.posix.join(dir, spec));
    return joined;
  };

  let code = source;

  // Replace static multi-line and single-line `import ... from '...'`
  code = code.replace(
    /^\s*import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"]\s*;?/gm,
    (_, clause, spec) => {
      const target = resolveRel(spec);
      const c = clause.trim();
      if (c.startsWith('{')) {
        // Named imports: { a, b as c }
        const bindings = c.replace(/^\{|\}$/g, '').trim().replace(/\bas\b/g, ':');
        return `const { ${bindings} } = __req(${JSON.stringify(target)});`;
      }
      if (c.startsWith('* as ')) {
        const alias = c.slice(5).trim();
        return `const ${alias} = __req(${JSON.stringify(target)});`;
      }
      if (c.includes('{')) {
        // Default + named
        const [defPart, namedPart] = c.split(',');
        const defName = defPart.trim();
        const bindings = namedPart.trim().replace(/^\{|\}$/g, '').trim().replace(/\bas\b/g, ':');
        return `const __m_${defName} = __req(${JSON.stringify(target)}); const ${defName} = __m_${defName}.default; const { ${bindings} } = __m_${defName};`;
      }
      // Default import
      return `const ${c} = __req(${JSON.stringify(target)}).default;`;
    }
  );

  // Collect exported symbols
  const exportedNames = [];

  // `export function name(` / `export async function name(`
  code = code.replace(/^\s*export\s+(async\s+)?function\s+([A-Za-z0-9_$]+)/gm, (_, asyncKw, name) => {
    exportedNames.push(name);
    return `${asyncKw || ''}function ${name}`;
  });

  // `export const|let|var name =`
  code = code.replace(/^\s*export\s+(const|let|var)\s+([A-Za-z0-9_$]+)/gm, (_, kind, name) => {
    exportedNames.push(name);
    return `${kind} ${name}`;
  });

  // `export { a, b as c };`
  code = code.replace(/^\s*export\s*\{([^}]+)\}\s*;?/gm, (_, inner) => {
    const assigns = inner
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((item) => {
        const parts = item.split(/\s+as\s+/);
        const local = parts[0].trim();
        const exp = (parts[1] || parts[0]).trim();
        return `__exp[${JSON.stringify(exp)}] = ${local};`;
      });
    return assigns.join(' ');
  });

  // `export default expr;`
  code = code.replace(/^\s*export\s+default\s+/gm, '__exp.default = ');

  const exportLines = exportedNames.map((n) => `__exp[${JSON.stringify(n)}] = ${n};`).join('\n');

  return `${JSON.stringify(relPath)}: function(__req, __exp) {\n${code}\n${exportLines}\n}`;
}

function main() {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const indexHtml = fs.readFileSync(path.join(ROOT, 'ui', 'index.html'), 'utf8');
  const stylesCss = fs.readFileSync(path.join(ROOT, 'ui', 'styles.css'), 'utf8');

  const moduleFactories = MODULE_PATHS.map((rel) => {
    const full = path.join(ROOT, rel);
    const src = fs.readFileSync(full, 'utf8');
    return transpileModuleToFactory(rel, src);
  });

  const bundleScript = `
(function() {
  window.__CHOOSELOVE_STANDALONE__ = true;
  const __mods = {
    ${moduleFactories.join(',\n')}
  };
  const __cache = {};
  function __req(id) {
    if (__cache[id]) return __cache[id];
    const fn = __mods[id];
    if (!fn) throw new Error('Standalone module not found: ' + id);
    const exp = {};
    __cache[id] = exp;
    fn(__req, exp);
    return exp;
  }
  // Register built-in example plugin automatically in standalone mode
  const genArt = __req('core/generative_art.mjs');
  const samplePlugin = __req('plugins/example_custom_art.mjs');
  if (samplePlugin?.artPlugin) genArt.registerArtPlugin(samplePlugin.artPlugin);
  // Boot UI
  __req('ui/app.mjs');
})();
`;

  // Safely escape `</script>` inside inlined script payload
  const safeScript = bundleScript.replace(/<\/script>/gi, '<\\/script>');

  const out = indexHtml
    .replace(/<link\s+rel="stylesheet"\s+href="\/ui\/styles\.css"\s*\/?>/i, `<style>\n${stylesCss}\n</style>`)
    .replace(/<script\s+type="module"\s+src="\/ui\/app\.mjs"><\/script>/i, `<script>\n${safeScript}\n</script>`);

  fs.writeFileSync(OUT_HTML, out, 'utf8');
  const kb = (fs.statSync(OUT_HTML).size / 1024).toFixed(1);
  console.log(`[ChooseLove] Standalone offline HTML built (${kb} KB) -> ${OUT_HTML}`);
}

main();
