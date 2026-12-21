# Traceability — Code ↔ Jira ↔ Confluence version

This guide explains how the wiki keeps a **provable link between the code that was pushed, the Jira ticket
it implements, and the exact version of the Confluence page (the spec) it was built against.**

## The problem

A Jira ticket links to a Confluence page **without a version**. Confluence pages are versioned and keep
evolving after the ticket is delivered. As soon as someone edits the page:

- the ticket now points to a spec that no longer describes what was delivered,
- nobody can tell which version of the spec a given commit or release implements,
- audits, regressions and change requests ("was this rule in the spec at delivery time?") rely on memory.

Code analysis tools (codegraph) know the code, Jira knows the ticket, Confluence knows the page history —
but **nothing ties the three together at the moment of delivery**.

## The solution in one sentence

**Pin the Confluence version in every commit, keep an immutable snapshot of that version in the vault,
and let the `wiki-trace` agent build one traceability page per ticket (ticket ↔ spec@version ↔ commits ↔
release ↔ code symbols), flagging any ticket whose spec has moved since delivery.**

```mermaid
flowchart LR
  C[Commit<br/>Jira: PROJ-123<br/>Spec: confluence:458752@v7] -->|wiki-trace| T[traceability/PROJ-123.md]
  S[Snapshot<br/>_raw/05_documents/confluence/458752/v7.md<br/>sha256 in manifest] --> R[references/confluence/458752-v7.md]
  R --> T
  G[codegraph<br/>symbols touched] --> T
  J[Jira ticket<br/>pinned URL pageVersion=7] --- T
  T -->|newer v8 snapshot| D{{status: spec-drift}}
```

## The four building blocks

### 1. Commit trailers (enforced by a git hook)

Every commit in the **code** repository ends with two trailers:

```
feat(billing): round VAT per line

Jira: PROJ-123
Spec: confluence:458752@v7
```

- `Jira:` one or more ticket keys (comma-separated).
- `Spec:` `confluence:<pageId>@v<version>`. The **page id** is stable even when the page is renamed or
  moved; the version number is shown in *Page history*. Use `Spec: none` for commits with no spec
  (chore, typo, dependency bump). Several specs → several `Spec:` lines.

Install the hook **in the code repository** (not in the wiki):

```bash
# one developer
cp <wiki-repo>/install/hooks/commit-msg .git/hooks/ && chmod +x .git/hooks/commit-msg
# whole team: commit the hooks folder in the code repo and point git to it
git config core.hooksPath <path-to-hooks>
```

The hook rejects commits without valid `Jira:` / `Spec:` trailers (merge, revert, fixup commits are skipped).

### 2. Version-pinned links in Jira

In the ticket (description or a custom field "Spec version"), store the **pinned** URL, never the bare page URL:

- Cloud: `https://<site>.atlassian.net/wiki/pages/viewpage.action?pageId=<pageId>&pageVersion=<N>`
- Data Center / Server: `https://<host>/pages/viewpage.action?pageId=<pageId>&pageVersion=<N>`

If the Jira ↔ Git integration is enabled, commits containing the ticket key also appear in the ticket's
*Development* panel.

### 3. Immutable snapshots in the vault

Export the pinned version (Page history → open version N → export PDF/Word, or copy as Markdown) to:

```
vault/_raw/05_documents/confluence/<pageId>/v<N>.md   (or .pdf / .docx)
```

A `<pageId>/v<N>` file is **never edited**; a new version is a new file. `wiki-ingest` records its SHA-256
(`content_hash`) in `.manifest.json` — proof of what was read at delivery time.

### 4. The `wiki-trace` agent

Run it after a sprint, a merge to main or a release:

```
"Run wiki-trace on <code-repo> for v1.4.0..v1.5.0"
"Trace PROJ-123"
"Which tickets are in spec drift?"
```

It:

