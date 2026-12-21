# Templates — traceability-ready Confluence, Jira and commit templates

These templates make the traceability described in [../TRACEABILITY.md](../TRACEABILITY.md) work from the
moment a spec or a ticket is created. Content is in French (the language of the specs and tickets).

| File | For | How to use it |
|---|---|---|
| `confluence-spec-template.md` | PO / BA — specification page | Paste into a new Confluence page (Markdown is converted on paste), or save it as a space template: *Space settings > Look and feel > Templates*. |
| `jira-ticket-template.md` | PO / BA — story or task description | Paste into the ticket description, or have a Jira admin set it as the default description of the issue type (or an Automation rule "On create → edit description"). |
| `gitmessage.txt` | Developers — commit message | `git config commit.template <wiki-repo>/install/templates/gitmessage.txt` in the code repo. |

## What the templates enforce

- **Spec page:** a header with the page id, the **version validated for development**, its pinned link and
  the ready-to-copy `Spec: confluence:<pageId>@v<N>` line; requirements with **stable ids** (`REQ-001`…);
  acceptance criteria linked to requirements; a **version log** that records, for each change after
  validation, the requirements touched and the impact on tickets.
- **Jira ticket:** a *Reference specification* block (page id, **reference version**, pinned link, requirements
  covered, the two commit lines to use), acceptance criteria keeping their spec ids, a traceability
  *Definition of Done* (trailers, snapshot exported, `wiki-trace` status *aligned*, Fix Version) and a history
  of reference-version changes.
- **Commit:** pre-filled `Jira:` / `Spec:` trailers, so the `commit-msg` hook rarely has to reject a commit.

## Optional Jira custom fields

Ask a Jira administrator for three fields to make the reference filterable and reportable:
`Spec – page id` (text), `Spec – version` (number), `Spec – requirements` (labels).
A JQL such as `"Spec – page id" ~ 458752 AND "Spec – version" < 8` then lists the tickets built on an older
version of a page that has just changed.

## With the agent

- `"Draft a Jira ticket for <feature> from the spec v7 of page 458752 using install/templates/jira-ticket-template.md"`
- `"Fill install/templates/confluence-spec-template.md for <feature> from vault/_raw/…"`

Always review a drafted spec or ticket before publishing it in Confluence or Jira.
