const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('garage', {
  open: () => ipcRenderer.invoke('garage'),
  pick: (mood, id) => ipcRenderer.invoke('garage-pick', mood, id),
  folder: () => ipcRenderer.invoke('garage-folder'),
  onNews: (fn) => ipcRenderer.on('garage-news', () => fn()),
});
