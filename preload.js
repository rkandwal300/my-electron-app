import os from 'os';
import path from 'path';
import { contextBridge, ipcRenderer } from 'electron';
import Toastify from 'toastify-js';

contextBridge.exposeInMainWorld('os', {
  homedir: () => os.homedir(),
});

contextBridge.exposeInMainWorld('path', {
  join: (...args) => path.join(...args),
});

contextBridge.exposeInMainWorld('ipcRenderer', {
  send: (channel, data) => ipcRenderer.send(channel, data),
  on: (channel, func) =>
    ipcRenderer.on(channel, (event, ...args) => func(...args)),
});

contextBridge.exposeInMainWorld('Toastify', {
  toast: (options) => Toastify(options).showToast(),
});

// expose Buffer conversion
contextBridge.exposeInMainWorld('bufferUtils', {
  fromArrayBuffer: (arrayBuffer) => {
    return Buffer.from(arrayBuffer);
  }
});