// ゲームに渡すのは、セーブのファイルの読み書きだけ（Node の機能は渡さない）
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('gelandeDesktop', {
  persist: text => ipcRenderer.send('save:persist', String(text || '')),
  restore: () => ipcRenderer.sendSync('save:restore'),
  platform: process.platform,
});
