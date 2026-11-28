#!/usr/bin/env node
/**
 * ChooseLove Zero-Dependency Standalone Offline HTML Bundler (scripts/build_standalone.mjs)
 *
 * Bundles the entire ChooseLove engine (1,633 palettes + 87 archetypes + 55 art layers +
 * 9 skins + 12D Bayesian evolution + Channel A analyzer + full interactive UI) into a single
 * self-contained `dist/chooselove-standalone.html` file!
 *
 * Non-technical creators with NO Node.js installed can double-click `chooselove-standalone.html`
 * directly on `file://` with zero ESM CORS restrictions and zero network access.
 *
 * Includes a deterministic zero-dependency lexer minifier:
 *  - Normalizes all inputs/outputs to LF for byte-identical Windows/Linux CI builds
 *  - State-machine JS comment/whitespace stripper (preserves strings, nested templates, regexes & ASI)
 *  - Whitelist-only HTML/SVG markup template indentation compaction (strictly excludes `core/genome.mjs`)
 *  - State-machine CSS & HTML safe minifiers
 *  - Build-time `new Function(...)` syntax validation gate before writing `dist/`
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
  'core/layout_catalog.mjs',
  'core/layout_synthesizer.mjs',
  'core/harmony.mjs',
  'core/archetypes/tech_retro.mjs',
  'core/archetypes/editorial_art.mjs',
  'core/archetypes/pop_objects.mjs',
  'core/archetypes/layouts_master.mjs',
  'core/archetypes/layouts_signature.mjs',
  'core/archetypes/layouts_atelier.mjs',
  'core/archetypes/index.mjs',
  'core/cover_renderer.mjs',
  'core/genome.mjs',
  'core/evolution.mjs',
  'core/inspiration_analyzer.mjs',
  'ui/app.mjs',
];

// Whitelisted rendering modules whose HTML/SVG template literals can safely have tag-boundary
// indentation collapsed. `core/genome.mjs` (DESIGN.md & CSS Tokens) is explicitly excluded.
const MARKUP_COMPACT_MODULES = new Set([
  'core/content_modes.mjs',
  'core/rough_riso.mjs',
  'core/generative_art.mjs',
  'core/archetypes/shared.mjs',
  'core/layout_catalog.mjs',
  'core/layout_synthesizer.mjs',
  'core/archetypes/tech_retro.mjs',
  'core/archetypes/editorial_art.mjs',
  'core/archetypes/pop_objects.mjs',
  'core/archetypes/layouts_master.mjs',
  'core/archetypes/layouts_signature.mjs',
  'core/archetypes/layouts_atelier.mjs',
  'core/cover_renderer.mjs',
  'ui/app.mjs',
]);

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'in',
  'instanceof',
  'typeof',
  'void',
  'delete',
  'new',
  'of',
  'yield',
  'await',
  'else',
  'do',
  'export',
  'default',
]);

const CONDITIONAL_PAREN_KEYWORDS = new Set(['if', 'while', 'for', 'with']);

const BLOCK_OR_SVG_TAG_RE =
  />(?:\n[ \t]*)+<(?=\/?(?:div|section|article|header|footer|main|aside|nav|svg|g|defs|path|rect|circle|ellipse|line|polyline|polygon|clipPath|mask|pattern|filter|fe[A-Za-z]+|linearGradient|radialGradient|stop|style|table|thead|tbody|tr|td|th|ul|ol|li|p|h[1-6]|head|body|html|meta|link|title)\b)/g;

const HAS_HTML_TAG_RE = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:[\s/>]|$)/;
const HAS_PRE_TAG_RE = /<(?:pre|textarea)\b/i;

function normalizeLf(str) {
  return str.replace(/\r\n?/g, '\n');
}

function isIdentStart(ch) {
  const c = ch.charCodeAt(0);
  return (
    (c >= 65 && c <= 90) ||
    (c >= 97 && c <= 122) ||
    c === 95 ||
    c === 36 ||
    c > 127
  );
}

function isIdentPart(ch) {
  const c = ch.charCodeAt(0);
  return (
    (c >= 65 && c <= 90) ||
    (c >= 97 && c <= 122) ||
    (c >= 48 && c <= 57) ||
    c === 95 ||
    c === 36 ||
    c > 127
  );
}

function isDigit(ch) {
  const c = ch.charCodeAt(0);
  return c >= 48 && c <= 57;
}

function compactMarkupStaticText(text) {
  if (!text.includes('\n')) return text;
  let out = text.replace(BLOCK_OR_SVG_TAG_RE, '><');
  out = out.replace(/[ \t]*\n[ \t]+/g, ' ');
  out = out.replace(/>\n</g, '><');
  return out;
}

/**
 * State-machine JS comment & safe whitespace stripper (zero external dependencies).
 *
 * Guarantees:
 *  - Preserves single/double quoted strings, nested `${...}` template literals, and regex literals
 *  - Preserves newlines between statements so Automatic Semicolon Insertion (ASI) is never altered
 *  - Replaces multiline block comments with `\n` (preserving ASI line-terminator semantics)
 *  - When `compactMarkupTemplates` is true, collapses pure indentation newlines only inside
 *    HTML/SVG markup templates (skipping `<pre>`/`<textarea>` and non-markup templates)
 */
