# Local installation — AI Knowledge Wiki

This folder contains everything a colleague needs to run the **AI-driven Obsidian knowledge wiki** on their own machine: the setup documentation, the skills (the "engine"), and an installer script.

## What this solution is

An AI-driven Obsidian knowledge base built on the **LLM Wiki** pattern. It has no server of its own — it is four pieces working together:

| Component | Location on your machine | Role |
|---|---|---|
| **The vault** | `vault/` in this repo | The Obsidian knowledge base (`concepts/`, `entities/`, `references/`, `synthesis/`, `journal/`, `projects/`) |
| **The skills** | `~/.agents/skills/` (Copilot) or `~/.claude/skills/` (Claude Code) | Markdown instruction files that tell the AI agent how to distill documents into wiki pages |
| **The config** | `~/.obsidian-wiki/config` | Points the skills at the vault (`OBSIDIAN_VAULT_PATH` + `OBSIDIAN_WIKI_REPO`) |
| **The agent host** | VS Code + GitHub Copilot Chat, or Claude Code | Runs the skills |

Raw documents (PDFs, mails, Teams exports, notes…) are dropped into numbered folders under `vault/_raw/` (`01_meetings`, `02_mails`, `03_teams`, `04_pdf`, … `13_transscript`), then the agent ingests them into distilled, cross-linked pages.

```mermaid
flowchart LR
  A[Raw docs<br/>vault/_raw/**] -->|wiki-ingest| B[AI agent<br/>Copilot / Claude]
  U[URLs] -->|ingest-url| B
  B --> C[Vault pages<br/>concepts / entities / references]
  C -->|wiki-query| Q[Answers with citations]
  C --> O[Obsidian app]
  C -->|git push| G[(GitLab shared repo)]
```

## Prerequisites

- **Git**
- **VS Code** + **GitHub Copilot** & **Copilot Chat** extensions — *or* **Claude Code** CLI
- **Obsidian** desktop app — <https://obsidian.md> **(optional — see below)**
- **Node.js >= 20** — only for the optional demo frontend (`apps/frontend`)
- **Python 3** — only for the optional domain tests (`tests/domain`)
- Access to the shared **GitLab repo**

### Two approaches to use this solution

**Option A: With Obsidian (visual, interactive)**
- Install Obsidian desktop app
- See the knowledge graph visually
- Use Obsidian editor + AI agent together
- Add Obsidian Sync for real-time team collaboration ($4/mo per person)
- See: [OBSIDIAN-SYNC-SETUP.md](OBSIDIAN-SYNC-SETUP.md)

**Option B: LLM-only (lightweight, no GUI)**
- Skip Obsidian entirely
- Use only the AI agent (Copilot or Claude Code)
- All skills work the same (ingest, query, status, lint, export…)
- Can view pages in VS Code or any editor
- Simpler setup, no licenses needed
- See: [LLM-ONLY-WORKFLOW.md](LLM-ONLY-WORKFLOW.md)

**Pick one approach; both use the same installation.** Most teams use both: Obsidian for exploration, LLM agent for bulk operations.

## Quick install (recommended)

### macOS / Linux (bash)

```bash
# 1. Clone the repo
git clone <gitlab-repo-url> wiki_new
cd wiki_new

# 2. Run the installer (copies skills + writes ~/.obsidian-wiki/config)
bash install/setup.sh
# or target one host explicitly:
#   bash install/setup.sh --copilot
#   bash install/setup.sh --claude

# 3. Open the vault in Obsidian: File > Open folder as vault > select ./vault

# 4. Verify: in VS Code Copilot (Agent mode) or Claude Code, ask:
#    "Run wiki-status"
```

`wiki-status` should read the config, the vault's `.manifest.json`, and report the ingested pages/sources. If it cannot find the config or vault, re-run `bash install/setup.sh`.

### Windows (PowerShell)

```powershell
# 1. Clone the repo
git clone <gitlab-repo-url> wiki_new
cd wiki_new

# 2. Run the installer (copies skills + writes ~/.obsidian-wiki/config)
powershell -ExecutionPolicy Bypass -File install\setup.ps1
# or target one host explicitly:
#   powershell -ExecutionPolicy Bypass -File install\setup.ps1 -Target copilot
#   powershell -ExecutionPolicy Bypass -File install\setup.ps1 -Target claude

# 3. Open the vault in Obsidian: File > Open folder as vault > select .\vault

# 4. Verify: in VS Code Copilot (Agent mode) or Claude Code, ask: "Run wiki-status"
```

