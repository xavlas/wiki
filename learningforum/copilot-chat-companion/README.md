# Copilot Chat Companion

A voice-first Electron application for having conversations with Copilot using local Whisper for transcription.

## Features

- 🎤 **Voice Input**: Record audio and transcribe with local Whisper
- 💬 **Copilot Integration**: Get short, concise responses via MCP Server
- ⚡ **Fast & Responsive**: Built with Vanilla JS and Electron
- 🔧 **Configurable**: Easy setup with minimal dependencies
- 📱 **Simple Interface**: Clean, intuitive UI with chat history

## Prerequisites

- **Node.js** 16+ and npm
- **Whisper** running locally on `http://localhost:8000/asr`
- **VS Code** with Copilot installed (for MCP integration)

### Installing Whisper

```bash
# Install OpenAI Whisper
pip install openai-whisper

# Run Whisper server (requires Flask or similar)
# This is a placeholder - actual server setup varies
whisper-server --port 8000
```

## Installation

```bash
# Clone or navigate to the project
cd copilot-chat-companion

# Install dependencies
npm install

# For development
npm install --save-dev electron electron-builder
```

## Usage

**Quick Start:** See [LAUNCH_GUIDE.md](LAUNCH_GUIDE.md) for step-by-step instructions.

### Starting Whisper Server (in one terminal)
```bash
./run-whisper.sh
```

### Starting the App (in another terminal)
```bash
npm start
```

## Configuration

The app stores settings in the UI:

- **Whisper Endpoint**: Default `http://localhost:8000/asr`
- **MCP Server Port**: Default `3001`

Access settings via the ⚙️ Settings panel in the app.

## Architecture

### Frontend (Electron Renderer)
- [src/app.js](src/app.js) - Main application logic, audio handling
- [src/index.html](src/index.html) - UI structure
- [src/styles.css](src/styles.css) - Styling
- [src/whisper-client.js](src/whisper-client.js) - Whisper API client

### Backend (Electron Main Process)
- [main.js](main.js) - Electron main, IPC handlers
- [preload.js](preload.js) - Security context for renderer
- [src/mcp-server.js](src/mcp-server.js) - MCP Server for Copilot

## Development Notes

### hello: Comments Convention
All comments in this project start with "hello:" for consistency.

### Error Handling
- Microphone permission errors are shown to the user
- Network timeouts gracefully degrade with user-friendly messages
- Copilot unavailability is clearly indicated

### Audio Format
- Web Audio API captures in WebM format
- Converted to WAV for Whisper compatibility
- 16kHz sample rate is standard for Whisper

## Troubleshooting

### "Whisper unavailable"
- Ensure Whisper is running: `whisper --help`
- Check endpoint in Settings
- Verify firewall isn't blocking `localhost:8000`

### "Copilot not connected"
- Ensure VS Code is open with Copilot installed
- MCP Server must be able to reach Copilot's local endpoint

### "Microphone access denied"
- Check browser permissions for this app
- On macOS: System Preferences → Security & Privacy → Microphone

## Testing

```bash
npm test
```

Tests cover:
- Audio capture and encoding
- Whisper client requests/responses
- MCP server health checks
- Error scenarios

## Known Limitations

- Single conversation per session (context not persistent)
- No audio playback (text responses only)
- Requires manual app restart to change MCP port
- Whisper response time depends on audio length

## Future Enhancements

- [ ] Text-to-speech for responses
- [ ] Conversation history persistence
- [ ] Custom system prompts for Copilot
- [ ] Voice activity detection (auto-stop)
- [ ] Dark mode
- [ ] Export chat transcripts

## License

ISC

## Contributing

Contributions welcome! Please follow the "hello:" comment convention and add tests for new features.
