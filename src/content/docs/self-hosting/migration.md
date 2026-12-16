---
title: Migration from other products
description: Move your work history from another tool into Spantail with an AI coding agent and the CLI.
---

Spantail ships **no product-specific migration tool or runbook** — there is no "import from
tool X" wizard for any particular source system. Instead you prepare the workspaces, projects, and
people in the app, and an AI coding agent such as [Claude Code](/guides/tools/claude-plugin/) converts
your history and imports it with the [CLI](/guides/tools/cli/). The agent adapts to whatever
shape your export happens to be.

Only **work entries** move in bulk this way; [agent activity](#agent-activity) does not.

## Export from your current tool

Get your data out of the source system first. Anything it can produce works: a database dump,
CSV exports, or a JSON/JSONL API dump. One file per table (or per entity) is easiest to reason
about.

## Prepare the destination

A work entry names its project by **slug** and its author by **email**, and Spantail never creates a missing one. So
create everything an entry refers to first, as an instance admin, in this order:

1. **Workspaces** — [create each one](/admin/users/#create-a-workspace-for-a-team) in the app.
2. **Projects** — [create them](/admin/projects/#create-a-project) in their workspaces. Choose slugs that match, or map
   cleanly onto, the identifiers in your source system.
3. **People** — give everyone an account, then add them to their workspaces; see
   [below](#people-provision-accounts-up-front).

The CLI and MCP can't create these. If there are too many to create by hand, have the agent write a script against the
[REST API](/api/), which signs in through an [OAuth app](/admin/oauth-apps/) with the **Administer** permission.

## People: provision accounts up front

Nobody needs to sign in before the import, and nobody imports their own history. Only the accounts have to exist:

1. Keep [email](/admin/email-sign-in/#email) **off** until the import is done. With email on you can only invite people,
   and an account exists only once its owner accepts.
2. [Add each person](/admin/users/#add-a-user) with the email your source system has for them. Spantail generates a
   password and shows it once; copy it and hand it over in a safe way. You can't choose the password yourself.
3. [Add them to the workspace](/admin/members/#add-a-member) their entries go to. An author who is not a member stops
   the import.

People who sign in with **Google or GitHub** (recommended) don't need the password: their first sign-in finds the
account by its email.

## Import the work entries

[Sign in with the CLI](/guides/capturing-agents/#sign-in-on-a-device) as an instance admin and tick **Administer** on the
page that opens. Only then can one import write entries for the whole team. Each line carries its author's email in the
`user` field, so every entry belongs to the right person rather than to you.

Then let Claude Code do the conversion. Point it at your exported files and have it write one
[JSONL file](/guides/tools/cli/#bulk-import-jsonl) per workspace, for example:

> Convert `time-logs.csv` to the JSONL format of `spantail entries import`: map each row to its project slug and its
> author's email, and set `externalId` to the source row's id. Then import it into the workspace `acme`, with
> `--dry-run` first.

`--dry-run` checks every line, project, and author without writing anything:

```bash
spantail entries import work-entries.jsonl --workspace acme --dry-run
```

Set each entry's `externalId` to its id in the old system. Importing the same data again then updates those entries
instead of duplicating them, so you can try a part first, fix the mapping, and run the full set.

## Agent activity

Agent activity is not migrated. It is recorded from the moment each person
[signs in on their computer](/guides/capturing-agents/).