The skills are placed in `%USERPROFILE%\.agents\skills` (and `%USERPROFILE%\.claude\skills` if Claude Code is present); the config is written to `%USERPROFILE%\.obsidian-wiki\config` with POSIX-style paths, which the skills expect.

## Manual install (if you prefer not to run the script)

### macOS / Linux (bash)

```bash
# Copy the skills into the agent's skills folder
mkdir -p ~/.agents/skills                 # Copilot   (use ~/.claude/skills for Claude Code)
cp -R install/skills/. ~/.agents/skills/

# Write the config (use the ABSOLUTE path to this repo's vault)
mkdir -p ~/.obsidian-wiki
cat > ~/.obsidian-wiki/config <<EOF
OBSIDIAN_VAULT_PATH="$(pwd)/vault"
OBSIDIAN_WIKI_REPO="$(pwd)"
EOF
```

### Windows (PowerShell)

```powershell
# Copy the skills into the agent's skills folder (use ~/.claude/skills for Claude Code)
New-Item -ItemType Directory -Force -Path "$HOME\.agents\skills" | Out-Null
Copy-Item -Path "install\skills\*" -Destination "$HOME\.agents\skills" -Recurse -Force

# Write the config with POSIX-style paths (the skills expect forward slashes)
New-Item -ItemType Directory -Force -Path "$HOME\.obsidian-wiki" | Out-Null
$vault = (Resolve-Path .\vault).Path -replace '\\', '/'
$repo  = (Resolve-Path .).Path -replace '\\', '/'
@"
OBSIDIAN_VAULT_PATH="$vault"
OBSIDIAN_WIKI_REPO="$repo"
"@ | Set-Content -LiteralPath "$HOME\.obsidian-wiki\config" -Encoding utf8 -NoNewline
```

## Optional components

**Demo frontend**

```bash
cd apps/frontend
npm install
npm run dev
```

**Domain tests**

```bash
python3 -m pytest tests/domain/test_rules.py
```

## Bundled skills

The `install/skills/` folder contains:

- `llm-wiki` — the architecture/theory skill
- `wiki-setup` — initialize or repair a vault
- `wiki-ingest` — distill documents from `vault/_raw/` into pages
- `ingest-url` — distill a web page into the wiki
- `data-ingest` — ingest raw exports (CSV, chat logs, transcripts)
- `wiki-query` — answer questions with citations
- `wiki-status` — show what is ingested vs. pending
- `wiki-lint` — find orphans, broken links, contradictions
- `cross-linker` — auto-add missing links between pages
- `tag-taxonomy` — keep tags consistent
- `wiki-update` — sync knowledge from any project into the vault
- `wiki-rebuild` / `wiki-export` — archive/rebuild and export the graph
- `skill-creator` — create/edit skills
- `claude-history-ingest` / `codex-history-ingest` / `wiki-history-ingest` — mine past AI sessions

## Agents you can trigger

Each skill acts as an agent the AI runs when you use one of its trigger phrases in Copilot (Agent mode) or Claude Code. You can name it explicitly (`"Run wiki-status"`) or use natural language.

| Agent (skill) | What it does | Example trigger phrases |
|---|---|---|
| `wiki-ingest` | Distill documents from `vault/_raw/` into linked pages | "ingest this folder", "process my drafts", "add this to the wiki" |
| `ingest-url` | Fetch a URL and distill it into a page | "/ingest-url <url>", "save this page", "ingest this link" |
| `data-ingest` | Ingest raw exports (CSV, chat logs, transcripts, emails) | "ingest this data", "process these logs", "import this export" |
| `wiki-query` | Answer questions from the wiki with citations | "what do I know about X", "find everything related to Y", "quick answer: …" |
| `wiki-status` | Show what is ingested vs. pending (the delta) | "run wiki-status", "what's left to process", "wiki dashboard", "wiki insights" |
| `wiki-lint` | Find orphans, broken links, contradictions, stale content | "audit my wiki", "what needs fixing", "wiki health check" |
| `cross-linker` | Auto-add missing links between pages | "link my pages", "find missing links", "connect my wiki" |
| `tag-taxonomy` | Normalize tags against a controlled vocabulary | "fix my tags", "normalize tags", "tag audit" |
| `wiki-update` | Sync the current project's knowledge into the wiki | "update wiki", "sync to wiki", "save this to my wiki" |
| `wiki-setup` | Initialize or repair a vault | "set up my wiki", "initialize obsidian", "fix my vault" |
| `wiki-rebuild` | Archive and rebuild the wiki, or restore an archive | "rebuild the wiki", "start over", "restore from archive" |
| `wiki-export` | Export the knowledge graph (JSON, GraphML, Neo4j, HTML) | "export wiki", "export graph", "visualize wiki" |
| `skill-creator` | Create, edit, or benchmark skills | "create a skill", "improve this skill", "run evals" |
| `claude-history-ingest` | Mine past Claude Code sessions into the wiki | "process my Claude history", "ingest ~/.claude" |
| `codex-history-ingest` | Mine past Codex CLI sessions into the wiki | "process my Codex history", "ingest ~/.codex" |
| `wiki-history-ingest` | Router that dispatches to the right history-ingest agent | "/wiki-history-ingest claude", "ingest agent history" |
| `llm-wiki` | Explain the wiki architecture / knowledge-distillation pattern | "how does the wiki pattern work", "wiki architecture" |

