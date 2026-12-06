// ゲレンデ支配人 PC 版（Electron）
// - ゲームは app/（tools/build の desktop 版：完全版、three.js とフォントを同梱）を app://game/ から配る。ネットにつながなくても動く
// - セーブはゲーム内の保存（localStorage）に加えて、ユーザーデータのフォルダの save/gelande-save.json にも書く（Steam のクラウドで同期するため）
//     Windows: %APPDATA%\gelande-shihainin\save\   Mac: ~/Library/Application Support/gelande-shihainin/save/
const { app, BrowserWindow, Menu, ipcMain, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, 'app');
app.setPath('userData', path.join(app.getPath('appData'), 'gelande-shihainin'));
const SAVE_DIR = path.join(app.getPath('userData'), 'save');
const SAVE_FILE = path.join(SAVE_DIR, 'gelande-save.json');
const WIN_FILE = path.join(app.getPath('userData'), 'window.json');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.m4a': 'audio/mp4', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };

function serve(req) {
  const u = new URL(req.url);
  let rel = decodeURIComponent(u.pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.normalize(path.join(APP_DIR, rel));
  if (!file.startsWith(APP_DIR + path.sep)) return new Response('forbidden', { status: 403 });
  try {
    const body = fs.readFileSync(file);
    return new Response(body, { headers: { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' } });
  } catch (e) { return new Response('not found', { status: 404 }); }
}

// ---- セーブのファイル ----
ipcMain.on('save:restore', e => { try { e.returnValue = fs.readFileSync(SAVE_FILE, 'utf8'); } catch (err) { e.returnValue = ''; } });
ipcMain.on('save:persist', (e, text) => {
  try {
    if (!text) { fs.rmSync(SAVE_FILE, { force: true }); return; }
    fs.mkdirSync(SAVE_DIR, { recursive: true });
    const tmp = SAVE_FILE + '.tmp'; fs.writeFileSync(tmp, String(text)); fs.renameSync(tmp, SAVE_FILE);   // 途中で落ちても壊れないように
  } catch (err) { console.error('セーブを書けません', err); }
});

// ---- 窓 ----
function loadBounds() { try { return JSON.parse(fs.readFileSync(WIN_FILE, 'utf8')); } catch (e) { return null; } }
function keepBounds(win) { try { fs.writeFileSync(WIN_FILE, JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized(), full: win.isFullScreen() })); } catch (e) { } }

function createWindow() {
  const b = loadBounds() || {};
  const win = new BrowserWindow({
    width: b.width || 1600, height: b.height || 900, x: b.x, y: b.y, minWidth: 1024, minHeight: 640,
    title: 'ゲレンデ支配人', backgroundColor: '#0f2630', show: false, autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false },
  });
  if (b.max) win.maximize();
  if (b.full) win.setFullScreen(true);
  win.once('ready-to-show', () => win.show());
  win.on('close', () => keepBounds(win));
  // 外へのリンク（意見の窓口・ストア・参考資料）はふだんのブラウザで開く
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  // F11・Alt+Enter で全画面
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11' || (i.alt && i.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  win.loadURL('app://game/index.html');
  return win;
}

function buildMenu() {
  if (process.platform !== 'darwin') { Menu.setApplicationMenu(null); return; }
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'ゲレンデ支配人', submenu: [{ role: 'about', label: 'ゲレンデ支配人について' }, { type: 'separator' }, { role: 'hide', label: '隠す' }, { role: 'quit', label: '終了' }] },
    { label: '編集', submenu: [{ role: 'copy', label: 'コピー' }, { role: 'paste', label: '貼り付け' }, { role: 'selectAll', label: 'すべてを選択' }] },
    { label: '表示', submenu: [{ role: 'togglefullscreen', label: '全画面' }] },
  ]));
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  let main = null;
  app.on('second-instance', () => { if (main) { if (main.isMinimized()) main.restore(); main.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('app', serve);
    buildMenu();
    main = createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) main = createWindow(); });
  });
  app.on('window-all-closed', () => app.quit());
}
