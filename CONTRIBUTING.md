# Contributing to the Spantail docs

This guide covers what is specific to the documentation. How we work in general — discussions,
claiming an issue, the code of conduct, reporting a vulnerability — is the same as for Spantail
itself: see its [contributing guide](https://github.com/spantail/spantail/blob/main/CONTRIBUTING.md).

Contributions, issues, and pull requests are in **English**. To run the site, see
[`README.md`](README.md).

## Where to send a change

- A mistake or a gap in the V2 docs → an issue or a pull request here.
- The app does not do what the docs say, and the docs are right → an issue in
  [`spantail/spantail`](https://github.com/spantail/spantail/issues).
- The V1 docs (docs.spantail.com) → `apps/docs` on the `main` branch of `spantail/spantail`.

## Pages

- Pages live in `src/content/docs/`. English is the root locale; Japanese mirrors it under
  `src/content/docs/ja/` with the same paths.
- Each page is Markdown or MDX with `title` and `description` frontmatter. Its URL comes from its
  file path: `guides/reports.md` is `/guides/reports/` and `/ja/guides/reports/`.
- The top bar (audiences) and each audience's sidebar are defined in `astro.config.mjs`. A new page
  needs a `{ slug: "..." }` entry in its topic's `items`.
- The landing page is `src/content/docs/index.mdx` and its `ja` twin.
- When a published page moves, add its old paths to `public/_redirects`.
- The app links to pages and headings of this site (search `spantail/spantail` for `docsUrl`).
  When you move a page or rename a heading the app links to, change the app too.
- The [glossary](src/content/docs/guides/glossary.md) decides what a thing is called in English and
  Japanese, in the docs and in the app. Name a new concept there first. The wording rules for
  writers are in
  [Language rules](https://github.com/spantail/spantail/blob/v2/docs/conventions.md#language-rules).

## Translations

The site ships in English and Japanese. **English is the source of truth**: a page is written in
English first, and the Japanese version follows it.

**Write documentation in English only.** A pull request does not need a Japanese counterpart, and
reviewers will not ask you for one. Improve the English page; we translate it afterwards. If you do
speak Japanese and want to translate, that is welcome — as a *separate* pull request, so that a
change to the content and a change to its translation can be reviewed independently. Title it
`docs(ja):`.

*For maintainers:* Starlight falls back to English per **page**, not per section. A new English
page with no Japanese twin renders in English with a translation notice — safe to merge alone. A
new *section* added to a page that already has a Japanese twin does not fall back: it is simply
absent from the Japanese page until someone adds it.

## Pull requests

Open a pull request against `main`, with one logical change and a
[Conventional Commits](https://www.conventionalcommits.org/) title. Say why the change is needed,
what changed, where reviewers should look, and how you checked it.

Before requesting review, make sure this passes:

```bash
pnpm lint && pnpm typecheck && pnpm build && pnpm check:links
```

Every commit must be signed off with `git commit -s`, certifying the [`DCO`](DCO); CI fails a pull
request with an unsigned commit. If you forgot:

```bash
git commit --amend -s --no-edit    # the last commit
git rebase --signoff origin/main   # every commit on the branch
```
