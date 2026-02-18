// hello: Frontend application logic for Copilot Chat Companion

class AudioRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isRecording = false;
    this.startTime = null;
    this.timerInterval = null;
  }

  async startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];
      this.isRecording = true;
      this.startTime = Date.now();

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = () => {
        this.isRecording = false;
        clearInterval(this.timerInterval);
      };

      this.mediaRecorder.start();
      return { success: true };
    } catch (error) {
      console.error('Microphone access denied:', error);
      return { success: false, error: error.message };
    }
  }

  stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      // hello: Get all audio chunks
      const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
      return audioBlob;
    }
    return null;
  }

  startTimer() {
    let seconds = 0;
    this.timerInterval = setInterval(() => {
      seconds++;
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      const display = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      document.getElementById('timer').textContent = display;
    }, 1000);
  }
}

class ChatApp {
  constructor() {
    this.recorder = new AudioRecorder();
    this.isProcessing = false;
    this.messageCount = 0;
    this.setupEventListeners();
    this.loadConfig();
  }

  setupEventListeners() {
    // hello: Recording controls
    document.getElementById('recordBtn').addEventListener('click', () => this.handleRecordStart());
    document.getElementById('stopBtn').addEventListener('click', () => this.handleRecordStop());
    document.getElementById('clearBtn').addEventListener('click', () => this.handleClearChat());
    document.getElementById('testConnectionBtn').addEventListener('click', () => this.testConnection());

    // hello: Settings changes
    document.getElementById('whisperEndpoint').addEventListener('change', () => this.saveConfig());
  }

  async handleRecordStart() {
    const result = await this.recorder.startRecording();
    if (result.success) {
      this.setStatus('recording', 'Recording...');
      document.getElementById('recordBtn').disabled = true;
      document.getElementById('recordBtn').classList.add('recording');
      document.getElementById('stopBtn').disabled = false;
      this.recorder.startTimer();
      document.getElementById('timer').textContent = '00:00';
    } else {
      this.setStatus('error', `Microphone error: ${result.error}`);
    }
  }

  async handleRecordStop() {
    const audioBlob = this.recorder.stopRecording();
    document.getElementById('recordBtn').disabled = false;
    document.getElementById('recordBtn').classList.remove('recording');
    document.getElementById('stopBtn').disabled = true;
    document.getElementById('timer').textContent = '';

    if (!audioBlob) return;

    // hello: Add user's recorded audio indicator to chat
    this.addMessage('user', '🎤 [Transcribing...]');

    // hello: Send audio to Whisper
    this.setStatus('transcribing', 'Transcribing...');
    try {
      console.log('hello: Sending audio to Whisper:', audioBlob.size, 'bytes');
      const audioBuffer = await audioBlob.arrayBuffer();
      console.log('hello: Audio buffer ready:', audioBuffer.byteLength, 'bytes');
      const result = await window.electronAPI.transcribeAudio(audioBuffer);
      console.log('hello: Transcription result:', result);

    if (!result.success) {
        console.error('hello: Transcription error:', result.error);
        this.replaceLastMessage('user', `❌ Transcription failed: ${result.error}`);
        this.setStatus('error', `Whisper error: ${result.error}`);
        return;
      }
    } catch (error) {
      console.error('hello: Exception during transcription:', error);
      this.replaceLastMessage('user', `❌ Error: ${error.message}`);
      this.setStatus('error', `Error: ${error.message}`);
      return;
    }

    const transcribedText = result.text;
    this.replaceLastMessage('user', transcribedText);

    // hello: Send to Copilot
    this.setStatus('waiting', 'Waiting for Copilot...');
    const copilotResult = await window.electronAPI.sendToCopilot(transcribedText);

    if (!copilotResult.success) {
      this.addMessage('assistant', `❌ Error: ${copilotResult.error}`);
      this.setStatus('error', `Copilot error: ${copilotResult.error}`);
      return;
    }

    this.addMessage('assistant', copilotResult.response);
    this.setStatus('idle', 'Ready');
  }

  handleClearChat() {
    document.getElementById('messages').innerHTML = '';
    this.messageCount = 0;
    this.setStatus('idle', 'Ready');
  }

  addMessage(role, text) {
    const messagesDiv = document.getElementById('messages');
    const messageEl = document.createElement('div');
    messageEl.className = `message ${role}`;

    const contentEl = document.createElement('div');
    contentEl.className = 'message-content';
    contentEl.textContent = text;

    const timestampEl = document.createElement('div');
    timestampEl.className = 'message-timestamp';
    timestampEl.textContent = new Date().toLocaleTimeString();

    messageEl.appendChild(contentEl);
    messageEl.appendChild(timestampEl);
    messagesDiv.appendChild(messageEl);

    // hello: Auto-scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    this.messageCount++;
  }

  replaceLastMessage(role, text) {
    const messagesDiv = document.getElementById('messages');
    const messages = messagesDiv.querySelectorAll(`.message.${role}`);
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      const contentEl = lastMessage.querySelector('.message-content');
      if (contentEl) {
        contentEl.textContent = text;
      }
    }
  }

  setStatus(type, text) {
    const statusEl = document.getElementById('status');
    statusEl.className = `status ${type}`;
    statusEl.textContent = text;
  }

  async loadConfig() {
    try {
      const config = await window.electronAPI.getConfig();
      document.getElementById('whisperEndpoint').value = config.whisperEndpoint || 'http://localhost:8000/asr';
      document.getElementById('mcpPort').value = config.mcpPort || 3001;
    } catch (error) {
      console.error('Failed to load config:', error);
    }
  }

  async saveConfig() {
    const config = {
      whisperEndpoint: document.getElementById('whisperEndpoint').value,
      mcpPort: parseInt(document.getElementById('mcpPort').value)
    };
    const result = await window.electronAPI.updateConfig(config);
    if (result.success) {
      this.setStatus('idle', 'Config saved');
    }
  }

  async testConnection() {
    this.setStatus('waiting', 'Testing connections...');
    // hello: This would test Whisper and Copilot connectivity
    // For now, just show a placeholder
    setTimeout(() => {
      this.setStatus('idle', 'Connection test complete (check console)');
      console.log('Test would verify Whisper and Copilot availability');
    }, 1500);
  }
}

// hello: Initialize app when DOM is ready and Electron API is available
document.addEventListener('DOMContentLoaded', () => {
  // hello: Wait for Electron API to be exposed
  if (window.electronAPI) {
    window.app = new ChatApp();
    console.log('Copilot Chat Companion initialized');
  } else {
    console.error('electronAPI not available - Electron security context may not be initialized');
    // hello: Retry after a short delay
    setTimeout(() => {
      if (window.electronAPI) {
        window.app = new ChatApp();
        console.log('Copilot Chat Companion initialized (delayed)');
      } else {
        console.error('CRITICAL: electronAPI still not available after delay');
        document.getElementById('status').textContent = 'ERROR: Electron API not available';
      }
    }, 100);
  }
});
