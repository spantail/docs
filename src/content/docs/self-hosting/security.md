---
title: Security
description: Secure-by-default behavior and self-hosting hardening.
---

Spantail is run by self-hosters, so an insecure default would be an insecure deployment. This
page summarizes the operator-facing parts of the security model. The full threat model is the
[`docs/security.md`](https://github.com/spantail/spantail/blob/main/docs/security.md) source of
truth in the repository.

## Fail closed by default

- The **session-signing secret is required and checked when auth code runs.** If
  `BETTER_AUTH_SECRET` is missing or shorter than 32 characters, any request that touches auth or
  session code errors out rather than signing forgeable sessions.
- **Optional integrations stay disabled until fully configured.** OAuth providers and email are
  unavailable unless their credentials are set — there is no half-configured surface.
- **The repository holds no secrets.** They are stored on the Worker; `wrangler.jsonc` holds only names and IDs.

## Captured content may be sensitive

Work entries and their notes are stored as people write them, and can appear in reports, share links, and
messages. Ask people not to put secrets in them.

From agents, Spantail keeps facts such as the title, repository, branch, times, and token counts. It never keeps
the conversation or code. A title can still give away something confidential; each person can
[turn titles off](/guides/capturing-agents/#session-titles). See
[What is recorded](/guides/capturing-agents/#what-is-recorded).

## Sharing is a capability URL

A public report share is reachable by **knowing its token** — there is no logged-in session
behind it, so the URL is a bearer secret. Shares are revocable, expirable, and can carry an
optional passcode. Because a stored snapshot is not re-filtered against live access, **revoke
existing shares when membership changes** if the historical content is sensitive.

## Custom domain behind Cloudflare Access

If you put the instance on a custom domain behind Cloudflare Access, Access is only a boundary
when it is the sole way in. By default every deploy keeps the Worker reachable at its
`*.workers.dev` URL (and its Version and Preview URLs), which bypass Access — the app still
requires sign-in, but SSO, device posture, and IP rules do not apply there. Turn those URLs off in
`wrangler.jsonc`; they then stay off across upgrades. The steps are in
[Custom domain behind Cloudflare Access](/self-hosting/deploy/#custom-domain-behind-cloudflare-access).

## Protect your repository

Anyone who can push to the production branch can deploy to your instance, so give write access only to people you
trust with it. The repository can be private.

If it is public, turn on GitHub's **secret scanning** and **push protection**. Both are free on public repositories:
they find credentials in the repository and stop new ones from being pushed.

## Learn more

- [`docs/security.md`](https://github.com/spantail/spantail/blob/main/docs/security.md) — the full threat model.
- [`docs/permissions.md`](https://github.com/spantail/spantail/blob/main/docs/permissions.md) — who can read and write each resource.