export function stripJsSafe(source, { compactMarkupTemplates = false } = {}) {
  const src = normalizeLf(source);
  const len = src.length;

  // Each active template literal maintains its own frame so nested `${ `...` }` works cleanly.
  const tplStack = [];
  const rootOut = [];

  const emit = (chunk) => {
    if (!chunk) return;
    if (tplStack.length > 0) {
      const top = tplStack[tplStack.length - 1];
      top.pieces[top.pieces.length - 1].value += chunk;
    } else {
      rootOut.push(chunk);
    }
  };

  // Tracks code whitespace buffer on the current code segment (flushed on token emission)
  let pendingSpace = false;
  let pendingNewline = false;
  let atLineStart = true;
  let lastCodeChar = '';
  let lastWord = '';
  let canStartRegex = true;
  const parenStack = [];

  // Save/restore code-level formatting state when switching in/out of template static text
  const resetLineWhitespaceState = () => {
    pendingSpace = false;
    pendingNewline = false;
    atLineStart = false;
  };

  const isWordOrNum = (c) => Boolean(c) && (isIdentPart(c) || isDigit(c));

  const flushCodeWhitespace = (nextChar) => {
    if (pendingNewline) {
      if (!atLineStart) {
        emit('\n');
        atLineStart = true;
        lastCodeChar = '\n';
      }
      pendingNewline = false;
      pendingSpace = false;
      return;
    }
    if (pendingSpace) {
      pendingSpace = false;
      if (atLineStart || !lastCodeChar) return;
      const mustKeepSpace =
        (isWordOrNum(lastCodeChar) && isWordOrNum(nextChar)) ||
        (lastCodeChar === '+' && nextChar === '+') ||
        (lastCodeChar === '-' && (nextChar === '-' || nextChar === '>')) ||
        (lastCodeChar === '/' && (nextChar === '/' || nextChar === '*')) ||
        (lastCodeChar === '<' && nextChar === '!') ||
        (lastCodeChar === '?' && nextChar === '.') ||
        (isDigit(lastCodeChar) && nextChar === '.') ||
        (isWordOrNum(lastCodeChar) && nextChar === '/' && canStartRegex);
      if (!mustKeepSpace) {
        return;
      }
      emit(' ');
      lastCodeChar = ' ';
    }
  };

  let i = 0;
  let inTemplateText = false;

  while (i < len) {
    if (inTemplateText) {
      const ch = src[i];
      if (ch === '\\' && i + 1 < len) {
        emit(src[i] + src[i + 1]);
        i += 2;
        continue;
      }
      if (ch === '`') {
        // Close current template literal frame
        const frame = tplStack.pop();
        let assembled = '`';
        const staticJoined = frame.pieces
          .filter((p) => p.type === 'text')
          .map((p) => p.value)
          .join('');
        const shouldCompact =
          compactMarkupTemplates &&
          HAS_HTML_TAG_RE.test(staticJoined) &&
          !HAS_PRE_TAG_RE.test(staticJoined);
        for (const p of frame.pieces) {
          if (p.type === 'text') {
            assembled += shouldCompact ? compactMarkupStaticText(p.value) : p.value;
          } else {
            assembled += '${' + p.value + '}';
          }
        }
        assembled += '`';

        inTemplateText = false;
        // Emit completed template literal into parent code sink
        emit(assembled);
        lastCodeChar = '`';
        lastWord = '';
        atLineStart = false;
        canStartRegex = false;
        i += 1;
        continue;
      }
      if (ch === '$' && src[i + 1] === '{') {
        const frame = tplStack[tplStack.length - 1];
        frame.braceDepth = 0;
        frame.pieces.push({ type: 'expr', value: '' });
        inTemplateText = false;
        pendingSpace = false;
        pendingNewline = false;
        atLineStart = true;
        lastCodeChar = '';
        lastWord = '';
        canStartRegex = true;
        i += 2;
        continue;
      }
      emit(ch);
      i += 1;
      continue;
    }

    // --- CODE MODE ---
    const ch = src[i];

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\f' || ch === '\v') {
      if (!atLineStart) pendingSpace = true;
      i += 1;
      continue;
    }
    if (ch === '\n') {
      pendingNewline = true;
      pendingSpace = false;
      i += 1;
      continue;
    }

    // Line comment `// ...`
    if (ch === '/' && src[i + 1] === '/') {
      i += 2;
      while (i < len && src[i] !== '\n') i += 1;
      // Leave `\n` to be handled on next iteration
      continue;
    }

    // Block comment `/* ... */`
    if (ch === '/' && src[i + 1] === '*') {
      let hasNewline = false;
      i += 2;
      while (i < len && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') hasNewline = true;
        i += 1;
      }
      i += 2; // consume */
      if (hasNewline) {
        pendingNewline = true;
        pendingSpace = false;
      } else if (!atLineStart) {
        pendingSpace = true;
      }
      continue;
    }

    // String literals `'...'` / `"..."`
    if (ch === "'" || ch === '"') {
      flushCodeWhitespace(ch);
      const quote = ch;
      let str = ch;
      i += 1;
      while (i < len) {
        const c = src[i];
        str += c;
        i += 1;
        if (c === '\\' && i < len) {
          str += src[i];
          i += 1;
        } else if (c === quote) {
          break;
        }
      }
      emit(str);
      lastCodeChar = quote;
      lastWord = '';
      atLineStart = false;
      canStartRegex = false;
      continue;
    }

    // Template literal start `` ` ``
    if (ch === '`') {
      flushCodeWhitespace(ch);
      tplStack.push({
        braceDepth: 0,
        pieces: [{ type: 'text', value: '' }],
      });
      inTemplateText = true;
      resetLineWhitespaceState();
      i += 1;
      continue;
    }

    // Regex literal `/.../[flags]` vs division `/`
    if (ch === '/' && canStartRegex) {
      flushCodeWhitespace(ch);
      let re = '/';
      i += 1;
      let inCharClass = false;
      while (i < len) {
        const c = src[i];
        re += c;
        i += 1;
        if (c === '\\' && i < len) {
          re += src[i];
          i += 1;
        } else if (c === '[') {
          inCharClass = true;
        } else if (c === ']') {
          inCharClass = false;
        } else if (c === '/' && !inCharClass) {
          break;
        }
      }
      while (i < len && /[a-zA-Z]/.test(src[i])) {
        re += src[i];
        i += 1;
      }
      emit(re);
      lastCodeChar = re[re.length - 1];
      lastWord = '';
      atLineStart = false;
      canStartRegex = false;
      continue;
    }

    // Identifiers & keywords
    if (isIdentStart(ch)) {
      const afterDot = lastCodeChar === '.';
      flushCodeWhitespace(ch);
      let start = i;
      i += 1;
      while (i < len && isIdentPart(src[i])) i += 1;
      const word = src.slice(start, i);
      emit(word);
      lastCodeChar = word[word.length - 1];
      lastWord = word;
      atLineStart = false;
      canStartRegex = !afterDot && REGEX_PRECEDING_KEYWORDS.has(word);
      continue;
    }

    // Numbers
    if (isDigit(ch) || (ch === '.' && i + 1 < len && isDigit(src[i + 1]))) {
      flushCodeWhitespace(ch);
      let start = i;
      i += 1;
      while (i < len && (isIdentPart(src[i]) || src[i] === '.')) {
        if ((src[i] === 'e' || src[i] === 'E') && (src[i + 1] === '+' || src[i + 1] === '-')) {
          i += 2;
        } else {
          i += 1;
        }
      }
      const num = src.slice(start, i);
      emit(num);
      lastCodeChar = num[num.length - 1];
      lastWord = '';
      atLineStart = false;
      canStartRegex = false;
      continue;
    }

    // Template expression brace tracking
    if (ch === '{') {
      flushCodeWhitespace(ch);
      if (tplStack.length > 0) {
        tplStack[tplStack.length - 1].braceDepth += 1;
      }
      emit('{');
      lastCodeChar = '{';
      lastWord = '';
      atLineStart = false;
      canStartRegex = true;
      i += 1;
      continue;
    }

    if (ch === '}') {
      if (tplStack.length > 0) {
        const frame = tplStack[tplStack.length - 1];
        if (frame.braceDepth === 0) {
          // Close `${...}` and return to template literal text
          frame.pieces.push({ type: 'text', value: '' });
          inTemplateText = true;
          pendingSpace = false;
          pendingNewline = false;
          atLineStart = false;
          lastCodeChar = '';
          lastWord = '';
          i += 1;
          continue;
        }
        frame.braceDepth -= 1;
      }
      flushCodeWhitespace(ch);
      emit('}');
      lastCodeChar = '}';
      lastWord = '';
      atLineStart = false;
      canStartRegex = true;
      i += 1;
      continue;
    }

    // Parentheses tracking for `if (...) /re/`
    if (ch === '(') {
      flushCodeWhitespace(ch);
      parenStack.push(CONDITIONAL_PAREN_KEYWORDS.has(lastWord) ? 'cond' : 'expr');
      emit('(');
      lastCodeChar = '(';
      lastWord = '';
      atLineStart = false;
      canStartRegex = true;
      i += 1;
      continue;
    }

    if (ch === ')') {
      flushCodeWhitespace(ch);
      const kind = parenStack.pop();
      emit(')');
      lastCodeChar = ')';
      lastWord = '';
      atLineStart = false;
      canStartRegex = kind === 'cond';
      i += 1;
      continue;
    }

    // Increment / decrement operators (`++` / `--`)
    if ((ch === '+' && src[i + 1] === '+') || (ch === '-' && src[i + 1] === '-')) {
      // Never glue `+` + `++` or `-` + `--`
      if (pendingSpace && (lastCodeChar === ch)) {
        emit(' ');
        pendingSpace = false;
      }
      flushCodeWhitespace(ch);
      emit(ch + ch);
      lastCodeChar = ch;
      lastWord = '';
      atLineStart = false;
      canStartRegex = false;
      i += 2;
      continue;
    }

    // Arrow `=>`
    if (ch === '=' && src[i + 1] === '>') {
      flushCodeWhitespace(ch);
      emit('=>');
      lastCodeChar = '>';
      lastWord = '';
      atLineStart = false;
      canStartRegex = true;
      i += 2;
      continue;
    }

    // Other single-char punctuators / operators
    if ((ch === '+' || ch === '-') && pendingSpace && lastCodeChar === ch) {
      // Preserve space in `a + +b` or `a - -b`
      emit(' ');
      pendingSpace = false;
      lastCodeChar = ' ';
    }
    flushCodeWhitespace(ch);
    emit(ch);
    lastCodeChar = ch;
    lastWord = '';
    atLineStart = false;
    canStartRegex = ch !== ']' && ch !== '.';
    i += 1;
  }

  return rootOut.join('').trim();
}

