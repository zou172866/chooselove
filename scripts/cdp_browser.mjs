#!/usr/bin/env node
/**
 * ChooseLove Zero-Dependency System Chrome/Edge CDP Launcher (scripts/cdp_browser.mjs)
 *
 * Completely decouples ChooseLove's 4-size @2x PNG exporter and Channel A calibrator
 * from any external sibling repository or npm dependency:
 *   1. Auto-detects system Chrome / Edge / Chromium (or `CHOOSELOVE_CHROME_PATH` env)
 *   2. Launches `--headless=new --remote-debugging-port=0` with isolated temp profile
 *   3. Talks native Chrome DevTools Protocol over a minimal zero-dep RFC 6455 WebSocket
 *      (works identically across Node 20 / 22 / 24 with zero experimental flags)
 *   4. Optional fallback to `@remotion/renderer` ONLY if no system browser is installed
 */

import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function isExecutableFile(p) {
  if (!p) return false;
  try {
    const st = fs.statSync(p);
    return st.isFile();
  } catch {
    return false;
  }
}

function findInPath(names, env = process.env) {
  const pathEnv = env?.PATH || '';
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  for (const name of names) {
    for (const dir of dirs) {
      const candidate = path.join(dir, name);
      if (isExecutableFile(candidate)) return candidate;
    }
  }
  return null;
}

/**
 * Discovers a locally installed Chrome / Edge / Chromium executable across Windows, macOS & Linux.
 * @returns {{ executablePath: string, kind: string } | null}
 */
