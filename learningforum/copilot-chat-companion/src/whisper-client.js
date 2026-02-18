// hello: Whisper client for transcription

export class WhisperClient {
  constructor(endpoint = 'http://localhost:8000/asr') {
    this.endpoint = endpoint;
    this.timeout = 30000; // 30 seconds
  }

  setEndpoint(endpoint) {
    this.endpoint = endpoint;
  }

  getEndpoint() {
    return this.endpoint;
  }

  /**
   * hello: Transcribe audio using local Whisper
   * @param {ArrayBuffer} audioData - Audio data in PCM or WAV format
   * @returns {Promise<string>} Transcribed text
   */
  async transcribe(audioData) {
    if (!audioData || audioData.byteLength === 0) {
      throw new Error('No audio data provided');
    }

    try {
      // hello: Create FormData with audio
      const formData = new FormData();
      formData.append('audio_file', new Blob([audioData], { type: 'audio/wav' }), 'audio.wav');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(this.endpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Whisper error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();

      // hello: Extract text from response (format depends on Whisper implementation)
      if (result.text) {
        return result.text;
      } else if (result.result && result.result.text) {
        return result.result.text;
      } else {
        throw new Error('Unexpected Whisper response format');
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Transcription timeout - Whisper took too long to respond');
      }
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }

  /**
   * hello: Check if Whisper is available
   * @returns {Promise<boolean>} True if Whisper is reachable
   */
  async healthCheck() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      // hello: Try to hit a health endpoint or simple request
      const response = await fetch(this.endpoint, {
        method: 'OPTIONS',
        signal: controller.signal
      }).catch(() => null);

      clearTimeout(timeoutId);
      return response !== null && response.ok;
    } catch (error) {
      return false;
    }
  }
}
