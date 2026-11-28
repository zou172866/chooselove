#!/usr/bin/env node
/**
 * ChooseLove Zero-Dependency Local HTTP Server (server.mjs)
 *
 * Uses Node 24 native `node:http` & `node:fs` (zero node_modules):
 *  - Serves UI (`ui/`), Core ESM (`core/`), Offline Palettes (`data/`), Plugins (`plugins/`), Exports (`out/`)
 *  - Auto-discovers open-source fonts in `fonts/` (with Geist Mono bundled in-repo)
 *  - Persists multi-profile `--p` JSON files in `data/profiles/`
 *  - Scans any local inspiration folder safely via token-mapped read-only image endpoints (Channel A)
 *  - Triggers 4-size @2x lossless PNG + 180px thumbnail sheet export via `scripts/export_4sizes.mjs`
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { exportFourSizes } from './scripts/export_4sizes.mjs';
import { sanitizeCustomFontMeta } from './core/typography.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const PROFILES_DIR = path.join(ROOT, 'data', 'profiles');
const PLUGINS_DIR = path.join(ROOT, 'plugins');
const FONTS_DIR = path.join(ROOT, 'fonts');
const CUSTOM_FONTS_DIR = path.join(FONTS_DIR, 'custom');
const OUT_DIR = path.join(ROOT, 'out');
const BUILTIN_GEIST_FONT = path.join(FONTS_DIR, 'geist-mono-variable.woff2');

fs.mkdirSync(PROFILES_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

// In-memory read-only token map for Channel A local inspiration folders (prevents path traversal)
const inspirationTokens = new Map();

function isValidFontMagic(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 16) return false;
  const tag = buf.subarray(0, 4).toString('ascii');
  if (tag === 'wOF2' || tag === 'OTTO' || tag === 'true' || tag === 'ttcf') return true;
  if (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) return true;
  return false;
}

function safeFontFileName(rawName) {
  const base = path.basename(String(rawName || 'custom_font.woff2'));
  const ext = path.extname(base).toLowerCase();
  if (!['.woff2', '.ttf', '.otf'].includes(ext)) return null;
  const stem = base
    .slice(0, -ext.length)
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'brand_font';
  return `${stem}${ext}`;
}

function discoverFonts() {
  const list = [];
  if (fs.existsSync(FONTS_DIR)) {
    const matchers = [
      [/sourcehansans|notosanssc/i, 'Source Han Sans CN'],
      [/sourcehanserif|notoserifsc/i, 'Source Han Serif CN'],
      [/smileysans/i, 'Smiley Sans'],
      [/lxgwwenkai/i, 'LXGW WenKai'],
      [/maplemono/i, 'Maple Mono CN'],
      [/geist[-_ ]?mono/i, 'Geist Mono'],
    ];
    for (const f of fs.readdirSync(FONTS_DIR)) {
      const full = path.join(FONTS_DIR, f);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(f).toLowerCase();
      if (!['.woff2', '.ttf', '.otf'].includes(ext)) continue;
      const hit = matchers.find(([re]) => re.test(f));
      if (!hit) continue;
      list.push({
        family: hit[1],
        url: `/fonts/${encodeURIComponent(f)}`,
        format: ext === '.woff2' ? 'woff2' : ext === '.ttf' ? 'truetype' : 'opentype',
        weight: '100 900',
        isCustom: false,
      });
    }
  }
  if (fs.existsSync(CUSTOM_FONTS_DIR)) {
    for (const f of fs.readdirSync(CUSTOM_FONTS_DIR)) {
      const full = path.join(CUSTOM_FONTS_DIR, f);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(f).toLowerCase();
      if (!['.woff2', '.ttf', '.otf'].includes(ext)) continue;
      const meta = sanitizeCustomFontMeta(f);
      list.push({
        id: meta.id,
        family: meta.familyName,
        label: meta.label,
        fileName: f,
        url: `/fonts/custom/${encodeURIComponent(f)}`,
        format: meta.format,
        weight: '100 900',
        isCustom: true,
        persistent: true,
      });
    }
  }
  return list;
}

function discoverPlugins() {
  if (!fs.existsSync(PLUGINS_DIR)) return [];
  return fs
    .readdirSync(PLUGINS_DIR)
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => `/plugins/${encodeURIComponent(f)}`);
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req, limitBytes = 4 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > limitBytes) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function safeId(raw) {
  return String(raw || 'default').replace(/[^a-zA-Z0-9_\u4e00-\u9fa5-]/g, '_').slice(0, 64) || 'default';
}

function serveStaticFile(res, fullPath) {
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.woff2' ? 'public, max-age=86400' : 'no-cache',
  });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, 'http://127.0.0.1');
    const pathname = decodeURIComponent(urlObj.pathname);

    // 1. Health & Runtime Capabilities
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        mode: 'server',
        node: process.version,
        fonts: discoverFonts(),
        plugins: discoverPlugins(),
      });
    }

    // 2. Profile Persistence API (data/profiles/*.json)
    if (req.method === 'GET' && pathname === '/api/profiles') {
      const files = fs.readdirSync(PROFILES_DIR).filter((f) => f.endsWith('.json'));
      const profiles = [];
      for (const f of files) {
        try {
          profiles.push(JSON.parse(fs.readFileSync(path.join(PROFILES_DIR, f), 'utf8')));
        } catch {
          // ignore malformed file
        }
      }
      return sendJson(res, 200, { profiles });
    }

    if (req.method === 'POST' && pathname.startsWith('/api/profiles/')) {
      const id = safeId(pathname.slice('/api/profiles/'.length));
      const body = await readJsonBody(req);
      body.id = id;
      body.updatedAt = new Date().toISOString();
      fs.writeFileSync(path.join(PROFILES_DIR, `${id}.json`), JSON.stringify(body, null, 2), 'utf8');
      return sendJson(res, 200, { ok: true, id });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/profiles/')) {
      const id = safeId(pathname.slice('/api/profiles/'.length));
      const fp = path.join(PROFILES_DIR, `${id}.json`);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
      return sendJson(res, 200, { ok: true, id });
    }

    // 3. Channel A Local Inspiration Folder Scanner
    if (req.method === 'POST' && pathname === '/api/inspiration/scan') {
      const { dirPath } = await readJsonBody(req);
      if (!dirPath || typeof dirPath !== 'string' || !fs.existsSync(dirPath)) {
        return sendJson(res, 400, { error: '目录不存在，请检查本地路径' });
      }
      const stat = fs.statSync(dirPath);
      if (!stat.isDirectory()) {
        return sendJson(res, 400, { error: '路径不是文件夹' });
      }
      const allowedExt = new Set(['.png', '.jpg', '.jpeg', '.webp']);
      const entries = fs.readdirSync(dirPath).filter((f) => allowedExt.has(path.extname(f).toLowerCase())).slice(0, 120);
      const files = entries.map((name) => {
        const full = path.join(dirPath, name);
        const token = crypto.createHash('sha1').update(full).digest('hex').slice(0, 16);
        inspirationTokens.set(token, full);
        return {
          id: token,
          name,
          url: `/api/inspiration/file?token=${token}`,
        };
      });
      return sendJson(res, 200, { ok: true, count: files.length, files });
    }

    if (req.method === 'GET' && pathname === '/api/inspiration/file') {
      const token = urlObj.searchParams.get('token');
      const full = inspirationTokens.get(token);
      if (!full) {
        res.writeHead(404);
        res.end('Image token expired');
        return;
      }
      return serveStaticFile(res, full);
    }

    // 4. 4-Size @2x Lossless PNG + 180px Sheet Export API
    if (req.method === 'POST' && pathname === '/api/export-4sizes') {
      const { genome, copy, label } = await readJsonBody(req);
      if (!genome || !genome.archetypeId) {
        return sendJson(res, 400, { error: 'Missing genome payload' });
      }
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const folderName = `${stamp}_${safeId(genome.archetypeId)}`;
      const targetDir = path.join(OUT_DIR, folderName);
      const files = await exportFourSizes({
        genome,
        copy,
        outDir: targetDir,
        titlePrefix: label || genome.archetypeId,
      });
      return sendJson(res, 200, {
        ok: true,
        outDir: targetDir,
        folderName,
        files: files.map((f) => ({
          ...f,
          url: `/out/${encodeURIComponent(folderName)}/${encodeURIComponent(f.fileName)}`,
        })),
      });
    }

    // 4b. Custom Brand Font Hot-Drop Persistence API (fonts/custom/)
    if (req.method === 'GET' && pathname === '/api/fonts') {
      return sendJson(res, 200, { ok: true, fonts: discoverFonts() });
    }

    if (req.method === 'POST' && pathname === '/api/fonts/custom') {
      const { fileName, dataBase64, label } = await readJsonBody(req, 28 * 1024 * 1024);
      const safeName = safeFontFileName(fileName);
      if (!safeName) {
        return sendJson(res, 400, { error: '仅支持 .woff2 / .ttf / .otf 字体文件' });
      }
      if (!dataBase64 || typeof dataBase64 !== 'string') {
        return sendJson(res, 400, { error: '缺少字体文件内容' });
      }
      const cleanedB64 = dataBase64.includes(',') ? dataBase64.split(',').pop() : dataBase64;
      const buf = Buffer.from(cleanedB64, 'base64');
      if (buf.length < 16 || buf.length > 20 * 1024 * 1024) {
        return sendJson(res, 400, { error: '字体文件大小超出限制（最大 20 MB）' });
      }
      if (!isValidFontMagic(buf)) {
        return sendJson(res, 400, { error: '文件头不是有效的 WOFF2 / TrueType / OpenType 字体' });
      }
      fs.mkdirSync(CUSTOM_FONTS_DIR, { recursive: true });
      const targetPath = path.resolve(CUSTOM_FONTS_DIR, safeName);
      if (!targetPath.startsWith(CUSTOM_FONTS_DIR)) {
        return sendJson(res, 403, { error: '非法字体文件名' });
      }
      fs.writeFileSync(targetPath, buf);
      const meta = sanitizeCustomFontMeta(safeName, label);
      const font = {
        id: meta.id,
        family: meta.familyName,
        label: meta.label,
        fileName: safeName,
        url: `/fonts/custom/${encodeURIComponent(safeName)}`,
        format: meta.format,
        weight: '100 900',
        isCustom: true,
        persistent: true,
      };
      return sendJson(res, 200, { ok: true, font, fonts: discoverFonts() });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/fonts/custom/')) {
      const rawName = pathname.slice('/api/fonts/custom/'.length);
      const safeName = safeFontFileName(rawName);
      if (!safeName) {
        return sendJson(res, 400, { error: '非法字体文件名' });
      }
      const targetPath = path.resolve(CUSTOM_FONTS_DIR, safeName);
      if (!targetPath.startsWith(CUSTOM_FONTS_DIR)) {
        return sendJson(res, 403, { error: 'Forbidden' });
      }
      if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
      return sendJson(res, 200, { ok: true, fileName: safeName, fonts: discoverFonts() });
    }

    // 5. Compat Alias for Bundled Repo Geist Mono Font Route
    if (req.method === 'GET' && pathname === '/fonts/builtin-geist-mono.woff2') {
      return serveStaticFile(res, BUILTIN_GEIST_FONT);
    }

    // 6. Static Assets with Strict Root Jail
    let rel = pathname === '/' ? '/ui/index.html' : pathname;
    const resolved = path.resolve(ROOT, '.' + rel);
    if (!resolved.startsWith(ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    return serveStaticFile(res, resolved);
  } catch (err) {
    console.error('[ChooseLove Server Error]', err);
    sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

const portArg = process.argv.find((a) => a.startsWith('--port='));
const PORT = Number(portArg ? portArg.split('=')[1] : process.env.PORT || 4173);

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[ChooseLove] Local studio running at http://127.0.0.1:${PORT}`);
  console.log(`[ChooseLove] Profiles dir: ${PROFILES_DIR}`);
  console.log(`[ChooseLove] Plugins discovered: ${discoverPlugins().length}`);
});
