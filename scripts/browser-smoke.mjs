import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { accessSync, constants, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer as createNetServer } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const root = process.cwd();
const dist = resolve(root, 'dist');
const resultDir = resolve(root, 'test-results');
const failures = [];
const completed = [];
const runtimeExceptions = [];
const consoleErrors = [];
const networkResponses = [];
const networkFailures = [];
let server;
let browser;
let socket;
let profileDir;
let requestId = 0;
const pending = new Map();
let browserPath = '';
let browserStderr = '';
let browserSpawnError = '';
let browserExit = null;

function assert(condition, message, details) {
  if (!condition) {
    const suffix = details === undefined ? '' : ': ' + JSON.stringify(details);
    throw new Error(message + suffix);
  }
}

function findChrome() {
  const candidates = [];
  const browserCache = join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(browserCache)) {
    for (const directory of readdirSync(browserCache)) {
      if (directory.startsWith('chromium-')) {
        for (const relative of ['chrome-linux64/chrome', 'chrome-linux/chrome']) candidates.push(join(browserCache, directory, relative));
      }
    }
  }
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  candidates.push('/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable');
  for (const candidate of candidates) {
    try { accessSync(candidate, constants.X_OK); return candidate; } catch {}
  }
  throw new Error('找不到 Chromium。CI 应先执行 playwright install chromium。');
}
function mimeType(path) {
  return ({
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf'
  })[extname(path).toLowerCase()] || 'application/octet-stream';
}

async function startServer() {
  server = createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    } catch {
      response.writeHead(400).end('Bad request');
      return;
    }
    if (pathname === '/') pathname = '/index.html';
    const file = resolve(dist, '.' + pathname);
    if (file !== dist && !file.startsWith(dist + sep)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    try {
      const bytes = readFileSync(file);
      response.writeHead(200, {
        'Content-Type': mimeType(file),
        'Cache-Control': 'no-store',
        'Content-Length': bytes.length
      });
      response.end(bytes);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  await new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolvePromise);
  });
  return server.address().port;
}

async function freePort() {
  const probe = createNetServer();
  await new Promise((resolvePromise, reject) => {
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', resolvePromise);
  });
  const port = probe.address().port;
  await new Promise(resolvePromise => probe.close(resolvePromise));
  return port;
}

async function waitForJson(url, predicate, timeout = 15000) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeout) {
    if (browserSpawnError) throw new Error('Chromium 启动失败：' + browserSpawnError + '\\n' + browserStderr);
    if (browser && browser.exitCode !== null && browser.exitCode !== undefined) throw new Error('Chromium 提前退出：' + JSON.stringify(browserExit) + '\\n' + browserStderr);
    try {
      const response = await fetch(url);
      if (response.ok) {
        const value = await response.json();
        if (predicate(value)) return value;
      }
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolvePromise => setTimeout(resolvePromise, 150));
  }
  throw new Error('等待 Chromium DevTools 超时：' + (lastError?.message || url));
}

async function connectChrome(debugPort) {
  const target = await waitForJson(
    'http://127.0.0.1:' + debugPort + '/json/list',
    value => Array.isArray(value) && value.some(item => item.type === 'page')
  );
  const page = target.find(item => item.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const entry = pending.get(message.id);
      pending.delete(message.id);
      clearTimeout(entry.timer);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result || {});
      return;
    }
    if (message.method === 'Network.responseReceived') {
      networkResponses.push({ url: message.params.response.url, status: message.params.response.status, mimeType: message.params.response.mimeType });
    }
    if (message.method === 'Network.loadingFailed') {
      networkFailures.push({ requestId: message.params.requestId, errorText: message.params.errorText, blockedReason: message.params.blockedReason });
    }
    if (message.method === 'Runtime.exceptionThrown') {
      runtimeExceptions.push(message.params.exceptionDetails?.exception?.description || message.params.exceptionDetails?.text || 'Runtime exception');
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(message.params.args?.map(arg => arg.value || arg.description || '').join(' '));
    }
  });
  return page;
}

function cdp(method, params = {}, timeout = 15000) {
  const id = ++requestId;
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('CDP command timed out: ' + method));
    }, timeout);
    pending.set(id, { resolve: resolvePromise, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await cdp('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true
  });
  if (result.exceptionDetails) {
    throw new Error('浏览器脚本执行失败：' + (result.exceptionDetails.exception?.description || result.exceptionDetails.text));
  }
  return result.result?.value;
}

async function waitFor(expression, message, timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      if (await evaluate(expression)) return;
    } catch {}
    await new Promise(resolvePromise => setTimeout(resolvePromise, 150));
  }
  throw new Error('等待页面条件超时：' + message);
}

