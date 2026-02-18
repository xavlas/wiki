#!/bin/bash
# hello: Cleanup script to free up ports used by the app

echo "🧹 Cleaning up copilot-chat-companion processes...\n"

ports=(3001 8000)

for port in "${ports[@]}"; do
  echo "Checking port $port..."
  
  if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
    pid=$(lsof -t -i :$port)
    echo "  Found process using port $port (PID: $pid)"
    
    read -p "  Kill this process? (y/n) " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      kill $pid
      echo "  ✓ Killed PID $pid"
      sleep 1
    else
      echo "  Skipped"
    fi
  else
    echo "  ✓ Port $port is free"
  fi
  echo
done

echo "✅ Cleanup complete!"
