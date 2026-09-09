#!/usr/bin/env bash
#
# setup.sh — Install the AI knowledge-wiki skills and configuration on a local machine.
#
# What it does:
#   1. Copies the wiki skills into the AI agent's skills directory
#      (~/.agents/skills for GitHub Copilot, and/or ~/.claude/skills for Claude Code).
#   2. Writes ~/.obsidian-wiki/config pointing the skills at this repo's vault.
#
# Usage:
#   bash install/setup.sh            # auto-detects Copilot and/or Claude Code
#   bash install/setup.sh --copilot  # install only for GitHub Copilot
#   bash install/setup.sh --claude   # install only for Claude Code
#
set -euo pipefail

# --- Resolve paths -----------------------------------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
VAULT_PATH="$REPO_ROOT/vault"
SKILLS_SRC="$SCRIPT_DIR/skills"

if [[ ! -d "$VAULT_PATH" ]]; then
  echo "ERROR: vault not found at $VAULT_PATH" >&2
  echo "Run this script from inside the cloned repo (bash install/setup.sh)." >&2
  exit 1
fi
if [[ ! -d "$SKILLS_SRC" ]]; then
  echo "ERROR: skills not found at $SKILLS_SRC" >&2
  exit 1
fi

# --- Decide targets ----------------------------------------------------------
INSTALL_COPILOT=false
INSTALL_CLAUDE=false

case "${1:-}" in
  --copilot) INSTALL_COPILOT=true ;;
  --claude)  INSTALL_CLAUDE=true ;;
  "" )
    # Auto-detect: install for whichever agent host is present; default to Copilot.
    INSTALL_COPILOT=true
    [[ -d "$HOME/.claude" ]] && INSTALL_CLAUDE=true
    ;;
  *)
    echo "Unknown option: $1  (use --copilot or --claude)" >&2
    exit 1
    ;;
esac

# --- Copy skills -------------------------------------------------------------
install_skills() {
  local dest="$1"
  mkdir -p "$dest"
  cp -R "$SKILLS_SRC"/. "$dest"/
  echo "  Skills installed -> $dest"
}

echo "Installing wiki skills..."
$INSTALL_COPILOT && install_skills "$HOME/.agents/skills"
$INSTALL_CLAUDE  && install_skills "$HOME/.claude/skills"

# --- Write config ------------------------------------------------------------
mkdir -p "$HOME/.obsidian-wiki"
cat > "$HOME/.obsidian-wiki/config" <<EOF
OBSIDIAN_VAULT_PATH="$VAULT_PATH"
OBSIDIAN_WIKI_REPO="$REPO_ROOT"
EOF
echo "  Config written    -> $HOME/.obsidian-wiki/config"

# --- Done --------------------------------------------------------------------
echo
echo "Done. Next steps:"
echo "  1. Open the vault in Obsidian:  $VAULT_PATH"
echo "  2. In VS Code (Copilot Agent) or Claude Code, from the repo, ask: \"Run wiki-status\""
echo "  3. See install/SETUP.md for usage and how to add documentation."
