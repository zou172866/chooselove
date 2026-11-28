#!/usr/bin/env node
/**
 * ChooseLove Zero-Dependency Open-Source CJK Font Downloader (scripts/download_fonts.mjs)
 *
 * Downloads the 5 optional SIL OFL 1.1 CJK font families into `fonts/` so cloned repos
 * immediately render authentic Chinese typography without falling back to system fonts:
 *   1. Source Han Sans CN / Noto Sans SC  (source-sans)
 *   2. Source Han Serif CN / Noto Serif SC (source-serif)
 *   3. Smiley Sans / 得意黑               (smiley-sans)
 *   4. LXGW WenKai / 霞鹜文楷             (lxgw-wenkai)
 *   5. Maple Mono CN                      (maple-mono)
 *
 * Usage:
 *   npm run setup-fonts                   # Download all missing fonts
 *   npm run setup-fonts -- --list         # Inspect install status without downloading
 *   npm run setup-fonts -- --dry-run      # Preview planned downloads without network I/O
 *   npm run setup-fonts -- --only source-sans,smiley-sans
 *   npm run setup-fonts -- --force        # Re-download even if already installed
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FONTS_DIR = path.join(ROOT, 'fonts');

export const FONT_CATALOG = [
  {
    id: 'source-sans',
    family: 'Source Han Sans CN',
    label: '思源黑体 / Noto Sans SC',
    license: 'SIL OFL 1.1',
    repo: 'adobe-fonts/source-han-sans',
    matchRegex: /sourcehansans|notosanssc/i,
    targetFile: 'SourceHanSansCN-Bold.otf',
    sources: [
      {
        kind: 'raw',
        url: 'https://github.com/adobe-fonts/source-han-sans/raw/release/SubsetOTF/CN/SourceHanSansCN-Bold.otf',
      },
      {
        kind: 'raw',
        url: 'https://cdn.jsdelivr.net/gh/adobe-fonts/source-han-sans@release/SubsetOTF/CN/SourceHanSansCN-Bold.otf',
      },
      {
        kind: 'raw',
        targetOverride: 'NotoSansSC-Variable.ttf',
        url: 'https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf',
      },
    ],
  },
  {
    id: 'source-serif',
    family: 'Source Han Serif CN',
    label: '思源宋体 / Noto Serif SC',
    license: 'SIL OFL 1.1',
    repo: 'adobe-fonts/source-han-serif',
    matchRegex: /sourcehanserif|notoserifsc/i,
    targetFile: 'SourceHanSerifCN-Bold.otf',
    sources: [
      {
        kind: 'raw',
        url: 'https://github.com/adobe-fonts/source-han-serif/raw/release/SubsetOTF/CN/SourceHanSerifCN-Bold.otf',
      },
      {
        kind: 'raw',
        url: 'https://cdn.jsdelivr.net/gh/adobe-fonts/source-han-serif@release/SubsetOTF/CN/SourceHanSerifCN-Bold.otf',
      },
      {
        kind: 'raw',
        targetOverride: 'NotoSerifSC-Variable.ttf',
        url: 'https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf',
      },
    ],
  },
  {
    id: 'smiley-sans',
    family: 'Smiley Sans',
    label: '得意黑 (Smiley Sans)',
    license: 'SIL OFL 1.1',
    repo: 'atelier-anchor/smiley-sans',
    matchRegex: /smileysans/i,
    targetFile: 'SmileySans-Oblique.ttf',
    sources: [
      {
        kind: 'zip',
        url: 'https://github.com/atelier-anchor/smiley-sans/releases/download/v2.0.1/smiley-sans-v2.0.1.zip',
        zipEntryMatch: /SmileySans-Oblique\.ttf$/i,
      },
      {
        kind: 'raw',
        url: 'https://cdn.jsdelivr.net/gh/deepin-community/fonts-smiley-sans@master/SmileySans-Oblique.ttf',
      },
      {
        kind: 'github-release-zip',
        repo: 'atelier-anchor/smiley-sans',
        assetMatch: /smiley-sans.*\.zip$/i,
        zipEntryMatch: /SmileySans-Oblique\.(ttf|otf)$/i,
      },
    ],
  },
  {
    id: 'lxgw-wenkai',
    family: 'LXGW WenKai',
    label: '霞鹜文楷 (LXGW WenKai)',
    license: 'SIL OFL 1.1',
    repo: 'lxgw/LxgwWenKai',
    matchRegex: /lxgwwenkai/i,
    targetFile: 'LXGWWenKai-Bold.ttf',
    sources: [
      {
        kind: 'raw',
        url: 'https://github.com/lxgw/LxgwWenKai/releases/download/v1.510/LXGWWenKai-Medium.ttf',
        targetOverride: 'LXGWWenKai-Medium.ttf',
      },
      {
        kind: 'raw',
        url: 'https://cdn.jsdelivr.net/gh/lxgw/LxgwWenKai@main/fonts/TTF/LXGWWenKai-Regular.ttf',
        targetOverride: 'LXGWWenKai-Regular.ttf',
      },
      {
        kind: 'github-release-zip',
        repo: 'lxgw/LxgwWenKai',
        assetMatch: /lxgw-wenkai.*\.zip$/i,
        zipEntryMatch: /LXGWWenKai-(Bold|Medium|Regular)\.ttf$/i,
      },
    ],
  },
  {
    id: 'maple-mono',
    family: 'Maple Mono CN',
    label: 'Maple Mono CN',
    license: 'SIL OFL 1.1',
    repo: 'subframe7536/maple-font',
    matchRegex: /maplemono/i,
    targetFile: 'MapleMono-CN-Bold.ttf',
    sources: [
      {
        kind: 'zip',
        url: 'https://github.com/subframe7536/maple-font/releases/latest/download/MapleMono-CN.zip',
        zipEntryMatch: /MapleMono-CN-(Bold|SemiBold|Medium|Regular)\.ttf$/i,
      },
      {
        kind: 'github-release-zip',
        repo: 'subframe7536/maple-font',
        assetMatch: /MapleMono-CN\.zip$/i,
        zipEntryMatch: /MapleMono-CN-(Bold|SemiBold|Medium|Regular)\.ttf$/i,
      },
    ],
  },
];

export function isValidFontMagic(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 16) return false;
  const tag = buf.subarray(0, 4).toString('ascii');
  if (tag === 'wOF2' || tag === 'OTTO' || tag === 'true' || tag === 'ttcf') return true;
  if (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) return true;
  return false;
}

/**
 * Pure zero-dependency ZIP single-entry extractor using Node's built-in `node:zlib`.
 * Reads the End of Central Directory (EOCD) + Central Directory entries and inflates
 * the first entry matching `entryRegex` (Stored method 0 or Deflate method 8).
 */
