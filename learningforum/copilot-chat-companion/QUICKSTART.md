# Quick Start Guide

## 🚀 Launching the App

### macOS / Linux

**Option 1: Using the startup script** (recommended)
```bash
chmod +x start.sh
./start.sh
```

**Option 2: Using npm**
```bash
npm run launch
```

**Option 3: Direct launch**
```bash
npm start
```

---

### Windows

**Option 1: Using PowerShell script** (recommended)
```powershell
powershell -ExecutionPolicy Bypass -File start.ps1
```

**Option 2: Using npm**
```cmd
npm run launch:ps
```

**Option 3: Direct launch**
```cmd
npm start
```

---

## 📋 Prerequisites

Before launching, ensure you have:

### 1. Node.js 16+
```bash
node --version  # Should show v16.0.0 or higher
```

If not installed: https://nodejs.org

### 2. Whisper Running Locally
```bash
# Whisper is already installed! Just run the server:
python3 whisper-server.py
```

This starts a Flask server on port 8000 that exposes Whisper as a REST API.

The app will work without Whisper, but transcription won't function.

### 3. VS Code with Copilot (for MCP integration)
- Have VS Code open with Copilot installed
- MCP Server will auto-connect on port 3001

---

## 🎯 What the Startup Scripts Do

Both `start.sh` and `start.ps1` automatically:

✅ Check Node.js is installed  
✅ Verify npm dependencies exist  
✅ Detect if Whisper is running  
✅ Check if ports are available  
✅ Launch the Electron app  

If something is missing, the script will:
- Show which service is missing
- Ask if you want to continue anyway
- Provide installation instructions

---

## 🎤 Using the App

1. Click **Record** button
2. Speak your question
3. Click **Stop** when done
4. Wait for transcription + Copilot response
5. See answer in chat history

---

## ⚙️ Configuration

Settings available in the app via ⚙️ panel:
- **Whisper Endpoint**: http://localhost:8000/asr
- **MCP Server Port**: 3001

---

## 🐛 Troubleshooting

### App won't start
- Check Node.js: `node --version`
- Reinstall deps: `rm -rf node_modules && npm install`
- Check ports: `lsof -i :3001`

### Whisper not working
- Install: `pip install openai-whisper`
- Run: `python -m whisper.server --port 8000`
- Check: `curl http://localhost:8000/health`

### Copilot not responding
- Ensure VS Code is open
- Copilot extension must be installed
- MCP port 3001 must be available

---

**First time?** Just run `./start.sh` (or `npm run launch`) and follow the prompts! 🚀