async function setViewport(width, height, mobile) {
  await cdp('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
    screenWidth: width,
    screenHeight: height
  });
}

async function screenshot(name) {
  const captured = await cdp('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
    fromSurface: true
  });
  writeFileSync(join(resultDir, name), Buffer.from(captured.data, 'base64'));
  completed.push('截图：' + name);
}

async function selectOverlay(mode, nodeId) {
  const value = await evaluate(`(() => {
    const select = document.querySelector('#overlayPreviewSelect');
    const button = document.querySelector('#showOverlayPreview');
    if (!select || !button) return { ok: false, reason: '缺少浮层预览控件' };
    select.value = ${JSON.stringify(mode)};
    button.click();
    return { ok: true };
  })()`);
  assert(value?.ok, '无法选择浮层预览', value);
  await waitFor(
    `Boolean(stageRoot?.querySelector('[data-node="${nodeId}"]'))`,
    mode + ' 浮层节点挂载'
  );
  const visibility = await evaluate(`(() => {
    const root = stageRoot.querySelector('[data-node="${nodeId}"]');
    if (!root) return null;
    const rect = root.getBoundingClientRect();
    return {
      display: getComputedStyle(root).display,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      instanceCount: stageRoot.querySelectorAll('[data-overlay-preview-instance="true"]').length
    };
  })()`);
  assert(visibility && visibility.display !== 'none' && visibility.width > 0 && visibility.height > 0,
    mode + ' 浮层应实际可见', visibility);
  completed.push('浮层：' + mode);
  if (mode === 'characterCreate' || mode === 'groupChats') await screenshot('overlay-' + mode + '.png');
  await evaluate("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
  await waitFor(
    `stageRoot && !stageRoot.querySelector('[data-overlay-preview-instance="true"]')`,
    mode + ' 浮层 Escape 关闭'
  );
}

async function dragMessage(message, deltaX, deltaY, mobile) {
  const expression = [
    '(() => {',
    '  const target = stageRoot.querySelector(\'.mes[is_user="false"]\');',
    '  if (!target) return { ok: false, reason: "找不到角色消息" };',
    '  const view = stageRoot.defaultView;',
    '  const rect = target.getBoundingClientRect();',
    '  const startX = rect.left + Math.max(20, rect.width / 2);',
    '  const startY = rect.top + Math.max(20, Math.min(rect.height / 2, 70));',
    '  let documentSawPointerDown = false;',
    '  stageRoot.addEventListener("pointerdown", () => { documentSawPointerDown = true; }, { once: true });',
    '  const pointer = (type, x, y) => new view.PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 71, pointerType: "mouse", clientX: x, clientY: y });',
    '  const down = pointer("pointerdown", startX, startY);',
    '  target.dispatchEvent(down);',
    '  const activeAfterDown = typeof drag !== "undefined" && drag ? { id: drag.id, moved: drag.moved } : null;',
    '  view.dispatchEvent(pointer("pointermove", startX + ' + deltaX + ', startY + ' + deltaY + '));',
    '  const nodes = ' + (mobile ? 'state.mobileNodes' : 'state.nodes') + ';',
    '  const afterMove = { dx: nodes.aiMessage.dx, dy: nodes.aiMessage.dy, moved: typeof drag !== "undefined" && drag ? drag.moved : null };',
    '  view.dispatchEvent(pointer("pointerup", startX + ' + deltaX + ', startY + ' + deltaY + '));',
    '  return { ok: true, selected: state.selected, documentSawPointerDown, button: down.button, targetNode: target.dataset.node, activeAfterDown, afterMove, dx: nodes.aiMessage.dx, dy: nodes.aiMessage.dy, transform: target.style.transform };',
    '})()'
  ].join('\n');
  const result = await evaluate(expression);
  assert(result?.ok && result.selected === 'aiMessage', message + ' 应选中角色消息', result);
  assert(result.documentSawPointerDown && result.activeAfterDown?.id === 'aiMessage', message + ' 未建立拖动状态', result);
  assert(result.dx === deltaX && result.dy === deltaY, message + ' 应更新独立位置数据', result);
  assert(result.transform.includes('translate('), message + ' 应将偏移应用到实际预览 DOM', result);
  completed.push(message + '：' + result.dx + ',' + result.dy);
  return result;
}
async function run() {
  assert(existsSync(resolve(dist, 'index.html')), '缺少 dist/index.html，请先执行 npm run build');
  rmSync(resultDir, { recursive: true, force: true });
  mkdirSync(resultDir, { recursive: true });

  const pagePort = await startServer();
  const debugPort = await freePort();
  profileDir = join(tmpdir(), 'tavern-theme-canvas-chrome-' + process.pid);
  browserPath = findChrome();
  rmSync(profileDir, { recursive: true, force: true });
  browser = spawn(browserPath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--remote-allow-origins=*',
    '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=' + debugPort,
    '--user-data-dir=' + profileDir,
    '--window-size=1440,1000',
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  browser.stderr.on('data', chunk => { browserStderr += chunk.toString(); });
  browser.once('error', error => { browserSpawnError = error.message; });
  browser.once('exit', (code, signal) => {
    browserExit = { code, signal };
    if (code !== 0 && code !== null) failures.push('Chromium 异常退出：' + code + ' ' + signal + ' ' + browserStderr);
  });

  await connectChrome(debugPort);
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  await setViewport(1440, 1000, false);
  await cdp('Page.navigate', { url: 'http://127.0.0.1:' + pagePort + '/index.html' });
  await waitFor(
    `Boolean(document.querySelector('#stage iframe[data-tavern-preview]')?.contentDocument?.querySelector('#chat .mes[is_user="false"]') && document.querySelector('#overlayPreviewSelect') && document.querySelector('#exportThemeBtn'))`,
    '桌面画布初始化'
  );
  await waitFor(
    `stageRoot && [...stageRoot.querySelectorAll('link[rel="stylesheet"]')].filter(link => link.sheet).length >= 10`,
    '酒馆原生样式表加载',
    45000
  );
  assert(runtimeExceptions.length === 0, '画布初始化阶段出现浏览器异常', runtimeExceptions);
  await waitFor(
    "(() => { const left = stageRoot?.querySelector('#left-nav-panel'); const right = stageRoot?.querySelector('#right-nav-panel'); return left && right && getComputedStyle(left).display === 'none' && getComputedStyle(right).display === 'none'; })()",
    'SillyTavern 原生抽屉初始关闭过渡',
    5000
  );
  const desktop = await evaluate(`({
    viewport: [innerWidth, innerHeight],
    iframe: (() => {
      const rect = document.querySelector('#stage iframe').getBoundingClientRect();
      return [Math.round(rect.width), Math.round(rect.height)];
    })(),
    messages: stageRoot.querySelectorAll('#chat .mes').length,
    stylesheets: [...stageRoot.querySelectorAll('link[rel="stylesheet"]')].filter(link => link.sheet).length,
    styleSheetDetails: [...stageRoot.querySelectorAll('link[rel="stylesheet"]')].map(link => ({ file: new URL(link.href).pathname.split('/').pop(), href: link.href, loaded: Boolean(link.sheet) })),
    leftDrawer: (() => {
      const panel = stageRoot.querySelector('#left-nav-panel');
      const rect = panel?.getBoundingClientRect();
      return panel ? { className: panel.className, display: getComputedStyle(panel).display, inlineStyle: panel.getAttribute('style'), width: Math.round(rect.width), height: Math.round(rect.height) } : null;
    })(),
    rightDrawer: (() => {
      const panel = stageRoot.querySelector('#right-nav-panel');
      return panel ? { className: panel.className, display: getComputedStyle(panel).display } : null;
    })(),
    chat: Boolean(stageRoot.querySelector('#chat')),
    chatMessage: (() => {
      const node = stageRoot.querySelector('#chat .mes[is_user="false"]');
      const rect = node?.getBoundingClientRect();
      return node ? { display: getComputedStyle(node).display, width: Math.round(rect.width), height: Math.round(rect.height) } : null;
    })(),
    composer: Boolean(stageRoot.querySelector('#send_form'))
  })`);
  completed.push('桌面初始诊断：' + JSON.stringify(desktop));
  await screenshot('desktop.png');
  assert(desktop.viewport[0] === 1440 && desktop.iframe[0] > 300, '桌面视口/画布尺寸异常', desktop);
  assert(desktop.messages >= 2 && desktop.chat && desktop.composer, '原生聊天结构未挂载', desktop);
  assert(desktop.stylesheets >= 10, '上游 SillyTavern CSS 加载数量不足', desktop);
  assert(desktop.styleSheetDetails.some(item => item.file === 'style.css' && item.loaded), 'SillyTavern 核心 style.css 未加载', desktop.styleSheetDetails);
  assert(desktop.leftDrawer?.display === 'none' && desktop.leftDrawer.className.includes('closedDrawer'), 'AI 参数抽屉初始化时应保持关闭', desktop.leftDrawer);
  assert(desktop.rightDrawer?.display === 'none', '角色管理抽屉初始化时应保持关闭', desktop.rightDrawer);
  assert(desktop.chatMessage?.display !== 'none' && desktop.chatMessage.width > 0 && desktop.chatMessage.height > 0, '聊天消息应在初始画布中可见', desktop.chatMessage);
  completed.push('桌面初始化通过');

  const drawer = await evaluate(`(() => {
    const toggle = stageRoot.querySelector('#ai-config-button .drawer-toggle');
    const panel = stageRoot.querySelector('#left-nav-panel');
    if (!toggle || !panel) return false;
    toggle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const opened = panel.classList.contains('openDrawer');
    const openedDisplay = getComputedStyle(panel).display;
    toggle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return { opened, openedDisplay, closed: panel.classList.contains('closedDrawer'), closedDisplay: getComputedStyle(panel).display };
  })()`);
  assert(drawer?.opened && drawer?.openedDisplay !== 'none' && drawer?.closed && drawer?.closedDisplay === 'none', '原生抽屉应能打开和关闭', drawer);
  completed.push('原生抽屉开关');

  await evaluate(`document.querySelector('#leftContent [data-select="aiMessage"]')?.click()`);
  assert(await evaluate("state.selected === 'aiMessage'"), '组件列表点击后未选中对应节点');
  completed.push('组件列表选择');

  await dragMessage('桌面拖动', 34, 21, false);
  const desktopOffset = await evaluate("({ dx: state.nodes.aiMessage.dx, dy: state.nodes.aiMessage.dy })");
  assert(desktopOffset.dx === 34 && desktopOffset.dy === 21, '桌面拖动数据丢失', desktopOffset);

  await setViewport(390, 844, true);
  await evaluate(`document.querySelector('[data-device="mobile"]')?.click()`);
  await waitFor("state.device === 'mobile' && document.querySelector('#stage')?.classList.contains('mobile')", '手机预览切换');
  const mobile = await evaluate(`({
    viewport: [innerWidth, innerHeight],
    stageMobile: document.querySelector('#stage').classList.contains('mobile'),
    selected: state.selected,
    iframe: (() => {
      const rect = document.querySelector('#stage iframe').getBoundingClientRect();
      return [Math.round(rect.width), Math.round(rect.height)];
    })()
  })`);
  assert(mobile.viewport[0] === 390 && mobile.stageMobile && mobile.iframe[0] > 200, '手机视口/画布适配异常', mobile);
  completed.push('手机预览：' + JSON.stringify(mobile));
  await screenshot('mobile.png');

  await dragMessage('手机拖动', 19, 13, true);
  const independent = await evaluate(`({
    desktop: { dx: state.nodes.aiMessage.dx, dy: state.nodes.aiMessage.dy },
    mobile: { dx: state.mobileNodes.aiMessage.dx, dy: state.mobileNodes.aiMessage.dy }
  })`);
  assert(independent.desktop.dx === 34 && independent.desktop.dy === 21, '手机拖动污染了桌面布局', independent);
  assert(independent.mobile.dx === 19 && independent.mobile.dy === 13, '手机布局未独立保存', independent);
  completed.push('桌面/手机布局独立');

  await setViewport(1440, 1000, false);
  await evaluate(`document.querySelector('[data-device="desktop"]')?.click()`);
  await waitFor("state.device === 'desktop' && !document.querySelector('#stage')?.classList.contains('mobile')", '返回桌面预览');

  const overlays = [
    ['context', 'popupContextMenu'],
    ['export', 'popupExportFormat'],
    ['dialogue', 'popupDialogue'],
    ['popup', 'popupStandard'],
    ['character', 'popupCharacterEditor'],
    ['characterCreate', 'popupCharacterCreate'],
    ['groupChats', 'popupGroupChats'],
    ['history', 'popupChatHistory'],
    ['options', 'popupOptionsMenu'],
    ['zoomedAvatar', 'popupZoomedAvatar'],
    ['userAvatar', 'popupUserAvatar'],
    ['groupAvatars', 'popupGroupAvatars'],
    ['inlineAvatar', 'popupInlineAvatar']
  ];
  for (const [mode, nodeId] of overlays) await selectOverlay(mode, nodeId);

  const exported = await evaluate(`(() => {
    document.querySelector('#exportThemeBtn')?.click();
    const raw = document.querySelector('#jsonPreview')?.textContent || '';
    try {
      const theme = JSON.parse(raw);
      return {
        modalOpen: document.querySelector('#exportModal')?.classList.contains('open'),
        name: theme.name,
        css: theme.custom_css || '',
        hasDesktopTransform: (theme.custom_css || '').includes('translate(34px,21px)'),
        hasMobileTransform: (theme.custom_css || '').includes('translate(19px,13px)'),
        hasDesktopMedia: (theme.custom_css || '').includes('@media (min-width: 768px)'),
        hasMobileMedia: (theme.custom_css || '').includes('@media (max-width: 767px)')
      };
    } catch (error) {
      return { parseError: error.message, preview: raw.slice(0, 300) };
    }
  })()`);
  assert(exported.modalOpen && exported.name, '主题导出未生成 JSON', exported);
  assert(exported.hasDesktopTransform && exported.hasMobileTransform && exported.hasDesktopMedia && exported.hasMobileMedia,
    '导出的 CSS 未同时包含桌面/手机布局', exported);
  completed.push('主题 JSON / 双端 CSS 导出');
  await screenshot('export-preview.png');
  await evaluate("document.querySelector('#closeModal')?.click()");

  const saved = await evaluate(`(() => {
    const data = JSON.parse(localStorage.getItem('tavern-canvas-editor-v2') || 'null');
    return data && {
      desktop: data.nodes.aiMessage.dx,
      mobile: data.mobileNodes.aiMessage.dx
    };
  })()`);
  assert(saved?.desktop === 34 && saved?.mobile === 19, '拖动布局未写入本地工程数据', saved);
  completed.push('自动保存本地工程');

  await cdp('Page.reload', { ignoreCache: true });
  await waitFor(
    "document.querySelector('#stage iframe[data-tavern-preview]')?.contentDocument?.querySelector('#chat .mes') && state.nodes.aiMessage.dx === 34 && state.mobileNodes.aiMessage.dx === 19",
    '刷新后恢复双端布局'
  );
  completed.push('刷新后恢复双端布局');
  await screenshot('restored.png');

  const pageErrors = runtimeExceptions.slice();
  assert(pageErrors.length === 0, '浏览器运行时出现未捕获异常', pageErrors);
  writeFileSync(join(resultDir, 'report.json'), JSON.stringify({
    status: 'passed',
    browserPath,
    browserExit,
    browserSpawnError,
    browserStderr,
    completed,
    consoleErrors,
    runtimeExceptions
  }, null, 2));
  console.log('Browser smoke tests passed:');
  for (const item of completed) console.log('  PASS ' + item);
  if (consoleErrors.length) console.log('Browser console errors (non-fatal): ' + consoleErrors.length);
}

try {
  await run();
} catch (error) {
  failures.push(error?.stack || String(error));
  console.error('Browser smoke tests failed:', error?.stack || error);
} finally {
  for (const entry of pending.values()) clearTimeout(entry.timer);
  try { socket?.close(); } catch {}
  if (browser && browser.exitCode === null && browser.signalCode === null) {
    try { browser.kill('SIGTERM'); } catch {}
    await new Promise(resolvePromise => {
      if (browser.exitCode !== null || browser.signalCode !== null) return resolvePromise();
      const timer = setTimeout(resolvePromise, 5000);
      browser.once('exit', () => { clearTimeout(timer); resolvePromise(); });
    });
    if (browser.exitCode === null && browser.signalCode === null) {
      try { browser.kill('SIGKILL'); } catch {}
      await new Promise(resolvePromise => setTimeout(resolvePromise, 500));
    }
  }
  if (server) await new Promise(resolvePromise => server.close(() => resolvePromise()));
  if (profileDir) {
    let removed = false;
    for (let attempt = 0; attempt < 8 && !removed; attempt++) {
      try { rmSync(profileDir, { recursive: true, force: true }); removed = true; }
      catch (error) {
        if (!['ENOTEMPTY', 'EBUSY', 'EPERM'].includes(error.code)) { failures.push('Chromium 临时目录清理失败：' + error.message); break; }
        await new Promise(resolvePromise => setTimeout(resolvePromise, 250));
      }
    }
    if (!removed) failures.push('Chromium 临时目录在进程退出后仍无法清理');
  }
  if (existsSync(resultDir)) {
    writeFileSync(join(resultDir, 'report.json'), JSON.stringify({
      status: failures.length ? 'failed' : 'passed',
      browserPath,
      browserExit,
      browserSpawnError,
      browserStderr,
      completed,
      failures,
      consoleErrors,
      networkResponses,
      networkFailures,
      runtimeExceptions
    }, null, 2));
  }
}
if (failures.length) process.exitCode = 1;
