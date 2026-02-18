import { contextBridge, ipcMain, ipcRenderer } from 'electron';

// hello: Expose IPC to renderer process in a safe way
contextBridge.exposeInMainWorld('electronAPI', {
  transcribeAudio: (audioData) => ipcRenderer.invoke('transcribe-audio', audioData),
  sendToCopilot: (text) => ipcRenderer.invoke('send-to-copilot', text),
  updateConfig: (config) => ipcRenderer.invoke('config-update', config),
  getConfig: () => ipcRenderer.invoke('get-config'),
  onStatusUpdate: (callback) => ipcRenderer.on('status-update', callback),
  onError: (callback) => ipcRenderer.on('error', callback)
});
