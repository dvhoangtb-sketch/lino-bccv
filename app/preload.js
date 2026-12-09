const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bccv', {
  post: (url, body) => ipcRenderer.invoke('bccv:post', url, body),
  ping: (url) => ipcRenderer.invoke('bccv:ping', url),
  copy: (text) => ipcRenderer.invoke('bccv:copy', text),
});
