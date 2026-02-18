# Design Document: Copilot Chat Companion

**Date:** 18 février 2026  
**Status:** Approved  
**Version:** 1.0

## 1. Overview

A lightweight **Electron application** that provides hands-free interaction with Copilot through voice input. Users speak into their microphone, the app transcribes audio to text via local Whisper, sends it to a built-in MCP Server which connects to Copilot, and displays short text responses.

**Core Value:** Enable quick, voice-first conversations with Copilot without leaving your workflow.

---

## 2. Architecture

### High-Level Flow
```
User speaks
    ↓
Electron App (Web Audio API)
    ↓
Whisper Local (HTTP POST)
    ↓
Transcribed Text
    ↓
MCP Server (embedded in Electron)
    ↓
Copilot via VS Code
    ↓
Text Response
    ↓
Display in UI
```

### Technology Stack
- **Frontend:** Vanilla JavaScript + HTML5 + CSS3
- **Desktop Framework:** Electron
- **Voice Transcription:** Whisper (local HTTP endpoint)
- **Copilot Integration:** MCP Server (built-in)
- **Package Manager:** npm
- **Build Tool:** Webpack (optional minimal setup)

---

## 3. File Structure

```
copilot-chat-companion/
├── main.js                      # Electron main process
├── preload.js                   # Preload script for IPC
├── src/
│   ├── index.html               # Main UI
│   ├── styles.css               # Styling
│   ├── app.js                   # Frontend logic (audio capture, UI updates)
│   ├── whisper-client.js        # Whisper API client
│   └── mcp-server.js            # Embedded MCP server
├── package.json
├── .gitignore
└── README.md
```

---

## 4. Core Components

### 4.1 Electron Main Process (`main.js`)
- Creates Electron window (800x600, resizable)
- Initializes MCP Server in background
- Handles IPC between renderer and main process
- Manages Whisper API configuration

### 4.2 Audio Capture (`app.js`)
- **Record button:** Starts/stops audio recording
- **Web Audio API:** Captures microphone stream
- **Format:** WAV format (required by Whisper)
- **Error handling:** Microphone permission requests

### 4.3 Whisper Client (`whisper-client.js`)
- HTTP POST to local Whisper endpoint (default: `http://localhost:8000/asr`)
- Sends audio as multipart form data
- Returns transcribed text
- Error handling: Network timeouts, format errors

### 4.4 MCP Server (`mcp-server.js`)
- Listens on a local port (default: 3001)
- Accepts text queries from renderer process
- Makes SSE connection to Copilot (assumes VS Code is running)
- Returns streamed or full responses
- Keeps conversation context minimal per request

### 4.5 UI (`index.html` + `styles.css`)
- **Record button:** Large, visible, mic icon
- **Transcription display:** Shows recognized text
- **Chat history:** Scrollable list of exchanges
- **Status indicators:** Recording, transcribing, waiting for response
- **Configuration panel:** Whisper endpoint URL, MCP port (collapsible)

---

## 5. Data Flow

### Happy Path: Voice Question → Answer
1. User clicks "Record" button
2. App captures audio from microphone (until "Stop" clicked)
3. Audio encoded as WAV, sent to Whisper HTTP endpoint
4. Whisper returns transcribed text
5. Renderer process sends text to MCP Server via IPC
6. MCP Server calls Copilot API (assumes VS Code session)
7. Copilot response streamed or returned in full
8. UI displays response + adds to chat history

### Error Cases
- **Microphone denied:** Show permission error, disable record button
- **Whisper offline:** Show "Whisper unavailable" message, suggest starting Whisper
- **Whisper returns error:** Display error message, keep recording available
- **Copilot unavailable:** Show "Copilot not connected" message
- **Network timeout:** Show timeout message with retry button

---

## 6. Configuration

### Environment Variables (Optional)
```bash
WHISPER_ENDPOINT=http://localhost:8000/asr
MCP_SERVER_PORT=3001
```

### User-Configurable Settings (UI)
- Whisper endpoint URL
- MCP server port
- Clear chat history button
- Test connection buttons

---

## 7. Testing Strategy

### Unit Tests
- Whisper client: request formatting, response parsing
- MCP server: connection handling, response formatting
- Audio handler: WAV encoding, buffer management

### Integration Tests
- End-to-end: voice → transcription → response display
- Whisper + MCP connection: verify flow with mocked services

### Manual Testing
- Microphone permissions flow
- Network error handling
- Long conversations (context handling)
- Shutdown/restart gracefully

---

## 8. Success Criteria

✅ **MVP Delivered When:**
1. User can click "Record" and speak
2. Audio transcribed via Whisper and displayed
3. Transcription sent to Copilot via MCP Server
4. Response displayed in UI within 5 seconds
5. No crashes on error (graceful error messages)
6. Can handle 5+ exchanges per session

---

## 9. Out of Scope (Future)

- Audio output (text-to-speech)
- Conversation memory across sessions
- Custom Copilot prompts/system messages
- Voice activity detection (VAD) for auto-stop
- Export chat history
- Dark mode

---

## 10. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Whisper offline | App unusable | Show clear error, document setup steps |
| VS Code not running | No Copilot connection | Graceful error, user knows they need VS Code open |
| MCP Server crashes | Loss of responses | Restart handler, error recovery in UI |
| Long audio files | Slow transcription | Add progress indicator, document audio length limits |

---

## Approval

✅ **Approved by:** User (18 février 2026)

Next: Transition to implementation planning.
