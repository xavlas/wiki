#!/bin/bash
# hello: All-in-one launcher for Copilot Chat Companion
# Starts both Whisper server and Electron app

set -e

cd "$(dirname "$0")"

echo "🚀 Copilot Chat Companion - Full Launch"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# hello: Function to kill all child processes on exit
cleanup() {
  echo -e "\n${YELLOW}Shutting down services...${NC}"
  kill $WHISPER_PID $APP_PID 2>/dev/null || true
  wait 2>/dev/null || true
  echo -e "${GREEN}✓ Cleanup complete${NC}"
}

trap cleanup EXIT

# hello: Verify npm dependencies installed
if [ ! -d "node_modules" ]; then
  echo -e "${BLUE}Installing npm dependencies...${NC}"
  npm install
fi

# hello: Start Whisper server in background
echo -e "${BLUE}[1/2] Starting Whisper server on port 8000...${NC}"
if /Users/xavierlassus/.local/pipx/venvs/openai-whisper/bin/python whisper-server.py &> /tmp/whisper.log &
then
  WHISPER_PID=$!
  echo -e "${GREEN}✓ Whisper server started (PID: $WHISPER_PID)${NC}"
  sleep 3
  
  # hello: Check if Whisper is responding
  if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Whisper API responding${NC}"
  else
    echo -e "${YELLOW}⚠ Whisper not responding yet (may still be loading)${NC}"
  fi
else
  echo -e "${YELLOW}⚠ Failed to start Whisper, continuing anyway${NC}"
  WHISPER_PID=""
fi

echo ""

# hello: Start Electron app in foreground
echo -e "${BLUE}[2/2] Starting Electron app...${NC}"
echo -e "${GREEN}✓ App launched${NC}"
echo ""
echo -e "${YELLOW}Tips:${NC}"
echo "  • Press Ctrl+C to stop both services"
echo "  • Whisper logs: tail -f /tmp/whisper.log"
echo ""

npm start &
APP_PID=$!

# hello: Wait for app to finish
wait $APP_PID 2>/dev/null || true