1. reads commits and their `Jira:` / `Spec:` trailers in the range, plus the release tags containing them;
2. asks **codegraph** which functions/classes the changed files define and what directly depends on them
   (falls back to the file list if codegraph is not available);
3. checks that each `<pageId>/v<N>` snapshot exists and ingests it into `references/confluence/<pageId>-v<N>.md`;
4. writes/updates `traceability/<JIRA-KEY>.md` (template: `skills/wiki-trace/references/traceability-template.md`);
5. sets a status per ticket and updates `index.md` (section *Traceability*) and `log.md`.

| Status | Meaning | Action |
|---|---|---|
| `aligned` | Code delivered against the pinned version; no newer snapshot | none |
| `spec-drift` | A newer snapshot `v<M>` of the page exists | review the "Spec changes since delivery" section and impacted symbols; open a change ticket if needed |
| `unpinned` | Commits reference the ticket but have no `Spec:` trailer | add the version to the ticket / next commit |
| `snapshot-missing` | The pinned version is not in `_raw/` yet | export it (the report gives the pinned URL) |
| `pending-trace` | Ticket ingested (spec version known) but commits not traced yet | run `wiki-trace` |

## Templates

Ready-to-use templates live in [templates/](templates/README.md):

| Template | For |
|---|---|
| `templates/confluence-spec-template.md` | Spec page: validated version + pinned link, stable requirement ids (`REQ-001`…), version log with impact on tickets |
| `templates/jira-ticket-template.md` | Ticket description: reference spec version, requirements covered, commit lines, traceability Definition of Done |
| `templates/gitmessage.txt` | Commit message with the `Jira:` / `Spec:` trailers — `git config commit.template <wiki-repo>/install/templates/gitmessage.txt` |

## What happens at ingest

No special instruction is needed: `wiki-ingest` recognises traceability sources by their path and by the
templates' structure.

- **Spec snapshot** (`_raw/05_documents/confluence/<pageId>/v<N>.*`, or a page following the spec template):
  one page per version `references/confluence/<pageId>-v<N>.md` with requirement ids, version log and
  "changes since previous version"; an overview page `references/confluence/<pageId>.md`. The snapshot file
  is **never deleted or modified**, even in raw mode.
- **Jira ticket** following the ticket template (pasted text or CSV export): a `traceability/<KEY>.md` page
  with the reference spec version, status `pending-trace`, `snapshot-missing` or `unpinned`.
- Then run `wiki-trace` to add commits, release and codegraph symbols.

## Day-to-day workflow

| When | Who | What |
|---|---|---|
| Spec is validated | PO / BA | Spec page from `templates/confluence-spec-template.md`; fill *Version validated for development* |
| Ticket is ready for dev | PO / BA | Description from `templates/jira-ticket-template.md`: pinned Confluence URL (`pageVersion=N`) and requirements covered |
| Each commit | Developer | Add `Jira:` + `Spec:` trailers — pre-filled by `templates/gitmessage.txt`, checked by the hook |
| Spec page is edited | PO / BA | Bump the ticket's pinned version if the change is in scope; export the new snapshot |
| Sprint end / release | Tech lead | Export missing snapshots, then `"Run wiki-trace for <range>"`, commit the vault |
| Audit / incident | Anyone | `"Trace PROJ-123"` or `wiki-query`: "which spec version is implemented by `compute_line_vat`?" |

## Limits and next steps

- Snapshots are exported **manually**, like every other source in this wiki. Automating them requires a
  Confluence API token (REST: `GET /wiki/api/v2/pages/<pageId>?version=<N>&body-format=storage`) — get
  security approval first and never store the token in the repo.
- The trailers are only as reliable as the hook: also add the same check in CI (reject a merge request
  whose commits lack trailers) so that commits made with `--no-verify` are caught.
- Confluence and Jira exports may contain client or personal data: check classification before committing
  them to the vault, and consult the Data Privacy Officer for GDPR-relevant content.
