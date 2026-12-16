# Spantail documentation

The documentation site of [Spantail](https://github.com/spantail/spantail), in English and
Japanese, built with [Astro](https://astro.build) + [Starlight](https://starlight.astro.build)
(theme: [Nova](https://starlight-theme-nova.pages.dev), audience split:
[starlight-sidebar-topics](https://starlight-sidebar-topics.netlify.app)).

This repository holds the **V2** docs, published at <https://docs-v2.spantail.com> until Spantail
v2.0 is released. The V1 docs at <https://docs.spantail.com> still come from `apps/docs` on the
`main` branch of `spantail/spantail`; fix them there.

The site was moved here from `spantail/spantail` with its history. Issue and pull request numbers
in commits from before the move refer to that repository.

To contribute, read [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Run it locally

Prerequisites: Node.js 24+ and pnpm 11+.

```bash
pnpm install
pnpm dev            # dev server with hot reload → http://localhost:4321
pnpm build          # production build into dist/
pnpm preview        # serve the production build
pnpm lint           # biome check (use `pnpm lint:fix` to autofix)
pnpm typecheck      # astro check (content + config types)
pnpm check:links    # internal links and anchors in dist/; run `pnpm build` first
```

Search (Pagefind) works only in a production build: `pnpm build && pnpm preview`.

## Deploy

The [`Deploy` workflow](.github/workflows/deploy.yml) publishes every push to `main` as static
assets of the Cloudflare Worker `spantail-docs-v2` ([`wrangler.jsonc`](wrangler.jsonc)), and
attaches the Worker's custom domain. It needs these repository secrets:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | A token with **Account → Workers Scripts → Edit** on the account that holds the `spantail.com` zone, and **Zone → Workers Routes → Edit** on `spantail.com` |
| `CLOUDFLARE_ACCOUNT_ID` | The ID of that account |
| `CF_BEACON_TOKEN` (optional) | The site token of Cloudflare Web Analytics. Without it the pages carry no analytics |

### Switch to docs.spantail.com at the v2.0 release

In one pull request:

1. `astro.config.mjs`: set `site` to `https://docs.spantail.com`.
2. `wrangler.jsonc`: set the route's `pattern` to `docs.spantail.com`, and remove the comment
   above it.
3. Delete `public/_headers`, which keeps the site out of search engines.
4. Update the text that describes the time before the release: this README, `CONTRIBUTING.md`, and
   `AGENTS.md` (search for `v2`).

Merging it deploys the site and moves the domain here from the Worker that serves the V1 docs.
Then check in the Cloudflare dashboard that `docs.spantail.com` belongs to `spantail-docs-v2`, and
remove `docs-v2.spantail.com` if it is still attached. The app's help links are switched in
`spantail/spantail` at the same time; see its
[`docs/releasing.md`](https://github.com/spantail/spantail/blob/v2/docs/releasing.md).
