---
title: Configuration
description: Environment variables, secrets, and bindings.
---

This page is the reference for everything you configure on a Spantail instance. For the
step-by-step deploy flow, see [Deploy to Cloudflare](/self-hosting/deploy/).

## Where settings live

- **Secrets and optional settings** are on the Worker. In the Cloudflare dashboard, open the Worker's
  **Settings → Variables and Secrets** and add each one with the type **Secret**. Use that type for every name in the
  table below, also for values that are not secret: the next deployment removes plain variables added there.
- **Names, IDs, and bindings** are in `wrangler.jsonc`: at the top of the repository the button created, or in
  `apps/web` in a clone of `spantail/spantail`. Edit it and deploy. Never put a secret in it.

You can also set a secret from a terminal, in the directory that holds `wrangler.jsonc`:

```bash
pnpm exec wrangler secret put <NAME>
```

On your own machine, the same names go in `.dev.vars` in that directory, which is not committed.

## Environment variables & secrets

| Name | Required | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | **Yes** | Signs session tokens. Must be **≥ 32 characters** — a missing or too-short value makes the Worker fail closed. Generate with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Optional | The address people open, such as `https://spantail.example.com`. It is used in email links, sign-in with Google or GitHub, and connections from apps. You don't need it when people use the one address the Worker is served from, because Spantail takes the address from each request. Set it when the instance answers at more than one address, such as a custom domain next to `*.workers.dev`, or when a proxy in front of it changes the host name. |
| `GOOGLE_OAUTH_CLIENT_ID` | Optional | Makes sign-in with Google available. An admin still turns it on in the app. |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Optional | Paired with the Google client ID. |
| `GITHUB_OAUTH_CLIENT_ID` | Optional | Makes sign-in with GitHub available. |
| `GITHUB_OAUTH_CLIENT_SECRET` | Optional | Paired with the GitHub client ID. |
| `AGENT_INGEST_ENABLED` | Optional | Set to `false` to turn agent capture off for the whole deployment: signing in on a device and sending agent activity are refused (`403`), and nothing is stored. Meant for an instance where anyone can sign up, such as a public demo. Unset, or any other value, keeps capture on. |
| `APP_ENV` | — | Leave it as it is. `wrangler.jsonc` says `development`, for your own machine, and the deploy command sets it to `production`. |

Leaving a provider's credentials blank keeps it unavailable — there is no half-configured
sign-in.

## Sign in with Google or GitHub

We recommend that people sign in with Google or GitHub rather than a password. Each takes three steps: register an OAuth app with the provider, set
its client ID and secret on the Worker, then enable the provider in the app. You can configure
either provider or both.

**1. Register an OAuth app with the provider.** Use your instance's origin — the value of
`BETTER_AUTH_URL` if you set one, otherwise the origin the app is served from (its
`*.workers.dev` URL or custom domain) — in the callback URL:

- **Google** — in the Google Cloud console, create an **OAuth 2.0 client ID** of type
  **Web application**, with `<your-origin>/api/auth/callback/google` as an **Authorized
  redirect URI**. Official guide:
  [Setting up OAuth 2.0](https://support.google.com/cloud/answer/6158849).
- **GitHub** — under **Settings → Developer settings → OAuth Apps**, create a **New OAuth App**
  with `<your-origin>/api/auth/callback/github` as the **Authorization callback URL**. Official
  guide:
  [Creating an OAuth app](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app).

Both providers give you a **client ID** and a **client secret** on creation.

**2. Set the credentials on the Worker**, as [above](#where-settings-live): `GOOGLE_OAUTH_CLIENT_ID` and
`GOOGLE_OAUTH_CLIENT_SECRET` for Google, `GITHUB_OAUTH_CLIENT_ID` and `GITHUB_OAUTH_CLIENT_SECRET` for GitHub.

**3. Enable the provider in the app.** This is an in-app admin action — during the
[setup wizard](/self-hosting/setup-wizard/) or later from
[Email & sign-in](/admin/email-sign-in/#sign-in-methods) in the Admin guide. A provider's toggle
unlocks only once its credentials are present.

Once Google or GitHub is in use, an admin can also
[turn off password sign-in](/admin/email-sign-in/#turn-off-password-sign-in). Keep the credentials
in place after that: if neither provider has them any more, password sign-in comes back so the
instance can be recovered.

## Bindings

Defined in `wrangler.jsonc`. The button creates the database and the bucket, and writes their names and ID there.

| Binding | Type | Role |
| --- | --- | --- |
| `DB` | D1 database | Primary database. |
| `UPLOADS` | R2 bucket | User-uploaded media (avatars, workspace logos, project icons). |
| `USER_HUB` | Durable Object | Per-user realtime fan-out for invalidation signals over WebSockets. The hub hibernates between events, so an open connection accrues Durable Object duration only while a change is relayed. |
| `EMAIL` | Email Service | Outbound email. Inert until your account onboards a sending domain on a Workers Paid plan. |
| `INGEST_RATE_LIMITER` | Rate limiter | Per-credential cap (120 requests / 60s) on the untrusted ingest path, so a leaked token cannot flood D1. |
