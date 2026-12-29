// ゲームに渡すのは、決まったファイルの読み書き・画面の大きさ・写真の保存だけ（Node の機能は渡さない）
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('gelandeDesktop', {
  persist: text => ipcRenderer.send('save:persist', String(text || '')),
  restore: () => ipcRenderer.sendSync('save:restore'),
  store: (name, text) => ipcRenderer.sendSync('store:save', String(name), String(text)),
  load: name => ipcRenderer.sendSync('store:load', String(name)),
  photo: (name, data) => ipcRenderer.invoke('photo:save', String(name), data),
  zoom: z => ipcRenderer.send('view:zoom', +z),
  full: on => ipcRenderer.send('view:full', !!on),
  isFull: () => ipcRenderer.sendSync('view:isFull'),
  platform: process.platform,
});
