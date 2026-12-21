# LLM-Only Workflow — No Obsidian Required

This guide covers using the **AI knowledge wiki entirely through the AI agent** (Copilot or Claude Code) without installing the Obsidian desktop app.

## What you get without Obsidian

✅ **You keep everything**:
- All 18 skills (ingest, query, status, lint, update, rebuild, export, trace…)
- Full wiki functionality (add docs, ask questions, extract acronyms, design solutions…)
- Real-time updates to pages in `vault/`
- Git version control (audit trail)

❌ **You lose**:
- Visual knowledge graph (the "graph view")
- Markdown preview in Obsidian editor
- But you can view pages in any text editor (VS Code, etc.)

**Trade-off**: Simpler setup, no Obsidian license/install, but less visual exploration.

---

## Setup (LLM-only)

### 1. Install (same as before)

**macOS / Linux:**
```bash
git clone <gitlab-repo-url> wiki_new
cd wiki_new
bash install/setup.sh
```

**Windows (PowerShell):**
```powershell
git clone <gitlab-repo-url> wiki_new
cd wiki_new
powershell -ExecutionPolicy Bypass -File install\setup.ps1
```

### 2. Skip Obsidian

Don't install Obsidian. You don't need it.

### 3. Verify setup

In VS Code with **Copilot Chat** (Agent mode) or **Claude Code**, from the `wiki_new` workspace:

```
Run wiki-status
```

It should report the vault, pages, and sources. Done! ✅

---

## Workflow: LLM-Only

### Add raw documents

Drop files into the folder structure (same as before):

```
vault/_raw/
├── 01_meetings/
├── 02_mails/
├── 03_teams/
├── 04_pdf/
├── 05_documents/
├── 06_notes/
├── 07_reports/
├── 08_presentations/
├── 09_links/
├── 10_misc/
├── 11_repository/
├── 12_cvs/
└── 13_transscript/
```

### Ingest documents via LLM

In Copilot (Agent mode):

```
"Ingest vault/_raw/04_pdf/new-contract.pdf into the wiki"
```

The agent:
1. Reads the PDF
2. Distills it into structured pages
3. Creates/updates pages in `vault/concepts/`, `vault/entities/`, `vault/references/`
4. Cross-links them automatically
5. Writes the `.manifest.json` so the next ingest is incremental

All **without opening Obsidian**.

### Query the wiki

Ask the agent (still in Copilot Agent mode):

```
"What do I know about la prescription en matière d'assurance? Cite sources."
```

The agent:
1. Runs `wiki-query` 
2. Searches the vault
3. Synthesizes an answer from multiple pages
4. Cites each page's name and frontmatter metadata

### Check vault health

```
"Run wiki-status"
"Run wiki-lint"
"Run cross-linker"
```

The agent reports:
- Total pages and sources
- Orphaned pages
- Broken wikilinks
- Missing cross-references

### Browse pages manually

Open any page in **VS Code** (or any text editor):

```bash
code vault/concepts/assurance-de-dommages.md
```

See the frontmatter (metadata), markdown body, and `[[wikilinks]]` in plain text.

### Draft solutions

```
"Create a solution outline for implementing pricing: scope, domain rules, architecture, data model, APIs, and phased plan. Base it on the wiki and save it under Solutions/."
```

The agent reads the vault, drafts a markdown document, and saves it.

### Extract knowledge

```
"Using wiki-query, give me a glossary of all acronyms used in the project with their meaning. Cite sources."
```

The agent builds a table of acronyms + source citations.

```
"List the technical stacks and tools used across the project (languages, frameworks, cloud, CI/CD, data). Cite sources."
```

The agent scans the wiki and produces a comprehensive tech stack inventory.

### Commit to git

```bash
cd vault
git add . && git commit -m "wiki: ingest new-policy + update concepts" && git push
```

Your team pulls the latest pages.

---

## Use cases (LLM-only)

| Need | Command | Result |
|---|---|---|
| **Ingest a PDF** | `"Ingest vault/_raw/04_pdf/X.pdf into the wiki"` | Creates 5-10 distilled pages, cross-linked |
| **Ask a question** | `"What do I know about X? Cite sources."` | Synthesized answer with source citations |
| **Add a URL** | `"/ingest-url <url>"` | Fetches & distills the page into the wiki |
| **Find orphans** | `"Run wiki-lint"` | Reports pages with no links |
| **Auto-link** | `"Run cross-linker"` | Adds missing `[[wikilinks]]` between pages |
| **Health check** | `"Run wiki-status"` | Shows ingested pages, sources, deltas |
| **List acronyms** | `"Give me a glossary of all acronyms used. Cite sources."` | Table of acronyms + references |
| **List tech stacks** | `"List all technologies, frameworks, clouds, CI/CD tools. Cite sources."` | Comprehensive tech inventory |
| **Draft a solution** | `"Create a solution outline for X (scope, architecture, APIs, phases). Save under Solutions/."` | Full design document |
| **Trace a delivery** | `"Run wiki-trace on ../my-app for v1.4.0..v1.5.0"` | One page per Jira ticket: spec@version ↔ commits ↔ release ↔ code; spec-drift alerts (see [TRACEABILITY.md](TRACEABILITY.md)) |
| **Mine AI history** | `"Process my Claude Code history into the wiki"` | Ingests past sessions as wiki pages |

---

