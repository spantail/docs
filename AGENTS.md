# AGENTS.md

The documentation site of [Spantail](https://github.com/spantail/spantail). Follow
[`CONTRIBUTING.md`](CONTRIBUTING.md) for pages, translations, wording, and pull requests;
[`README.md`](README.md) has the commands and how the site is deployed.

- Commits, issues, pull requests, and code comments are in English only. Sign off every commit
  (`git commit -s`).
- This repository is public. Never reference internal systems, customers, or any non-public
  information, and never commit credentials. Screenshots show demo data only.
- The docs describe Spantail V2. Check every statement against the code on the `v2` branch of
  `spantail/spantail`; where a page and the code disagree, the code is right.
- Keep it simple: no dependency, component, or option the docs do not need now.
- Merging to `main` publishes the site. Never run `pnpm run deploy` or `wrangler deploy` by hand.
- Done means `pnpm lint && pnpm typecheck && pnpm build && pnpm check:links` pass.
