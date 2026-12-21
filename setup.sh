#!/usr/bin/env bash
#
# setup.sh — Install the AI knowledge-wiki skills and configuration on a local machine.
#
# What it does:
#   1. Asks where the vault (the Obsidian knowledge base) lives — or should be created.
#   2. Copies the wiki skills into the AI agent's skills directory
#      (~/.copilot/skills for GitHub Copilot, and/or ~/.claude/skills for Claude Code).
#   3. Writes ~/.obsidian-wiki/config pointing the skills at that vault.
#
# Usage:
#   bash install/setup.sh                       # asks for the vault path, auto-detects Copilot / Claude Code
#   bash install/setup.sh --copilot             # install only for GitHub Copilot
#   bash install/setup.sh --claude              # install only for Claude Code
#   bash install/setup.sh --vault ~/wiki/vault  # no question: use (or create) this vault
#   bash install/setup.sh --yes                 # no questions: default vault, created if missing
#
# Default vault: the one already in ~/.obsidian-wiki/config, else <repo>/vault.
#
set -euo pipefail

# --- Resolve paths -----------------------------------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SKILLS_SRC="$SCRIPT_DIR/skills"
CONFIG_FILE="$HOME/.obsidian-wiki/config"

if [[ ! -d "$SKILLS_SRC" ]]; then
  echo "ERROR: skills not found at $SKILLS_SRC" >&2
  exit 1
fi

# --- Parse options -----------------------------------------------------------
INSTALL_COPILOT=false
INSTALL_CLAUDE=false
TARGET_SET=false
VAULT_ARG=""
ASSUME_YES=false

usage() { sed -n '2,19p' "$0" | sed 's/^# \{0,1\}//'; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --copilot) INSTALL_COPILOT=true; TARGET_SET=true ;;
    --claude)  INSTALL_CLAUDE=true;  TARGET_SET=true ;;
    --vault)
      [[ $# -ge 2 ]] || { echo "--vault needs a path" >&2; exit 1; }
      VAULT_ARG="$2"; shift ;;
    --vault=*) VAULT_ARG="${1#--vault=}" ;;
    -y|--yes)  ASSUME_YES=true ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1  (use --copilot, --claude, --vault <path>, --yes)" >&2; exit 1 ;;
  esac
  shift
done

if ! $TARGET_SET; then
  # Auto-detect: install for whichever agent host is present; default to Copilot.
  INSTALL_COPILOT=true
  [[ -d "$HOME/.claude" ]] && INSTALL_CLAUDE=true
fi

# Questions only when a person is at the terminal and did not answer on the command line.
INTERACTIVE=false
if [[ -t 0 ]] && ! $ASSUME_YES; then INTERACTIVE=true; fi

# --- Choose the vault --------------------------------------------------------
DEFAULT_VAULT="$REPO_ROOT/vault"
if [[ -f "$CONFIG_FILE" ]]; then
  prev="$(sed -n 's/^OBSIDIAN_VAULT_PATH="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "$CONFIG_FILE" | head -n1)"
  [[ -n "$prev" ]] && DEFAULT_VAULT="$prev"
fi

if [[ -n "$VAULT_ARG" ]]; then
  VAULT_INPUT="$VAULT_ARG"
elif $INTERACTIVE; then
  echo "Where should the vault (the Obsidian knowledge base) be installed?"
  read -r -p "  Vault path [$DEFAULT_VAULT]: " VAULT_INPUT
  VAULT_INPUT="${VAULT_INPUT:-$DEFAULT_VAULT}"
else
  VAULT_INPUT="$DEFAULT_VAULT"
fi

# Expand a leading ~ and make the path absolute.
case "$VAULT_INPUT" in
  "~")   VAULT_INPUT="$HOME" ;;
  "~/"*) VAULT_INPUT="$HOME/${VAULT_INPUT#\~/}" ;;
esac
[[ "$VAULT_INPUT" = /* ]] || VAULT_INPUT="$PWD/$VAULT_INPUT"
VAULT_PATH="${VAULT_INPUT%/}"

NEW_VAULT=false
if [[ ! -d "$VAULT_PATH" ]]; then
  if $INTERACTIVE; then
    read -r -p "  $VAULT_PATH does not exist. Create it? [Y/n] " ans
    case "${ans:-Y}" in
      [Yy]*) ;;
      *) echo "Aborted: no vault created." >&2; exit 1 ;;
    esac
  fi
  NEW_VAULT=true
fi

# Create (or complete) the folder structure. Existing files are never touched.
mkdir -p "$VAULT_PATH"/{concepts,entities,skills,references,synthesis,journal,projects,traceability,_archives,.obsidian}
mkdir -p "$VAULT_PATH"/_raw/{01_meetings,02_mails,03_teams,04_pdf,05_documents,06_notes,07_reports,08_presentations,09_links,10_misc,11_repository,12_cvs,13_transscript}
mkdir -p "$VAULT_PATH"/_raw/05_documents/confluence
VAULT_PATH="$(cd "$VAULT_PATH" && pwd)"
if $NEW_VAULT; then
  echo "  Vault created     -> $VAULT_PATH"
else
  echo "  Vault             -> $VAULT_PATH"
fi

# --- Copy skills -------------------------------------------------------------
install_skills() {
  local dest="$1"
  mkdir -p "$dest"
  cp -R "$SKILLS_SRC"/. "$dest"/
  echo "  Skills installed  -> $dest"
}

echo "Installing wiki skills..."
$INSTALL_COPILOT && install_skills "$HOME/.copilot/skills"
$INSTALL_CLAUDE  && install_skills "$HOME/.claude/skills"

# --- Write config ------------------------------------------------------------
mkdir -p "$HOME/.obsidian-wiki"
cat > "$CONFIG_FILE" <<EOF
OBSIDIAN_VAULT_PATH="$VAULT_PATH"
OBSIDIAN_WIKI_REPO="$REPO_ROOT"
EOF
echo "  Config written    -> $CONFIG_FILE"

# --- Done --------------------------------------------------------------------
echo
echo "Done. Next steps:"
echo "  1. Open the vault in Obsidian:  $VAULT_PATH"
if [[ ! -f "$VAULT_PATH/index.md" ]]; then
  echo "  2. New vault: in VS Code (Copilot Agent) or Claude Code ask \"Run wiki-setup\", then \"Run wiki-status\""
else
  echo "  2. In VS Code (Copilot Agent) or Claude Code, from the repo, ask: \"Run wiki-status\""
fi
echo "  3. See install/SETUP.md for usage and how to add documentation."
echo "  4. Traceability (code <-> Jira <-> Confluence version): in your CODE repo run"
echo "       cp $SCRIPT_DIR/hooks/commit-msg .git/hooks/ && chmod +x .git/hooks/commit-msg"
echo "     then see install/TRACEABILITY.md"
