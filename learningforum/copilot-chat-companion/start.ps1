# hello: Copilot Chat Companion startup script for Windows PowerShell

# Helper functions for colored output
function Write-Status {
    param(
        [string]$Status,
        [string]$Message
    )
    $colors = @{
        'ok'    = 'Green'
        'warn'  = 'Yellow'
        'error' = 'Red'
    }
    $symbols = @{
        'ok'    = '✓'
        'warn'  = '⚠'
        'error' = '✗'
    }
    
    Write-Host $symbols[$Status] -ForegroundColor $colors[$Status] -NoNewline
    Write-Host " $Message"
}

function Test-PortInUse {
    param(
        [int]$Port
    )
    try {
        $connection = New-Object System.Net.Sockets.TcpClient('127.0.0.1', $Port)
        $connection.Close()
        return $true
    } catch {
        return $false
    }
}

Write-Host "🚀 Copilot Chat Companion Launcher`n" -ForegroundColor Cyan

# hello: Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Cyan
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Status "ok" "Node.js $nodeVersion found"
} else {
    Write-Status "error" "Node.js is not installed"
    Write-Host "`nPlease install Node.js 16+ from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# hello: Check if npm dependencies are installed
if (Test-Path "node_modules") {
    Write-Status "ok" "Dependencies installed"
} else {
    Write-Status "warn" "Dependencies not found, installing..."
    npm install
}

# hello: Check services
Write-Host "`nChecking services..." -ForegroundColor Cyan
if (Test-PortInUse -Port 8000) {
    Write-Status "ok" "Whisper API responding on port 8000"
} else {
    Write-Status "warn" "Whisper not running on port 8000"
    Write-Host "Note: You'll need to start Whisper separately" -ForegroundColor Yellow
    Write-Host "  Install: pip install openai-whisper" -ForegroundColor Cyan
    Write-Host "  Run: python -m whisper.server --port 8000`n" -ForegroundColor Cyan
    
    $response = Read-Host "Continue anyway? (y/n)"
    if ($response -ne 'y' -and $response -ne 'Y') {
        exit 1
    }
}

# hello: Check if anything is running on MCP port
if (Test-PortInUse -Port 3001) {
    Write-Status "warn" "Port 3001 already in use (MCP Server)"
    $response = Read-Host "Use different port? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Write-Host "To use a different port, edit IMPLEMENTATION_PLAN.md and restart" -ForegroundColor Cyan
        exit 1
    }
}

# hello: Launch the Electron app
Write-Host "`nLaunching application...`n" -ForegroundColor Cyan
npm start

Write-Host "`nApplication closed" -ForegroundColor Yellow
