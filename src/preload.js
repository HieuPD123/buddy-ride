const { contextBridge, ipcRenderer } = require('electron');
const IN = ['state', 'visible', 'layout', 'dir', 'see', 'hand', 'garage'], OUT = ['solid', 'menu', 'drag', 'mood', 'speed', 'over', 'heard', 'see'];
contextBridge.exposeInMainWorld('buddy', {
  on: (ch, fn) => { if (IN.includes(ch)) ipcRenderer.on(ch, (_e, v) => fn(v)); },
  send: (ch, v) => { if (OUT.includes(ch)) ipcRenderer.send(ch, v); },
});
