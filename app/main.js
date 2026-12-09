const { app, BrowserWindow, ipcMain, clipboard, shell, Menu } = require('electron');
const path = require('path');

const URL_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
let win;

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 860,
    minWidth: 420,
    minHeight: 500,
    title: 'Báo cáo công việc – Lino',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
}

async function call(url, opts) {
  if (!URL_RE.test(String(url))) return { ok: false, error: 'Link kết nối không đúng dạng' };
  const res = await fetch(url, { redirect: 'follow', ...opts });
  const text = await res.text();
  try { return JSON.parse(text); }
  catch { return { ok: false, error: 'Máy chủ trả về dữ liệu lạ (mã ' + res.status + '). Link có thể chưa được triển khai cho "Bất kỳ ai".' }; }
}

ipcMain.handle('bccv:post', (_e, url, body) =>
  call(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: String(body) }));
ipcMain.handle('bccv:ping', (_e, url) => call(url, { method: 'GET' }));
ipcMain.handle('bccv:copy', (_e, text) => { clipboard.writeText(String(text)); return true; });

app.whenReady().then(() => {
  createWindow();
  if (app.isPackaged) {
    try {
      const { autoUpdater } = require('electron-updater');
      autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    } catch (e) { /* không có mạng hoặc chưa có bản mới */ }
  }
});

app.on('window-all-closed', () => app.quit());
