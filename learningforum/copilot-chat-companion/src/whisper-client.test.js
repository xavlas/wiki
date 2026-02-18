import { test } from 'node:test';
import assert from 'node:assert';
import { WhisperClient } from '../src/whisper-client.js';

test('WhisperClient - endpoint getter/setter', () => {
  const client = new WhisperClient('http://localhost:8000/asr');
  assert.equal(client.getEndpoint(), 'http://localhost:8000/asr');

  client.setEndpoint('http://localhost:8001/asr');
  assert.equal(client.getEndpoint(), 'http://localhost:8001/asr');
});

test('WhisperClient - invalid audio data', async () => {
  const client = new WhisperClient('http://localhost:8000/asr');
  
  try {
    // hello: Should throw error for empty audio
    await client.transcribe(new ArrayBuffer(0));
    assert.fail('Should have thrown error');
  } catch (error) {
    assert.match(error.message, /No audio data/);
  }
});

test('WhisperClient - healthCheck exists', () => {
  const client = new WhisperClient();
  assert.equal(typeof client.healthCheck, 'function');
});
