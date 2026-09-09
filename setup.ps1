<#
.SYNOPSIS
    Install the AI knowledge-wiki skills and configuration on a local Windows machine.

.DESCRIPTION
    1. Copies the wiki skills into the AI agent's skills directory
       (~/.agents/skills for GitHub Copilot, and/or ~/.claude/skills for Claude Code).
    2. Writes ~/.obsidian-wiki/config pointing the skills at this repo's vault.

.PARAMETER Target
    Which agent host to install for: 'copilot', 'claude', or 'auto' (default).
    'auto' installs for Copilot, and also Claude Code if ~/.claude exists.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File install\setup.ps1

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File install\setup.ps1 -Target claude
#>
[CmdletBinding()]
param(
    [ValidateSet('auto', 'copilot', 'claude')]
    [string]$Target = 'auto'
)

$ErrorActionPreference = 'Stop'

# --- Resolve paths -----------------------------------------------------------
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot  = Split-Path -Parent $ScriptDir
$VaultPath = Join-Path $RepoRoot 'vault'
$SkillsSrc = Join-Path $ScriptDir 'skills'

if (-not (Test-Path -LiteralPath $VaultPath)) {
    throw "vault not found at $VaultPath. Run this script from inside the cloned repo (install\setup.ps1)."
}
if (-not (Test-Path -LiteralPath $SkillsSrc)) {
    throw "skills not found at $SkillsSrc"
}

# --- Decide targets ----------------------------------------------------------
$installCopilot = $false
$installClaude  = $false

switch ($Target) {
    'copilot' { $installCopilot = $true }
    'claude'  { $installClaude = $true }
    'auto' {
        $installCopilot = $true
        if (Test-Path -LiteralPath (Join-Path $HOME '.claude')) { $installClaude = $true }
    }
}

# --- Copy skills -------------------------------------------------------------
function Install-Skills {
    param([string]$Dest)
    New-Item -ItemType Directory -Force -Path $Dest | Out-Null
    Copy-Item -Path (Join-Path $SkillsSrc '*') -Destination $Dest -Recurse -Force
    Write-Host "  Skills installed -> $Dest"
}

Write-Host 'Installing wiki skills...'
if ($installCopilot) { Install-Skills -Dest (Join-Path $HOME '.agents\skills') }
if ($installClaude)  { Install-Skills -Dest (Join-Path $HOME '.claude\skills') }

# --- Write config ------------------------------------------------------------
$ConfigDir = Join-Path $HOME '.obsidian-wiki'
New-Item -ItemType Directory -Force -Path $ConfigDir | Out-Null
$ConfigFile = Join-Path $ConfigDir 'config'

# Skills expect forward-slash POSIX-style paths in the config values.
$VaultPosix = $VaultPath -replace '\\', '/'
$RepoPosix  = $RepoRoot  -replace '\\', '/'

@"
OBSIDIAN_VAULT_PATH="$VaultPosix"
OBSIDIAN_WIKI_REPO="$RepoPosix"
"@ | Set-Content -LiteralPath $ConfigFile -Encoding utf8 -NoNewline

Write-Host "  Config written    -> $ConfigFile"

# --- Done --------------------------------------------------------------------
Write-Host ''
Write-Host 'Done. Next steps:'
Write-Host "  1. Open the vault in Obsidian:  $VaultPath"
Write-Host '  2. In VS Code (Copilot Agent) or Claude Code, from the repo, ask: "Run wiki-status"'
Write-Host '  3. See install\SETUP.md for usage and how to add documentation.'