/**
 * State-machine CSS safe minifier:
 *  - Preserves quoted strings verbatim
 *  - Strips `/* ... *\/` comments
 *  - Collapses whitespace while keeping `calc()` `+`/`-` spaces, `@media (` spaces, and descendant selectors intact
 */
export function minifyCssSafe(css) {
  const src = normalizeLf(css);
  const len = src.length;
  const tokens = [];
  let i = 0;

  while (i < len) {
    const ch = src[i];
    // Preserve strings verbatim
    if (ch === '"' || ch === "'") {
      const q = ch;
      let str = ch;
      i += 1;
      while (i < len) {
        const c = src[i];
        str += c;
        i += 1;
        if (c === '\\' && i < len) {
          str += src[i];
          i += 1;
        } else if (c === q) {
          break;
        }
      }
      tokens.push({ type: 'str', value: str });
      continue;
    }
    // Strip block comments
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < len && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 2;
      tokens.push({ type: 'ws', value: ' ' });
      continue;
    }
    // Collapse whitespace runs
    if (/\s/.test(ch)) {
      while (i < len && /\s/.test(src[i])) i += 1;
      tokens.push({ type: 'ws', value: ' ' });
      continue;
    }
    // Single punctuator or text run
    let start = i;
    i += 1;
    while (
      i < len &&
      !/\s/.test(src[i]) &&
      src[i] !== '"' &&
      src[i] !== "'" &&
      !(src[i] === '/' && src[i + 1] === '*')
    ) {
      i += 1;
    }
    tokens.push({ type: 'code', value: src.slice(start, i) });
  }

  // Merge adjacent whitespace and trim safe spaces around `{`, `}`, `;`, `,` and after `:`
  let out = '';
  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx];
    if (tok.type === 'str') {
      out += tok.value;
      continue;
    }
    if (tok.type === 'ws') {
      if (!out) continue;
      const prev = out[out.length - 1];
      let nextIdx = idx + 1;
      while (nextIdx < tokens.length && tokens[nextIdx].type === 'ws') nextIdx++;
      if (nextIdx >= tokens.length) continue;
      const next = tokens[nextIdx].value[0];
      if (
        prev === ' ' ||
        prev === '{' ||
        prev === '}' ||
        prev === ';' ||
        prev === ',' ||
        prev === ':' ||
        next === '{' ||
        next === '}' ||
        next === ';' ||
        next === ','
      ) {
        continue;
      }
      out += ' ';
      continue;
    }
    // Clean internal whitespace around `;}` inside code tokens if any
    out += tok.value;
  }

  // Safe pass outside strings: remove trailing `;` directly before `}`
  // Re-scan cleanly so strings containing `;}` are never altered.
  let finalOut = '';
  let j = 0;
  while (j < out.length) {
    const c = out[j];
    if (c === '"' || c === "'") {
      const q = c;
      finalOut += c;
      j += 1;
      while (j < out.length) {
        const sc = out[j];
        finalOut += sc;
        j += 1;
        if (sc === '\\' && j < out.length) {
          finalOut += out[j];
          j += 1;
        } else if (sc === q) {
          break;
        }
      }
      continue;
    }
    if (c === ';' && out[j + 1] === '}') {
      j += 1;
      continue;
    }
    finalOut += c;
    j += 1;
  }
  return finalOut.trim();
}

