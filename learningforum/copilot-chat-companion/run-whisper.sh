#!/bin/bash
# hello: Whisper API server launcher
# This script handles running the Python server with the correct Python environment

cd "$(dirname "$0")"

# hello: Try to use system python3, otherwise use pipx venv
if python3 -c "import whisper, flask" 2>/dev/null; then
  python3 whisper-server.py
else
  # hello: Fall back to pipx venv
  /Users/xavierlassus/.local/pipx/venvs/openai-whisper/bin/python whisper-server.py
fi
