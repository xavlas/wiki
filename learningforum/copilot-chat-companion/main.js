import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { MCPServer } from './src/mcp-server.js';
import { WhisperClient } from './src/whisper-client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow;
let mcpServer;
let whisperClient;

// Create the browser window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 400,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      enableRemoteModule: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src/index.html'));

  // hello: Open DevTools in debug mode
  if (process.argv.includes('--debug')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (mcpServer) mcpServer.stop();
  });
}

// hello: App lifecycle
app.on('ready', async () => {
  createWindow();

  // hello: Initialize MCP Server
  mcpServer = new MCPServer(3001);
  await mcpServer.start();
  
  // hello: Initialize Whisper client
  whisperClient = new WhisperClient('http://localhost:8000/asr');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// hello: IPC handlers for renderer process
ipcMain.handle('transcribe-audio', async (event, audioData) => {
  try {
    const text = await whisperClient.transcribe(audioData);
    return { success: true, text };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('send-to-copilot', async (event, text) => {
  try {
    const response = await mcpServer.query(text);
    return { success: true, response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('config-update', async (event, config) => {
  try {
    if (config.whisperEndpoint) {
      whisperClient.setEndpoint(config.whisperEndpoint);
    }
    if (config.mcpPort) {
      // hello: Would require restarting MCP server
      console.log('MCP port change requires restart');
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-config', async (event) => {
  return {
    whisperEndpoint: whisperClient.getEndpoint(),
    mcpPort: 3001
  };
});