/**
 * Safe HTML shell minifier (strips HTML comments and pure line indentation outside
 * `<pre>`, `<textarea>`, `<script>`, and `<style>`).
 */
export function minifyHtmlSafe(html) {
  const src = normalizeLf(html);
  // Split around preserved raw-text tags so their internals are untouched
  const parts = src.split(/(<(?:pre|textarea|script|style)\b[\s\S]*?<\/(?:pre|textarea|script|style)>)/gi);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // preserved tag block
      const noComments = part.replace(/<!--[\s\S]*?-->/g, '');
      return noComments
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join('\n');
    })
    .filter(Boolean)
    .join('\n');
}

/**
 * Lightweight deterministic ES Module -> CommonJS-in-memory converter for ChooseLove's clean ESM codebase.
 * Handles static imports (default, named, multi-line) and named/default exports without external deps.
 */
export function transpileModuleToFactory(relPath, source, { minify = true } = {}) {
  const dir = path.posix.dirname(relPath);
  const resolveRel = (spec) => path.posix.normalize(path.posix.join(dir, spec));

  let code = normalizeLf(source);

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

  if (minify) {
    code = stripJsSafe(code, {
      compactMarkupTemplates: MARKUP_COMPACT_MODULES.has(relPath),
    });
  }

  const exportLines = exportedNames.map((n) => `__exp[${JSON.stringify(n)}]=${n};`).join('');

  return `${JSON.stringify(relPath)}:function(__req,__exp){\n${code}\n${exportLines}\n}`;
}