export function extractFontFromZip(zipBuf, entryRegex) {
  if (!Buffer.isBuffer(zipBuf) || zipBuf.length < 22) {
    throw new Error('Invalid ZIP buffer');
  }
  // Locate End of Central Directory signature 0x06054b50 from tail
  const minPos = Math.max(0, zipBuf.length - 65557);
  let eocdOffset = -1;
  for (let i = zipBuf.length - 22; i >= minPos; i--) {
    if (zipBuf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('ZIP End-of-Central-Directory record not found');

  const totalEntries = zipBuf.readUInt16LE(eocdOffset + 10);
  const cdOffset = zipBuf.readUInt32LE(eocdOffset + 16);

  let pos = cdOffset;
  let fallbackMatch = null;
  for (let i = 0; i < totalEntries && pos + 46 <= zipBuf.length; i++) {
    if (zipBuf.readUInt32LE(pos) !== 0x02014b50) break;
    const method = zipBuf.readUInt16LE(pos + 10);
    const compSize = zipBuf.readUInt32LE(pos + 20);
    const nameLen = zipBuf.readUInt16LE(pos + 28);
    const extraLen = zipBuf.readUInt16LE(pos + 30);
    const commentLen = zipBuf.readUInt16LE(pos + 32);
    const localHeaderOffset = zipBuf.readUInt32LE(pos + 42);
    const name = zipBuf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');
    pos += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith('/') || name.includes('__MACOSX')) continue;
    const isHit = entryRegex.test(name);
    const isAnyFont = /\.(ttf|otf|woff2)$/i.test(name);
    if (!isHit && (!isAnyFont || fallbackMatch)) continue;

    if (localHeaderOffset + 30 > zipBuf.length || zipBuf.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      continue;
    }
    const lhNameLen = zipBuf.readUInt16LE(localHeaderOffset + 26);
    const lhExtraLen = zipBuf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressed = zipBuf.subarray(dataStart, dataStart + compSize);

    let data;
    if (method === 0) data = Buffer.from(compressed);
    else if (method === 8) data = zlib.inflateRawSync(compressed);
    else continue;

    const record = { entryName: path.basename(name), data };
    if (isHit) return record;
    fallbackMatch = record;
  }

  if (fallbackMatch) return fallbackMatch;
  throw new Error(`No matching font entry found in ZIP archive (${entryRegex})`);
}

export function listFontInstallStatus(fontsDir = FONTS_DIR) {
  const files = fs.existsSync(fontsDir)
    ? fs.readdirSync(fontsDir).filter((f) => {
        const full = path.join(fontsDir, f);
        return fs.statSync(full).isFile() && /\.(woff2|ttf|otf)$/i.test(f);
      })
    : [];

  return FONT_CATALOG.map((item) => {
    const matchedFile = files.find((f) => item.matchRegex.test(f)) || null;
    return {
      ...item,
      installed: Boolean(matchedFile),
      matchedFile,
    };
  });
}

async function fetchBufferWithTimeout(url, timeoutMs = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'ChooseLove-FontSetup/1.2.0',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  } finally {
    clearTimeout(timer);
  }
}