## Comparison: Obsidian vs. LLM-only

| Feature | Obsidian app | LLM-only |
|---|---|---|
| **Visual graph** | ✅ See all connections visually | ❌ Text-based only |
| **Markdown editor** | ✅ Built-in, with preview | ⚠️ Use VS Code or any editor |
| **Real-time sync** | ✅ Obsidian Sync ($4/mo) | ✅ Git (free) or Obsidian Sync |
| **Query the wiki** | ✅ Dataview plugin queries | ✅ LLM (via `wiki-query`) |
| **Add documents** | ✅ Drag & drop in app | ✅ Drop in `vault/_raw/` + LLM ingest |
| **Version history** | ✅ Obsidian Sync snapshots | ✅ Git log |
| **Cost** | $0–$4/mo (sync optional) | $0 (if using free Claude or Copilot) |
| **Setup time** | 10 min (install Obsidian) | 2 min (just install skills) |
| **Team collaboration** | 🔶 Sync works, but needs licenses | ✅ Git (free) or Sync (paid) |

**Verdict**: 
- **Want a visual, interactive experience?** → Use Obsidian
- **Want lightweight, pure CLI/LLM workflow?** → LLM-only (this guide)
- **Want both?** → Install Obsidian but also keep the LLM workflow as backup

---

## Team collaboration (LLM-only)

All team members use the **same git repo**, no Obsidian Sync needed:

```bash
# Alice ingests a PDF
cd wiki_new
bash install/setup.sh  # one-time
# ... drop PDF in vault/_raw/04_pdf/
# ... ask Copilot: "Ingest vault/_raw/04_pdf/new-policy.pdf"
git add vault && git commit -m "wiki: ingest new-policy" && git push

# Bob pulls the updates
git pull
# ... can now query: "What do I know about the new policy?" (via LLM)
# ... can read pages: code vault/concepts/new-policy-framework.md
```

No Obsidian Sync license needed. No desktop app. Just git.

---

## Viewing the vault

Since you don't have Obsidian, you can:

### 1. **Browse in VS Code**
```bash
code vault/
```
- File explorer shows all pages
- Click any `.md` file to read (Markdown preview works)
- See frontmatter and `[[wikilinks]]` in plain text

### 2. **Use `wiki-export` to generate HTML**
```
"Run wiki-export"
```
This creates:
- `wiki-export/graph.html` — interactive knowledge graph (open in browser)
- `wiki-export/graph.json` — full graph data
- `wiki-export/graph.graphml` — Neo4j-compatible format

Open `graph.html` in any browser to see the visual knowledge graph.

### 3. **Terminal: search with grep**
```bash
# Find all pages about "prescription"
grep -r "prescription" vault/concepts/ vault/entities/

# Find all acronyms in a page
grep -i "ACRONYM\|ABRÉV\|(.*)" vault/concepts/assurance-de-dommages.md
```

### 4. **Terminal: list all pages**
```bash
find vault -name "*.md" -type f | grep -E "(concepts|entities|references|synthesis)" | sort
```

---

## Advanced: Export & Transform

The LLM-only approach unlocks advanced transformations:

### Export the entire wiki to a static site

```
"Run wiki-export — export the vault as a static website in wiki-export/index.html"
```

Share the HTML snapshot with non-technical stakeholders.

### Generate a data model from the wiki

```
"Based on the wiki, generate a data model diagram (ERD) for our domain. Use PlantUML syntax and save as wiki-export/data-model.puml"
```

### Create an API contract from wiki pages

```
"Using the wiki pages about APIs and services, generate a comprehensive API contract (OpenAPI 3.0 spec). Save as Solutions/api-contract.yaml"
```

The AI agent synthesizes from the wiki without needing Obsidian.

---

## Troubleshooting

### "Skills not found" error

Ensure `~/.obsidian-wiki/config` exists and points to the vault:

```bash
cat ~/.obsidian-wiki/config
# Should show: OBSIDIAN_VAULT_PATH="/path/to/wiki_new/vault"
```

Re-run `bash install/setup.sh` if missing.

### "Can't find the wiki"

Make sure the agent is running from the `wiki_new` directory:

```bash
cd ~/dev/wiki_new  # or wherever you cloned it
# Now ask: "Run wiki-status"
```

### Pages not showing up after ingest

Check the manifest was updated:

```bash
# List ingested sources
jq '.sources | length' vault/.manifest.json

# Check specific pages
ls -la vault/concepts/ | head
```

If pages exist locally but the agent can't find them, the config path may be wrong.

---

## Summary

**LLM-only** means:
1. ✅ No Obsidian app to install or pay for
2. ✅ No visual graph (but you can generate HTML graph via `wiki-export`)
3. ✅ All skills work (ingest, query, lint, export, update, etc.)
4. ✅ Team collaboration via git (free) or Obsidian Sync (paid)
5. ✅ Lightweight setup (2 min)
6. ✅ Pure AI workflow (Copilot or Claude Code)

**Next steps**:
1. `bash install/setup.sh` (or PowerShell equivalent)
2. Drop a PDF in `vault/_raw/04_pdf/`
3. In Copilot Agent: `"Ingest vault/_raw/04_pdf/X.pdf into the wiki"`
4. In Copilot Agent: `"Run wiki-status"`
5. Start querying: `"What do I know about X? Cite sources."`

No Obsidian required. 🚀