export function findSystemChromiumExecutable(env = process.env, platform = process.platform) {
  const envOverrides = [env.CHOOSELOVE_CHROME_PATH, env.CHROME_PATH, env.PUPPETEER_EXECUTABLE_PATH].filter(Boolean);
  for (const p of envOverrides) {
    if (isExecutableFile(p)) {
      return { executablePath: path.resolve(p), kind: 'env' };
    }
  }

  if (platform === 'win32') {
    const pf = env.ProgramFiles || 'C:\\Program Files';
    const pf86 = env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const localApp = env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    const candidates = [
      { kind: 'chrome', p: path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe') },
      { kind: 'chrome', p: path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe') },
      { kind: 'chrome', p: path.join(localApp, 'Google', 'Chrome', 'Application', 'chrome.exe') },
      { kind: 'edge', p: path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe') },
      { kind: 'edge', p: path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe') },
      { kind: 'edge', p: path.join(localApp, 'Microsoft', 'Edge', 'Application', 'msedge.exe') },
      { kind: 'chromium', p: path.join(localApp, 'Chromium', 'Application', 'chrome.exe') },
      { kind: 'brave', p: path.join(pf, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe') },
      { kind: 'brave', p: path.join(localApp, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe') },
    ];
    for (const c of candidates) {
      if (isExecutableFile(c.p)) return { executablePath: c.p, kind: c.kind };
    }
    const viaPath = findInPath(['chrome.exe', 'msedge.exe', 'chromium.exe'], env);
    if (viaPath) return { executablePath: viaPath, kind: 'path' };
    return null;
  }

  if (platform === 'darwin') {
    const candidates = [
      { kind: 'chrome', p: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' },
      { kind: 'edge', p: '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge' },
      { kind: 'chromium', p: '/Applications/Chromium.app/Contents/MacOS/Chromium' },
      { kind: 'brave', p: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' },
    ];
    for (const c of candidates) {
      if (isExecutableFile(c.p)) return { executablePath: c.p, kind: c.kind };
    }
    const viaPath = findInPath(['google-chrome', 'chromium', 'microsoft-edge'], env);
    if (viaPath) return { executablePath: viaPath, kind: 'path' };
    return null;
  }

  if (platform === 'linux') {
    const linuxNames = [
      'google-chrome',
      'google-chrome-stable',
      'chromium',
      'chromium-browser',
      'microsoft-edge',
      'microsoft-edge-stable',
    ];
    const viaPath = findInPath(linuxNames, env);
    if (viaPath) return { executablePath: viaPath, kind: 'path' };

    const fixedLinux = [
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/usr/bin/microsoft-edge',
    ];
    for (const p of fixedLinux) {
      if (isExecutableFile(p)) return { executablePath: p, kind: 'linux' };
    }
  }
  return null;
}

/* =========================================================================
 * Minimal Zero-Dep RFC 6455 Client WebSocket over node:net (Node 20+ safe)
 * ========================================================================= */
function connectRawWebSocket(wsUrl, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const u = new URL(wsUrl);
    const host = u.hostname || '127.0.0.1';
    const port = Number(u.port || (u.protocol === 'wss:' ? 443 : 80));
    const reqPath = `${u.pathname || '/'}${u.search || ''}`;
    const wsKey = crypto.randomBytes(16).toString('base64');
    const expectedAccept = crypto
      .createHash('sha1')
      .update(`${wsKey}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest('base64');

    const socket = net.createConnection({ host, port });
    let settled = false;
    let upgraded = false;
    let closed = false;
    let headerBuf = Buffer.alloc(0);
    let rxBuf = Buffer.alloc(0);
    let fragOpcode = 0;
    let fragParts = [];

    const messageListeners = new Set();
    const closeListeners = new Set();

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        socket.destroy();
        reject(new Error(`CDP WebSocket handshake timed out (${wsUrl})`));
      }
    }, timeoutMs);

    function writeFrame(opcode, payloadBuf) {
      if (closed || socket.destroyed) return;
      const payload = Buffer.isBuffer(payloadBuf) ? payloadBuf : Buffer.from(payloadBuf);
      const len = payload.length;
      let headerLen = 2;
      if (len >= 65536) headerLen = 10;
      else if (len >= 126) headerLen = 4;

      const mask = crypto.randomBytes(4);
      const frame = Buffer.allocUnsafe(headerLen + 4 + len);
      frame[0] = 0x80 | (opcode & 0x0f);
      if (len < 126) {
        frame[1] = 0x80 | len;
      } else if (len < 65536) {
        frame[1] = 0x80 | 126;
        frame.writeUInt16BE(len, 2);
      } else {
        frame[1] = 0x80 | 127;
        frame.writeBigUInt64BE(BigInt(len), 2);
      }
      mask.copy(frame, headerLen);
      const bodyStart = headerLen + 4;
      for (let i = 0; i < len; i++) {
        frame[bodyStart + i] = payload[i] ^ mask[i & 3];
      }
      socket.write(frame);
    }

    function drainFrames() {
      let offset = 0;
      while (rxBuf.length - offset >= 2) {
        const b0 = rxBuf[offset];
        const b1 = rxBuf[offset + 1];
        const fin = (b0 & 0x80) !== 0;
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let payloadLen = b1 & 0x7f;
        let pos = offset + 2;

        if (payloadLen === 126) {
          if (rxBuf.length - pos < 2) break;
          payloadLen = rxBuf.readUInt16BE(pos);
          pos += 2;
        } else if (payloadLen === 127) {
          if (rxBuf.length - pos < 8) break;
          const bigLen = rxBuf.readBigUInt64BE(pos);
          payloadLen = Number(bigLen);
          pos += 8;
        }

        const maskLen = masked ? 4 : 0;
        if (rxBuf.length - pos < maskLen + payloadLen) break;

        let payload;
        if (masked) {
          const m = rxBuf.subarray(pos, pos + 4);
          pos += 4;
          payload = Buffer.allocUnsafe(payloadLen);
          for (let i = 0; i < payloadLen; i++) {
            payload[i] = rxBuf[pos + i] ^ m[i & 3];
          }
        } else {
          payload = rxBuf.subarray(pos, pos + payloadLen);
        }
        offset = pos + payloadLen;

        if (opcode === 0x09) {
          // Ping -> Pong
          writeFrame(0x0a, payload);
        } else if (opcode === 0x08) {
          // Close
          closed = true;
          try {
            writeFrame(0x08, Buffer.alloc(0));
          } catch {
            // ignore
          }
          socket.end();
        } else if (opcode === 0x01 || opcode === 0x02 || opcode === 0x00) {
          if (opcode !== 0x00) {
            fragOpcode = opcode;
            fragParts = [];
          }
          if (fin) {
            const full = fragParts.length ? Buffer.concat([...fragParts, payload]) : payload;
            fragParts = [];
            if (fragOpcode === 0x01) {
              const text = full.toString('utf8');
              for (const fn of messageListeners) fn(text);
            }
          } else {
            fragParts.push(Buffer.from(payload));
          }
        }
      }
      if (offset > 0) {
        rxBuf = offset === rxBuf.length ? Buffer.alloc(0) : rxBuf.subarray(offset);
      }
    }

    const wsClient = {
      sendText(text) {
        writeFrame(0x01, Buffer.from(String(text), 'utf8'));
      },
      onMessage(fn) {
        messageListeners.add(fn);
        return () => messageListeners.delete(fn);
      },
      onClose(fn) {
        closeListeners.add(fn);
        return () => closeListeners.delete(fn);
      },
      close() {
        if (closed) return;
        closed = true;
        try {
          writeFrame(0x08, Buffer.alloc(0));
        } catch {
          // ignore
        }
        socket.end();
      },
    };

    socket.on('connect', () => {
      const req =
        `GET ${reqPath} HTTP/1.1\r\n` +
        `Host: ${host}:${port}\r\n` +
        `Upgrade: websocket\r\n` +
        `Connection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${wsKey}\r\n` +
        `Sec-WebSocket-Version: 13\r\n\r\n`;
      socket.write(req);
    });

    socket.on('data', (chunk) => {
      if (!upgraded) {
        headerBuf = Buffer.concat([headerBuf, chunk]);
        const sepIdx = headerBuf.indexOf('\r\n\r\n');
        if (sepIdx < 0) return;

        const headerText = headerBuf.subarray(0, sepIdx).toString('latin1');
        const rest = headerBuf.subarray(sepIdx + 4);
        headerBuf = Buffer.alloc(0);

        const statusLine = headerText.split('\r\n')[0] || '';
        const acceptMatch = headerText.match(/sec-websocket-accept:\s*([^\r\n]+)/i);
        if (!statusLine.includes('101') || !acceptMatch || acceptMatch[1].trim() !== expectedAccept) {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            socket.destroy();
            reject(new Error(`CDP WebSocket upgrade failed: ${statusLine}`));
          }
          return;
        }

        upgraded = true;
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          resolve(wsClient);
        }
        if (rest.length) {
          rxBuf = Buffer.concat([rxBuf, rest]);
          drainFrames();
        }
        return;
      }

      rxBuf = rxBuf.length ? Buffer.concat([rxBuf, chunk]) : chunk;
      drainFrames();
    });

    socket.on('error', (err) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(err);
      }
    });

    socket.on('close', () => {
      closed = true;
      for (const fn of closeListeners) fn();
    });
  });
}

/* =========================================================================
 * Native System Chrome/Edge CDP Controller
 * ========================================================================= */
function spawnAndWaitWsEndpoint(executablePath, args, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const child = spawn(executablePath, args, {
      stdio: ['ignore', 'ignore', 'pipe'],
      windowsHide: true,
    });
    let stderrText = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
        reject(new Error(`Timed out waiting for headless browser DevTools endpoint.\nStderr: ${stderrText.slice(-500)}`));
      }
    }, timeoutMs);

    child.stderr.on('data', (chunk) => {
      stderrText += chunk.toString('utf8');
      const m = stderrText.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ child, wsEndpoint: m[1].trim() });
      }
    });

    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });

    child.on('exit', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Browser exited prematurely with code ${code}.\nStderr: ${stderrText.slice(-500)}`));
      }
    });
  });
}

function removeDirQuiet(dirPath) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
      return;
    } catch {
      // Windows sometimes holds a lock for a few ms after browser exit
    }
  }
}

async function launchNativeSystemBrowser({ executablePath, kind, deviceScaleFactor = 2, timeoutMs = 25000 }) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'chooselove-cdp-profile-'));
  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-default-apps',
    '--disable-extensions',
    '--disable-sync',
    '--disable-translate',
    '--metrics-recording-only',
    '--mute-audio',
    '--hide-scrollbars',
    '--disable-gpu',
    `--force-device-scale-factor=${deviceScaleFactor}`,
  ];
  if (process.platform === 'linux') {
    args.push('--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage');
  }
  args.push('about:blank');

  const { child, wsEndpoint } = await spawnAndWaitWsEndpoint(executablePath, args, timeoutMs);
  const ws = await connectRawWebSocket(wsEndpoint, timeoutMs);

  let nextId = 1;
  const pending = new Map();
  const eventListeners = new Set();

  ws.onMessage((raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject, timer } = pending.get(msg.id);
      clearTimeout(timer);
      pending.delete(msg.id);
      if (msg.error) {
        reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
      } else {
        resolve(msg.result || {});
      }
      return;
    }
    if (msg.method) {
      for (const fn of eventListeners) fn(msg);
    }
  });

  ws.onClose(() => {
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(new Error('CDP WebSocket closed unexpectedly'));
    }
    pending.clear();
  });

  function sendRaw(method, params = {}, sessionId = undefined, cmdTimeout = timeoutMs) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP command timed out: ${method}`));
      }, cmdTimeout);
      pending.set(id, { resolve, reject, timer });
      ws.sendText(JSON.stringify(payload));
    });
  }

  function waitForEvent(method, sessionId, waitMs = timeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        eventListeners.delete(handler);
        reject(new Error(`CDP event timed out: ${method}`));
      }, waitMs);
      function handler(msg) {
        if (msg.method === method && (!sessionId || msg.sessionId === sessionId)) {
          clearTimeout(timer);
          eventListeners.delete(handler);
          resolve(msg.params || {});
        }
      }
      eventListeners.add(handler);
    });
  }

  async function newPage() {
    const { targetId } = await sendRaw('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await sendRaw('Target.attachToTarget', { targetId, flatten: true });
    await sendRaw('Page.enable', {}, sessionId);
    await sendRaw('Runtime.enable', {}, sessionId);

    return {
      sessionId,
      targetId,
      onEvent(fn) {
        const wrapped = (msg) => {
          if (msg.sessionId === sessionId) fn(msg);
        };
        eventListeners.add(wrapped);
        return () => eventListeners.delete(wrapped);
      },
      send(method, params = {}, cmdTimeout = timeoutMs) {
        return sendRaw(method, params, sessionId, cmdTimeout);
      },
      async setViewport({ width, height, deviceScaleFactor: dsf = deviceScaleFactor }) {
        await sendRaw(
          'Emulation.setDeviceMetricsOverride',
          {
            width: Math.round(width),
            height: Math.round(height),
            deviceScaleFactor: dsf,
            mobile: false,
          },
          sessionId
        );
      },
      async goto({ url, timeout = timeoutMs }) {
        const loadPromise = waitForEvent('Page.loadEventFired', sessionId, timeout);
        const nav = await sendRaw('Page.navigate', { url }, sessionId, timeout);
        if (nav.errorText) {
          loadPromise.catch(() => {});
          throw new Error(`Navigation failed (${url}): ${nav.errorText}`);
        }
        await loadPromise;
      },
      async evaluate(fnOrExpr) {
        const expression = typeof fnOrExpr === 'function' ? `(${fnOrExpr.toString()})()` : String(fnOrExpr);
        const res = await sendRaw(
          'Runtime.evaluate',
          { expression, awaitPromise: true, returnByValue: true },
          sessionId
        );
        if (res.exceptionDetails) {
          const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Evaluation failed';
          throw new Error(`CDP evaluate error: ${desc}`);
        }
        return res.result?.value;
      },
      async captureScreenshot({ format = 'png', fromSurface = true } = {}) {
        const res = await sendRaw('Page.captureScreenshot', { format, fromSurface }, sessionId);
        return Buffer.from(res.data, 'base64');
      },
    };
  }

  async function close() {
    try {
      await sendRaw('Browser.close', {}, undefined, 3000);
    } catch {
      // ignore if already closing
    }
    ws.close();
    if (child.exitCode === null) {
      await new Promise((r) => {
        const t = setTimeout(() => {
          try {
            child.kill('SIGKILL');
          } catch {
            // ignore
          }
          r();
        }, 1200);
        child.once('exit', () => {
          clearTimeout(t);
          r();
        });
      });
    }
    removeDirQuiet(userDataDir);
  }

  return {
    backend: `system-${kind}`,
    executablePath,
    newPage,
    close,
  };
}

/* =========================================================================
 * Optional Fallback: @remotion/renderer (ONLY if no system Chrome/Edge found)
 * ========================================================================= */
async function tryRemotionFallback({ deviceScaleFactor = 2 }) {
  const candidates = [
    process.env.REMOTION_RENDERER_ENTRY,
    path.resolve(ROOT, '../remotion-mg-studio/node_modules/@remotion/renderer/dist/index.js'),
  ].filter(Boolean);

  const entry = candidates.find((p) => isExecutableFile(p));
  if (!entry) return null;

  const mod = await import(pathToFileURL(entry).href);
  const browser = await mod.openBrowser('chrome', {
    forceDeviceScaleFactor: deviceScaleFactor,
    logLevel: 'error',
  });

  return {
    backend: 'remotion-fallback',
    executablePath: entry,
    async newPage() {
      const page = await browser.newPage({
        context: () => null,
        logLevel: 'error',
        indent: false,
        pageIndex: 0,
        onBrowserLog: null,
        onLog: () => {},
      });
      const client = page._client();
      return {
        send: (method, params = {}) => client.send(method, params),
        setViewport: ({ width, height, deviceScaleFactor: dsf = deviceScaleFactor }) =>
          page.setViewport({ width, height, deviceScaleFactor: dsf }),
        goto: ({ url, timeout = 25000 }) => page.goto({ url, timeout }),
        evaluate: (fnOrExpr) => page.evaluate(fnOrExpr),
        async captureScreenshot({ format = 'png', fromSurface = true } = {}) {
          const { value } = await client.send('Page.captureScreenshot', { format, fromSurface });
          return Buffer.from(value.data, 'base64');
        },
      };
    },
    async close() {
      await browser.close({ silent: true });
    },
  };
}

/**
 * Launches a headless Chromium browser for PNG export / Channel A calibration.
 * Prefers system Chrome/Edge/Chromium via native zero-dep CDP; falls back to
 * `@remotion/renderer` only when no system browser is detected.
 */
export async function launchCdpBrowser({ deviceScaleFactor = 2, timeoutMs = 25000 } = {}) {
  const found = findSystemChromiumExecutable();
  if (found) {
    return launchNativeSystemBrowser({ ...found, deviceScaleFactor, timeoutMs });
  }

  const fallback = await tryRemotionFallback({ deviceScaleFactor });
  if (fallback) {
    return fallback;
  }

  throw new Error(
    '未探测到本机 Chrome / Edge / Chromium 浏览器。请安装 Google Chrome 或 Microsoft Edge，' +
      '或设置环境变量 CHOOSELOVE_CHROME_PATH 指向浏览器可执行文件路径。'
  );
}
