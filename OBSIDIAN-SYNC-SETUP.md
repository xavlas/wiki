# Obsidian Sync Setup — Real-time Team Collaboration

This guide covers setting up **Obsidian Sync** for seamless real-time collaboration on the shared knowledge wiki. All team members can edit pages simultaneously, and changes sync automatically across devices.

## What is Obsidian Sync?

- **Cloud-based vault backup & sync** (official Obsidian feature, ~$4/month per user)
- Changes auto-sync within seconds across all connected devices
- Full version history (restore previous page versions)
- Conflict-free merging (Obsidian resolves conflicts automatically)
- End-to-end encrypted (only team members can decrypt)

## Cost & Prerequisites

- **Obsidian Sync license**: $4/month per team member
- **Obsidian Desktop app**: free (already installed)
- **Obsidian account** (free registration at obsidian.md)
- **Internet connection** required for sync

## Setup: Team Lead (Admin)

### Step 1: Create an Obsidian Account

1. Go to <https://obsidian.md/account>
2. Sign up with email
3. Verify email address
4. Log in

### Step 2: Purchase Obsidian Sync License

1. In your Obsidian account → **Licenses** → **Sync**
2. Add 1 license per team member
   - Example: 5-person team = 5 licenses ($20/month)
3. Share the cost or budget it with your team

### Step 3: Create a Shared Remote Vault