## Use cases

Do these by chatting with Copilot (Agent mode) in the repo workspace:

1. **Add a PDF** — drop into `vault/_raw/04_pdf/`, then: `"Ingest vault/_raw/04_pdf/nouveau-contrat.pdf into the wiki"`
2. **Add a web page** — `"/ingest-url https://www.legifrance.gouv.fr/... — add this to the wiki"`
3. **Ask a question** — `"What do I know about la prescription en matière d'assurance? Cite sources."`
4. **Health checks** — `"Run wiki-status"`, `"Run wiki-lint"`, `"Run cross-linker"`
5. **Bulk import** — put files in `vault/_raw/01_meetings/` (or `02_mails/`, `03_teams/`), then: `"Process all new sources in vault/_raw/ (append mode)"`
6. **Publish** — `git add vault && git commit -m "wiki: ..." && git push`
7. **List the project acronyms** — `"Using wiki-query, give me a glossary of all acronyms used in the project with their meaning. Cite the source page for each."`
8. **List the stacks & tools** — `"Using wiki-query, list the technical stacks and tools used across the project (languages, frameworks, cloud, CI/CD, data). Cite sources."`
9. **Draft a solution outline** — `"Create a solution outline for implementing pricing (tarification): scope, domain rules, architecture, data model, APIs, and phased plan. Base it on the wiki and save it under Solutions/."`

## What access people need to add documentation

There is **no direct Confluence/Jira connector**. Content is added by **exporting from those tools and dropping the files into `vault/_raw/`**, then running `wiki-ingest`.

| Source | Access required | How to feed it in |
|---|---|---|
| **Confluence** | Read on the Spaces; export to PDF/Word/Markdown | Export page(s) → `vault/_raw/05_documents/` → ingest. Live link: `/ingest-url <page-url>` (page must be readable) |
| **Jira** | Read on the projects; export issues to CSV | Export CSV → `vault/_raw/07_reports/` → `"ingest this CSV with data-ingest"` |
| **Teams / meetings** | Access to the channel; export transcript | Save transcript → `vault/_raw/03_teams/` or `13_transscript/` |
| **Email** | Access to the mailbox | Save `.eml`/`.pdf`/`.txt` → `vault/_raw/02_mails/` |
| **PDFs / specs / slides** | File access | `04_pdf/`, `05_documents/`, `08_presentations/` |
| **Web pages** | The URL (or a logged-in session for gated pages) | `/ingest-url <url>` |
| **The shared wiki** | **Git write access** to the GitLab repo | `git pull` before ingesting, `git push` after |

- **To read/query** the wiki: only the cloned repo + Obsidian are needed.
- **To contribute knowledge**: read/export rights on the source system **and** git push rights on the repo.
- **API keys / PAT**: only needed if you later automate pulling from Confluence/Jira REST APIs — the current flow is manual export + drop-in, which needs no tokens beyond normal login.

## Team collaboration — Obsidian Sync (optional)

For **real-time team collaboration** without git commit friction, enable **Obsidian Sync**:
- Changes auto-sync across all team members' vaults in ~10 seconds
- Full version history (restore old versions anytime)
- No merge conflicts (Obsidian handles sync automatically)
- Cost: ~$4/month per team member

**See [OBSIDIAN-SYNC-SETUP.md](OBSIDIAN-SYNC-SETUP.md)** for step-by-step team setup, workflows, and troubleshooting.

**Recommended hybrid approach**:
- Use **Obsidian Sync** for day-to-day real-time collaboration
- Use **git** for weekly snapshots (audit trail + compliance)
