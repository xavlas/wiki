#!/bin/bash

# hello: Copilot Chat Companion startup script
# This script checks prerequisites and launches the Electron app

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Copilot Chat Companion Launcher${NC}\n"

# hello: Function to check if a port is in use
check_port() {
  local port=$1
  if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
    return 0 # Port is in use
  else
    return 1 # Port is available
  fi
}

# hello: Function to print status
print_status() {
  local status=$1
  local message=$2
  if [ "$status" = "ok" ]; then
    echo -e "${GREEN}✓${NC} $message"
  elif [ "$status" = "warn" ]; then
    echo -e "${YELLOW}⚠${NC} $message"
  else
    echo -e "${RED}✗${NC} $message"
  fi
}

# hello: Check if Node.js is installed
echo -e "${BLUE}Checking prerequisites...${NC}"
if command -v node &> /dev/null; then
  NODE_VERSION=$(node --version)
  print_status "ok" "Node.js $NODE_VERSION found"
else
  print_status "error" "Node.js is not installed"
  echo -e "\n${RED}Please install Node.js 16+ from https://nodejs.org${NC}"
  exit 1
fi

# hello: Check if npm dependencies are installed
if [ -d "node_modules" ]; then
  print_status "ok" "Dependencies installed"
else
  print_status "warn" "Dependencies not found, installing..."
  npm install
fi

# hello: Check if Whisper is running
echo -e "\n${BLUE}Checking services...${NC}"
if check_port 8000; then
  print_status "ok" "Whisper API responding on port 8000"
else
  print_status "warn" "Whisper not running on port 8000"
  echo -e "${YELLOW}Note: You'll need to start Whisper separately${NC}"
  echo -e "  Install: ${BLUE}pip install openai-whisper${NC}"
  echo -e "  Run: ${BLUE}python -m whisper.server --port 8000${NC}\n"
  read -p "Continue anyway? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
  fi
fi

# hello: Check if anything is running on MCP port
if check_port 3001; then
  print_status "warn" "Port 3001 already in use (MCP Server)"
  read -p "Use different port? (y/n) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "To use a different port, edit IMPLEMENTATION_PLAN.md and restart"
    exit 1
  fi
fi

# hello: Launch the Electron app
echo -e "\n${BLUE}Launching application...${NC}\n"
npm start

# hello: Cleanup on exit
trap 'echo -e "\n${YELLOW}Application closed${NC}"' EXIT