1. In Obsidian → **Settings** → **Account** → log in with your Obsidian account
2. In the main Obsidian window, click **Create new vault**
3. Name it: `wiki-team-shared` (or similar)
4. Do NOT initialize it yet — just name and close
5. Go back to **Settings** → **Sync** → enable Sync for this vault
6. Choose to sync: ✓ **Files** ✓ **Settings** ✓ **Themes**
7. Note the **Sync URI** shown (you'll share this with the team)

Alternatively, in the vault switcher (left sidebar):
- Click the gear icon next to a vault
- **Enable Sync**
- Choose sync scope (files, settings, themes)

### Step 4: Share the Sync Setup Instructions with Your Team

Send them [Step 4: Team Members (below)](#step-4-team-members) and the vault name.

---

## Setup: Team Members (Developers)

### Step 1: Create an Obsidian Account

Same as the team lead:
1. <https://obsidian.md/account> → sign up
2. Verify email
3. Log in

### Step 2: Request Obsidian Sync License

Ask the team lead to add you to their Sync subscription. They will:
- Go to <https://obsidian.md/account> → **Licenses** → **Sync**
- Add your email address to a family/team plan
- You'll receive an invitation email

Accept the invitation and log in.

### Step 3: Join the Shared Vault

1. Open Obsidian
2. In the vault switcher (left panel), click **⊕ (Open other vaults)**
3. Select **Open from Sync**
4. You'll see a list of shared vaults (the team lead's vault will appear here)
5. Click the vault name (e.g., `wiki-team-shared`)
6. Choose a local path (e.g., `~/Obsidian/wiki-team`)
7. Click **Open**
8. Wait for the initial sync (~1-5 minutes depending on vault size)

### Step 4: Verify the Sync

Once synced:
- All 92 pages from the vault should appear locally
- In **Settings** → **Sync**, you'll see:
  - Remote version: shows last sync timestamp
  - Sync status: "All synced" or "Syncing…"
- Open a page and check that content is readable

---

## Collaboration Workflow

### Adding New Pages

1. **Drop raw documents** into `_raw/01_meetings/`, `02_mails/`, `03_teams/`, etc.
2. **In Copilot** (from the repo workspace): `"Ingest vault/_raw/04_pdf/new-contract.pdf"`
3. The AI agent creates/updates pages in `vault/concepts/`, `vault/entities/`, etc.
4. **Within seconds**, all team members see the new pages in Obsidian (sync propagates automatically)

### Editing Pages Collaboratively

**Best practice**: avoid simultaneous edits to the same page (Obsidian will merge, but edits may conflict).

- **Assigned ownership**: each person owns certain sections or categories
  - Alice owns: `concepts/assurance-*.md`
  - Bob owns: `entities/droit-*.md`
  - Carol owns: `references/` and `synthesis/`

- **Communicate changes**: in a Slack/Teams channel: "I'm refining the prescription page"

- **Conflict resolution** (if two people edit the same page):
  - Obsidian detects conflicting changes
  - A `.md` conflict marker appears (e.g., `<<<<<<< LOCAL | ======= | >>>>>>> REMOTE`)
  - Manually resolve by picking one version or merging both
  - Save; Obsidian re-syncs the resolved version

### Ingesting Bulk Content (Team Workflow)

1. **Person A** adds a 50-page PDF to `_raw/04_pdf/`
2. **Person A** asks the AI agent: `"Ingest new-policy.pdf"`
3. Agent creates 20 new pages across `concepts/`, `entities/`, `references/`
4. **Within 10 seconds**, Person B and Person C see the new pages pop up in their Obsidian vaults
5. Person B and C can immediately read, link to, and comment on the new pages

### Linking & Cross-references

All team members see the same `[[wikilinks]]` graph:
- Add a link to a new page: `[[new-concept]]`
- Obsidian graph updates live (hover preview works instantly)
- Other team members see the same graph

### Version History & Recovery

If someone accidentally deletes or overwrites a page:

1. In Obsidian → **Settings** → **Sync** → **Version history**
2. Select the page → view all past versions
3. Restore an old version with one click
4. Restored version syncs to all team members

---

## Hybrid Workflow (Sync + Git)

For maximum safety and auditability, use **both** Sync and Git:

### Setup

```bash
# Keep the repo cloned locally
cd ~/dev/wiki_new
git pull

# Also connect Obsidian via Sync (for real-time collaboration)
# Open the Sync vault alongside the git repo
```

### Workflow

```bash
# Day-to-day: use Obsidian Sync for real-time changes
# (All team members see changes instantly, no git commits needed)

# Weekly (or end of phase): snapshot for audit trail
cd ~/dev/wiki_new
git add vault && git commit -m "wiki: snapshot after team sync week" && git push

# For code review / audit:
git log --oneline vault/
git diff HEAD~1 vault/concepts/
```

**Advantages**:
- ✅ Real-time sync via Obsidian (no waiting for git commands)
- ✅ Version history in git for compliance / audit trail
- ✅ No merge conflicts (Obsidian handles sync, git captures snapshots)
- ✅ Easy rollback if needed: `git checkout HEAD~1 -- vault/`

---

## Team Communication Best Practices

### Before Big Ingests

Announce in a shared channel (Slack, Teams):

> **@team** Adding 3 new PDFs on compliance regulations tomorrow at 10 AM. The wiki will refresh with ~25 new pages. Please avoid editing `concepts/regulation-*.md` until I post "Ingest complete" ✓

### Daily Standup

Check vault health:
1. Open Obsidian
2. **Settings** → **Sync** → confirm "All synced"
3. View the **Graph** to spot new connections

Mention in standup: "Ingested X pages yesterday, team now has Y total concepts."

### Weekly Sync Review

```bash
# Review what changed this week
git log --oneline vault/ | head -10
git diff HEAD~7 vault/ | grep "^@@" | wc -l    # how many sections changed
```

---

## Troubleshooting

### "Sync pending…" (stuck)

1. Check internet connection
2. In Obsidian → **Settings** → **Sync**
3. Click **Pause Sync**, wait 5 seconds, click **Resume**
4. If still stuck, restart Obsidian

### Conflicting changes (both people edited the same page)

1. Obsidian shows a conflict marker in the file
2. Open the page and manually resolve
3. Delete the `<<<<<<< LOCAL | ======= | REMOTE >>>>>>` markers
4. Keep the content you want (or merge both)
5. Save; Obsidian syncs the resolved version to everyone

### A page disappeared for one team member

1. Check **Sync** → **Version history** → restore the page
2. Or ask another team member to share the page content
3. Paste it back; Obsidian syncs to everyone

### "This vault already exists remotely"

Someone on the team already enabled Sync for the vault. This is normal — just **Open from Sync** (don't create a new remote vault).

---

## Comparison: Sync vs. Git-based

| Aspect | Obsidian Sync | Git-based (current) |
|---|---|---|
| **Real-time sync** | ✅ Automatic (seconds) | ❌ Manual (`git pull`) |
| **Conflict resolution** | ✅ Automatic | ❌ Merge conflicts to resolve |
| **Offline editing** | ✅ Works; syncs when online | ✅ Works; commit when online |
| **Version history** | ✅ Built-in (Obsidian) | ✅ Built-in (git log) |
| **Cost** | $4/month per person | Free |
| **Team size** | Best for <10 people | Works at any scale |
| **Audit trail** | Limited (Obsidian only) | ✅ Full git history |
| **Integration with CI/CD** | ❌ Not ideal | ✅ Native |

**Recommendation**: Use **Sync for daily collaboration** (real-time, frictionless) + **Git weekly snapshots** (audit trail).

---

## Getting Started

1. **Team lead**: Follow [Setup: Team Lead](#setup-team-lead-admin) (5 min)
2. **Team lead**: Send the invite link to the team
3. **Team members**: Follow [Setup: Team Members](#setup-team-members-developers) (10 min)
4. **Verify**: In Obsidian, open the vault and check **Sync** → "All synced"
5. **Test**: Team lead asks the AI agent to ingest a sample document; everyone watches it appear in real-time

---

## Support

- **Obsidian Sync docs**: <https://help.obsidian.md/Obsidian+Sync/Overview>
- **Conflict handling**: <https://help.obsidian.md/Obsidian+Sync/Conflict+resolution>
- **Team lead questions**: Post in your internal Slack/Teams channel

Enjoy seamless collaboration! 🚀