export function buildStandalone() {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const rawHtml = normalizeLf(fs.readFileSync(path.join(ROOT, 'ui', 'index.html'), 'utf8'));
  const rawCss = normalizeLf(fs.readFileSync(path.join(ROOT, 'ui', 'styles.css'), 'utf8'));

  let rawTotalBytes = Buffer.byteLength(rawHtml, 'utf8') + Buffer.byteLength(rawCss, 'utf8');

  const moduleFactories = MODULE_PATHS.map((rel) => {
    const full = path.join(ROOT, rel);
    const src = normalizeLf(fs.readFileSync(full, 'utf8'));
    rawTotalBytes += Buffer.byteLength(src, 'utf8');
    return transpileModuleToFactory(rel, src, { minify: true });
  });

  const minHtml = minifyHtmlSafe(rawHtml);
  const minCss = minifyCssSafe(rawCss);

  const bundleScript = `(function(){
window.__CHOOSELOVE_STANDALONE__=true;
const __mods={
${moduleFactories.join(',\n')}
};
const __cache={};
function __req(id){
if(__cache[id])return __cache[id];
const fn=__mods[id];
if(!fn)throw new Error('Standalone module not found: '+id);
const exp={};
__cache[id]=exp;
fn(__req,exp);
return exp;
}
const genArt=__req('core/generative_art.mjs');
const samplePlugin=__req('plugins/example_custom_art.mjs');
if(samplePlugin?.artPlugin)genArt.registerArtPlugin(samplePlugin.artPlugin);
__req('ui/app.mjs');
})();`;

  // Compile-check the bundled script before emitting (catches any lexer/syntax regression immediately)
  try {
    // eslint-disable-next-line no-new-func
    new Function(bundleScript);
  } catch (err) {
    throw new Error(`Standalone bundle syntax verification failed: ${err.message}`);
  }

  // Safely escape `</script>` inside inlined script payload and use callback replacers to avoid `$&` corruption
  const safeScript = bundleScript.replace(/<\/script>/gi, '<\\/script>');
  const safeCss = minCss.replace(/<\/style>/gi, '<\\/style>');

  const out =
    minHtml
      .replace(/<link\s+rel="stylesheet"\s+href="\/ui\/styles\.css"\s*\/?>/i, () => `<style>${safeCss}</style>`)
      .replace(/<script\s+type="module"\s+src="\/ui\/app\.mjs"><\/script>/i, () => `<script>\n${safeScript}\n</script>`) +
    '\n';

  fs.writeFileSync(OUT_HTML, out, 'utf8');
  const outBytes = fs.statSync(OUT_HTML).size;
  const savedPct = (((rawTotalBytes - outBytes) / rawTotalBytes) * 100).toFixed(1);
  console.log(
    `[ChooseLove] Standalone offline HTML built (${(outBytes / 1024).toFixed(1)} KB, ${outBytes} B; raw ${(rawTotalBytes / 1024).toFixed(1)} KB, -${savedPct}%) -> ${OUT_HTML}`
  );
  return { outPath: OUT_HTML, outBytes, rawTotalBytes };
}

const thisFile = path.resolve(fileURLToPath(import.meta.url));
const invokedFile = process.argv[1] ? path.resolve(process.argv[1]) : '';
const isDirectRun =
  Boolean(invokedFile) &&
  (process.platform === 'win32'
    ? thisFile.toLowerCase() === invokedFile.toLowerCase()
    : thisFile === invokedFile);

if (isDirectRun) {
  buildStandalone();
}
