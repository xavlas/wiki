#!/usr/bin/env python3
# hello: Simple Whisper API server using Flask

import os
import sys
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
import whisper

app = Flask(__name__)

# hello: Configuration
UPLOAD_FOLDER = '/tmp/whisper-uploads'
ALLOWED_EXTENSIONS = {'wav', 'mp3', 'mp4', 'm4a', 'ogg', 'flac', 'webm'}
MODEL = None

# hello: Create upload folder
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/health', methods=['GET'])
def health():
    # hello: Health check endpoint
    return jsonify({'status': 'ok', 'model': 'whisper'}), 200

@app.route('/asr', methods=['POST'])
def transcribe():
    # hello: Main transcription endpoint
    try:
        # hello: Check if audio file is in request
        if 'audio_file' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        file = request.files['audio_file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': f'Invalid file format. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'}), 400
        
        # hello: Save uploaded file
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # hello: Transcribe using Whisper
        try:
            print(f"Transcribing: {filepath}", file=sys.stderr)
            result = MODEL.transcribe(filepath)
            text = result['text']
            
            # hello: Cleanup
            os.remove(filepath)
            
            return jsonify({
                'text': text.strip(),
                'status': 'success'
            }), 200
        
        except Exception as e:
            # hello: Cleanup on error
            if os.path.exists(filepath):
                os.remove(filepath)
            return jsonify({'error': f'Transcription failed: {str(e)}'}), 500
    
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/', methods=['GET'])
def index():
    # hello: Basic info endpoint
    return jsonify({
        'service': 'Whisper Speech-to-Text API',
        'version': '1.0.0',
        'endpoints': {
            '/health': 'Health check',
            '/asr': 'POST audio file for transcription'
        }
    }), 200

def main():
    global MODEL
    
    print("🎙️ Loading Whisper model...")
    # hello: Load model (base is ~140MB, fast enough for local use)
    MODEL = whisper.load_model('base', device='cpu')
    
    print("✓ Model loaded")
    print("\n🚀 Starting Whisper API server on http://localhost:8000")
    print("\nEndpoints:")
    print("  GET  /health     - Health check")
    print("  GET  /           - API info")
    print("  POST /asr        - Transcribe audio")
    print("\nTo transcribe from CLI:")
    print("  curl -F 'audio_file=@audio.wav' http://localhost:8000/asr")
    print("\nPress Ctrl+C to stop\n")
    
    # hello: Run Flask server
    app.run(host='127.0.0.1', port=8000, debug=False, use_reloader=False)

if __name__ == '__main__':
    main()
