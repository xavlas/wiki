<#
.SYNOPSIS
    Install the AI knowledge-wiki skills and configuration on a local Windows machine.

.DESCRIPTION
    1. Asks where the vault (the Obsidian knowledge base) lives - or should be created.
    2. Copies the wiki skills into the AI agent's skills directory
       (~/.copilot/skills for GitHub Copilot, and/or ~/.claude/skills for Claude Code).
    3. Writes ~/.obsidian-wiki/config pointing the skills at that vault.

.PARAMETER Target
    Which agent host to install for: 'copilot', 'claude', or 'auto' (default).
    'auto' installs for Copilot, and also Claude Code if ~/.claude exists.

.PARAMETER VaultPath
    Where the vault is (or should be created). If omitted, the script asks.
    Default answer: the vault already in ~/.obsidian-wiki/config, else <repo>\vault.

.PARAMETER Yes
    Ask no questions: use -VaultPath or the default vault, and create it if missing.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File install\setup.ps1

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File install\setup.ps1 -Target claude -VaultPath D:\wiki\vault

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File install\setup.ps1 -Yes
#>
[CmdletBinding()]
param(
    [ValidateSet('auto', 'copilot', 'claude')]
    [string]$Target = 'auto',
    [string]$VaultPath,
    [switch]$Yes
)

$ErrorActionPreference = 'Stop'

# --- Resolve paths -----------------------------------------------------------
$ScriptDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot   = Split-Path -Parent $ScriptDir
$SkillsSrc  = Join-Path $ScriptDir 'skills'
$ConfigDir  = Join-Path $HOME '.obsidian-wiki'
$ConfigFile = Join-Path $ConfigDir 'config'

if (-not (Test-Path -LiteralPath $SkillsSrc)) {
    throw "skills not found at $SkillsSrc"
}

# Questions only when a person is at the console and did not answer on the command line.
$interactive = (-not $Yes) -and [Environment]::UserInteractive -and (-not [Console]::IsInputRedirected)

# --- Choose the vault --------------------------------------------------------
$defaultVault = Join-Path $RepoRoot 'vault'
if (Test-Path -LiteralPath $ConfigFile) {
    $line = Get-Content -LiteralPath $ConfigFile | Where-Object { $_ -match '^OBSIDIAN_VAULT_PATH=' } | Select-Object -First 1
    if ($line) {
        $prev = ($line -replace '^OBSIDIAN_VAULT_PATH=', '').Trim('"')
        if ($prev) { $defaultVault = $prev -replace '/', '\' }
    }
}

if ($VaultPath) {
    $vaultInput = $VaultPath
} elseif ($interactive) {
    Write-Host 'Where should the vault (the Obsidian knowledge base) be installed?'
    $vaultInput = Read-Host "  Vault path [$defaultVault]"
    if ([string]::IsNullOrWhiteSpace($vaultInput)) { $vaultInput = $defaultVault }
} else {
    $vaultInput = $defaultVault
}

# Expand a leading ~ and make the path absolute.
$vaultInput = $vaultInput.Trim().Trim('"')
if ($vaultInput -eq '~') { $vaultInput = $HOME }
elseif ($vaultInput -match '^~[\\/]') { $vaultInput = Join-Path $HOME $vaultInput.Substring(2) }
if (-not [System.IO.Path]::IsPathRooted($vaultInput)) {
    $vaultInput = Join-Path (Get-Location).Path $vaultInput
}
$VaultPathFull = [System.IO.Path]::GetFullPath($vaultInput)
$VaultPathFull = $VaultPathFull.TrimEnd('\', '/')

$newVault = $false
if (-not (Test-Path -LiteralPath $VaultPathFull)) {
    if ($interactive) {
        $ans = Read-Host "  $VaultPathFull does not exist. Create it? [Y/n]"
        if ($ans -and $ans -notmatch '^[Yy]') { throw 'Aborted: no vault created.' }
    }
    $newVault = $true
}

# Create (or complete) the folder structure. Existing files are never touched.
$dirs = @('concepts', 'entities', 'skills', 'references', 'synthesis', 'journal', 'projects',
          'traceability', '_archives', '.obsidian',
          '_raw\01_meetings', '_raw\02_mails', '_raw\03_teams', '_raw\04_pdf', '_raw\05_documents',
          '_raw\05_documents\confluence', '_raw\06_notes', '_raw\07_reports', '_raw\08_presentations',
          '_raw\09_links', '_raw\10_misc', '_raw\11_repository', '_raw\12_cvs', '_raw\13_transscript')
foreach ($d in $dirs) {
    New-Item -ItemType Directory -Force -Path (Join-Path $VaultPathFull $d) | Out-Null
}
if ($newVault) { Write-Host "  Vault created     -> $VaultPathFull" }
else           { Write-Host "  Vault             -> $VaultPathFull" }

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
    Write-Host "  Skills installed  -> $Dest"
}

Write-Host 'Installing wiki skills...'
if ($installCopilot) { Install-Skills -Dest (Join-Path $HOME '.copilot\skills') }
if ($installClaude)  { Install-Skills -Dest (Join-Path $HOME '.claude\skills') }

# --- Write config ------------------------------------------------------------
New-Item -ItemType Directory -Force -Path $ConfigDir | Out-Null

# Skills expect forward-slash POSIX-style paths in the config values.
$VaultPosix = $VaultPathFull -replace '\\', '/'
$RepoPosix  = $RepoRoot      -replace '\\', '/'

@"
OBSIDIAN_VAULT_PATH="$VaultPosix"
OBSIDIAN_WIKI_REPO="$RepoPosix"
"@ | Set-Content -LiteralPath $ConfigFile -Encoding utf8 -NoNewline

Write-Host "  Config written    -> $ConfigFile"

# --- Done --------------------------------------------------------------------
Write-Host ''
Write-Host 'Done. Next steps:'
Write-Host "  1. Open the vault in Obsidian:  $VaultPathFull"
if (-not (Test-Path -LiteralPath (Join-Path $VaultPathFull 'index.md'))) {
    Write-Host '  2. New vault: in VS Code (Copilot Agent) or Claude Code ask "Run wiki-setup", then "Run wiki-status"'
} else {
    Write-Host '  2. In VS Code (Copilot Agent) or Claude Code, from the repo, ask: "Run wiki-status"'
}
Write-Host '  3. See install\SETUP.md for usage and how to add documentation.'
Write-Host '  4. Traceability (code <-> Jira <-> Confluence version): copy install\hooks\commit-msg to <code-repo>\.git\hooks\ (Git Bash runs it), then see install\TRACEABILITY.md'
