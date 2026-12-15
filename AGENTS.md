# AGENTS.md

Engineering standards for `@rtcamp/artee-openui`. They apply to humans and AI agents alike. Read this before writing code. `CLAUDE.md` is a symlink to this file, so there is one copy to keep up to date.

## What this repo is

ArTee's chat cards as an [OpenUI](https://www.openui.com/) component library. Each card kind is an OpenUI component (a Zod schema for its props, a React component that draws it), under a `Reply` root. A reply's cards become an OpenUI Lang program, and the OpenUI renderer draws it. What a card does comes back through OpenUI's actions. See `README.md` for the public API.

**This repository is open source.** It holds the cards' shapes, markup, styles and the OpenUI wiring, and nothing else. Never commit:

- service code, model prompts or instructions;
- content, data or settings of any deployment;
- how a backend checks or produces cards;
- internal names, people, tickets or links;
- secrets of any kind.

Read every diff with that in mind before you push.

## Layout

```
src/
  index.ts        # the public API: every export goes through here
  library.tsx     # the OpenUI library (arteeLibrary): one component per card kind, Reply root
  schemas.ts      # Zod props for each card kind
  names.ts        # component names and descriptions
  serialize.ts    # cards -> OpenUI Lang (cardsToOpenUI)
  ArteeCards.tsx  # the renderer wrapper
  context.tsx     # page state the cards read (questions, team, handoff form, ...)
  actions.ts      # card actions through OpenUI's action system
  prompt.ts       # OpenUI model instructions from the library
  cards/          # one file per card family
  styles/         # SCSS partials, compiled to dist/artee-cards.css
scripts/          # build helpers, TypeScript
test/             # Vitest
```

## Non-negotiable standards

1. **TypeScript only.** Source, scripts and configs are `.ts`/`.tsx`. No `.js`, `.mjs` or `.cjs` files. Scripts run on Node 24's type stripping (`node scripts/x.ts`).
2. **`@/` imports, no extensions.** Import a module from `src` as `@/cards/Ask`, never by a relative path across folders and never with a `.js` (or any) extension. tsdown resolves the alias at build time, and Vitest mirrors it in `vitest.config.ts`.
3. **Strict TypeScript.** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature` and `verbatimModuleSyntax`. No `any`. No ignore directives anywhere (`@ts-ignore`, `@ts-expect-error`, `eslint-disable`, …). If a type fights you, fix the code.
4. **No comments on types.** No `/** … */` or `//` on interfaces, type aliases, their fields or data constants. Names carry the meaning. Functions get a docblock that says what they do. No narrative comments about history or decisions.
5. **No source file over 300 lines.** That covers `.ts`, `.tsx` and `.scss` (markdown and lockfiles are exempt). Split a file that grows past 300 into focused ones.
6. **Styles are SCSS.** One partial per card family in `src/styles/`, pulled together by `artee-cards.scss` with `@use`. Breakpoints come from the map in `_breakpoints.scss` through `@include from(sm)`, never a raw `@media (min-width: …)`. Consumers import the compiled `@rtcamp/artee-openui/styles.css`.
7. **Every design value is a token.** Colours, fonts, sizes, spacing, radii and timings are `--artee-*` custom properties defined once on `.artee-cards`. A rule never writes its own number; add the token first. That is what lets another site restyle the cards.
8. **Never use `!important`.** Fix the selector or the order instead.
9. **Never edit a file with a script.** No `sed -i`, `perl`, `awk` or generated patches over repo files. Open the file and edit it.
10. **Keep it green.** `pnpm check` (typecheck, test, build, format) passes before every commit.

## Dependencies

- **pnpm only**, the version in `package.json`'s `packageManager`. Never add an npm or yarn lockfile.
- **7-day release-age quarantine.** `pnpm-workspace.yaml` refuses any package version published less than a week ago. Don't weaken it, and don't add `minimumReleaseAgeExclude`.
- **Dependency build scripts stay blocked.** Review a new one and list it under `allowBuilds` as `false` unless it truly must run.
- React, `@openuidev/react-lang` and `zod` are peer dependencies; the host app provides them.

## Build and test

```sh
pnpm install
pnpm check       # typecheck + test + build + format
pnpm build       # tsdown -> dist/index.js + dist/index.d.ts; sass -> dist/artee-cards.css
pnpm test        # vitest
```

Every behaviour change comes with a test. `test/serialize.test.ts` covers serialization: cards to OpenUI Lang and back through OpenUI's parser. `test/render.test.tsx` covers rendering through `ArteeCards`.

## CI and releases

- `ci.yml` runs `pnpm check` on GitHub-hosted runners. A public repository never runs pull requests from forks on self-hosted runners.
- Every GitHub Action is pinned to a full commit SHA, with its version in a trailing comment (`actions/checkout@<sha> # v7.0.1`). The same goes for container images, pinned by digest. Never use a floating tag.
- A pushed tag `v<version>` matching `package.json` publishes the package to GitHub Packages (`publish.yml`).

## Commits and pull requests

- **Conventional Commits** (`feat:`, `fix:`, `build:`, `docs:`, …), each with a body that says why.
- **No AI attribution**, ever: no `Co-Authored-By` trailer, and no "Generated with …" line in commits, PR titles or descriptions.
- **Branches** are named for the work (`type/topic`, e.g. `feat/handoff-card`), never after a person.
- Pull requests target `main`.
