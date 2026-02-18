# hello: All-in-one launcher for Copilot Chat Companion (PowerShell)
# Starts both Whisper server and Electron app

$ErrorActionPreference = "Stop"

function Cleanup {
    Write-Host "`nShutting down services..." -ForegroundColor Yellow
    if ($whisperProcess) {
        Stop-Process -Id $whisperProcess.Id -ErrorAction SilentlyContinue
    }
    if ($appProcess) {
        Stop-Process -Id $appProcess.Id -ErrorAction SilentlyContinue
    }
    Write-Host "Cleanup complete" -ForegroundColor Green
}

$null = Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action { Cleanup }

Write-Host "🚀 Copilot Chat Companion - Full Launch" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# hello: Verify npm dependencies installed
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing npm dependencies..." -ForegroundColor Cyan
    npm install
}

# hello: Try to start Whisper server in background
Write-Host "[1/2] Starting Whisper server on port 8000..." -ForegroundColor Cyan

try {
    $whisperProcess = Start-Process -FilePath "python3" `
        -ArgumentList "whisper-server.py" `
        -PassThru `
        -NoNewWindow `
        -RedirectStandardOutput "$env:TEMP\whisper.log"
    
    Write-Host "✓ Whisper server started (PID: $($whisperProcess.Id))" -ForegroundColor Green
    
    Start-Sleep -Seconds 3
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 2
        Write-Host "✓ Whisper API responding" -ForegroundColor Green
    }
    catch {
        Write-Host "⚠ Whisper not responding yet (may still be loading)" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "⚠ Failed to start Whisper, continuing anyway" -ForegroundColor Yellow
}

Write-Host ""

# hello: Start Electron app in foreground
Write-Host "[2/2] Starting Electron app..." -ForegroundColor Cyan
Write-Host "✓ App launching" -ForegroundColor Green
Write-Host ""

Write-Host "Tips:" -ForegroundColor Yellow
Write-Host "  • Press Ctrl+C to stop all services"
Write-Host "  • Whisper logs: Get-Content `$env:TEMP\whisper.log -Wait"
Write-Host ""

$appProcess = Start-Process -FilePath "npm" `
    -ArgumentList "start" `
    -NoNewWindow `
    -PassThru

# hello: Wait for app to finish
$appProcess.WaitForExit()