async function resolveGithubReleaseAssetUrl(repo, assetMatch) {
  const apiUrl = `https://api.github.com/repos/${repo}/releases/latest`;
  const buf = await fetchBufferWithTimeout(apiUrl, 20000);
  const release = JSON.parse(buf.toString('utf8'));
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const hit = assets.find((a) => assetMatch.test(a.name || ''));
  if (!hit?.browser_download_url) {
    throw new Error(`No asset matching ${assetMatch} in ${repo} latest release`);
  }
  return hit.browser_download_url;
}

async function downloadFontItem(item, { fontsDir = FONTS_DIR, dryRun = false } = {}) {
  if (dryRun) {
    return {
      id: item.id,
      status: 'dry-run',
      targetFile: item.targetFile,
      primaryUrl: item.sources[0]?.url || `github-release:${item.repo}`,
    };
  }

  fs.mkdirSync(fontsDir, { recursive: true });
  const errors = [];

  for (const src of item.sources) {
    try {
      let url = src.url;
      if (src.kind === 'github-release-zip') {
        url = await resolveGithubReleaseAssetUrl(src.repo, src.assetMatch);
      }
      const rawBuf = await fetchBufferWithTimeout(url, 90000);
      let fontBuf = rawBuf;
      let targetName = src.targetOverride || item.targetFile;

      const isZip = rawBuf.length >= 4 && rawBuf[0] === 0x50 && rawBuf[1] === 0x4b && rawBuf[2] === 0x03 && rawBuf[3] === 0x04;
      if (src.kind === 'zip' || src.kind === 'github-release-zip' || isZip) {
        const extracted = extractFontFromZip(rawBuf, src.zipEntryMatch || /\.(ttf|otf|woff2)$/i);
        fontBuf = extracted.data;
        if (item.matchRegex.test(extracted.entryName)) {
          targetName = extracted.entryName;
        }
      }

      if (!isValidFontMagic(fontBuf)) {
        throw new Error(`Downloaded payload failed font magic-byte check (${url})`);
      }

      const finalPath = path.join(fontsDir, targetName);
      const partPath = `${finalPath}.part`;
      fs.writeFileSync(partPath, fontBuf);
      fs.renameSync(partPath, finalPath);

      return {
        id: item.id,
        status: 'downloaded',
        targetFile: targetName,
        bytes: fontBuf.length,
        sourceUrl: url,
      };
    } catch (err) {
      errors.push(`${src.url || src.repo}: ${err.message}`);
    }
  }

  throw new Error(`All mirrors failed for ${item.id}:\n  - ${errors.join('\n  - ')}`);
}

export async function runFontSetup(argv = [], { fontsDir = FONTS_DIR, logger = console } = {}) {
  const listOnly = argv.includes('--list');
  const dryRun = argv.includes('--dry-run');
  const force = argv.includes('--force');
  const onlyIdx = argv.indexOf('--only');
  const onlySet =
    onlyIdx >= 0 && argv[onlyIdx + 1]
      ? new Set(
          argv[onlyIdx + 1]
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      : null;

  const statuses = listFontInstallStatus(fontsDir);
  const selected = onlySet ? statuses.filter((s) => onlySet.has(s.id)) : statuses;

  if (listOnly) {
    logger.log(`[ChooseLove Fonts] Directory: ${fontsDir}`);
    for (const s of selected) {
      const flag = s.installed ? `INSTALLED (${s.matchedFile})` : 'MISSING';
      logger.log(`  - ${s.id.padEnd(13)} | ${flag.padEnd(36)} | ${s.license} | ${s.repo}`);
    }
    return { mode: 'list', items: selected };
  }

  const results = [];
  for (const item of selected) {
    if (item.installed && !force) {
      logger.log(`  [SKIP] ${item.id} -> already installed (${item.matchedFile})`);
      results.push({ id: item.id, status: 'skipped', targetFile: item.matchedFile });
      continue;
    }
    logger.log(`  [${dryRun ? 'DRY-RUN' : 'FETCH'}] ${item.id} (${item.label}, ${item.license})...`);
    try {
      const r = await downloadFontItem(item, { fontsDir, dryRun });
      if (dryRun) {
        logger.log(`    -> planned: fonts/${r.targetFile} (${r.primaryUrl})`);
      } else {
        logger.log(`    -> saved: fonts/${r.targetFile} (${(r.bytes / 1024 / 1024).toFixed(2)} MiB)`);
      }
      results.push(r);
    } catch (err) {
      logger.error(`  [FAIL] ${item.id}: ${err.message}`);
      results.push({ id: item.id, status: 'failed', error: err.message });
    }
  }
  return { mode: dryRun ? 'dry-run' : 'download', items: results };
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  const res = await runFontSetup(process.argv.slice(2));
  const failed = (res.items || []).filter((r) => r.status === 'failed');
  if (failed.length) process.exitCode = 1;
}
