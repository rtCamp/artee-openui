# AGENTS.md

Engineering standards for `@rtcamp/artee-openui`. They apply to humans and AI agents alike. Read this before writing code. `CLAUDE.md` is a symlink to this file, so there is one copy to keep up to date.

## What this repo is

ArTee's chat cards as an [OpenUI](https://www.openui.com/) component library. A model writes a reply's cards as an OpenUI Lang program: layouts, content cards, and data cards fed by `Query` tools. Each component is a Zod schema for its props plus a React renderer that draws it, under a `Reply` root. What a card does comes back through OpenUI's actions. Only OpenUI's open-source packages are used, never its hosted services. See `README.md` for the public API.

Use OpenUI's own API wherever it has one: the renderer's slots and query states, its built-in actions, its forms and validators, `useStateField` for interactive state, `Query` for data. Hand-rolled React is for what OpenUI does not cover.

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
  index.ts          # the React entry: every export goes through here, plus all of core
  core/             # the React-free entry, @rtcamp/artee-openui/core
    index.ts        #   its exports
    content.ts      #   Zod props of the cards the model writes in full
    data.ts         #   Zod shapes of the tools' results and the data cards' props
    layout.ts       #   layoutFamily(): Reply and the layouts, and the children they hold
    specs.ts        #   COMPONENTS: every component's props and description, in order
    groups.ts       #   COMPONENT_GROUPS, and the model-facing Ask and Handoff props
    tools.ts        #   TOOLS: each tool's args, result and empty value; ToolSpec descriptors
    library.ts      #   arteeCoreLibrary (no renderers), arteeModelLibrary and arteeCorePrompt
    blocks.ts       #   experimental: the building blocks' Zod props, and their layout family
    blockSpecs.ts   #   BLOCK_COMPONENTS, and the blocks superset's components and groups
    blocksLibrary.ts #  arteeBlocksCoreLibrary, arteeBlocksModelLibrary and arteeBlocksPrompt
    serialize.ts    #   render-shape cards -> OpenUI Lang (cardsToOpenUI)
    program.ts      #   finalProgram: a final program merged over the streamed one
  library.tsx       # arteeLibrary: the blocks superset with a renderer for each component
  ArteeCards.tsx    # the renderer wrapper (Renderer.Root and its slots)
  context.tsx       # page state the cards read (questions, handoffs, team, ...) and each card's key
  reveal.tsx        # each card's query state, query deadlines, and the reading-order reveal
  order.ts          # a reply's cards in reading order, for the paced reveal
  sequence.tsx      # the paced reveal's clock: one card at a time in reading order, and onShown
  source.tsx        # the element a card action leaves from, handed to onAction
  actions.ts        # card actions as OpenUI action plans, read back for the page
  plan.ts           # modelPlan: the steps a model-written Button may run
  toolProvider.ts   # arteeToolProvider: the Query tools over HTTP, answers cached by args
  cards/            # one file per card family; handoff/ is the OpenUI form; blocks/ the building blocks
    inPanel.ts      #   InPanel: set by a Panel, so the cards in it draw bare (artee-show--bare)
  styles/           # SCSS partials, compiled to dist/artee-cards.css; card rules load under .artee-cards
scripts/            # build helpers, TypeScript
test/               # Vitest, in happy-dom
example/            # the runnable demo (Vite + React), a workspace package never published
  src/recordings/   #   replies recorded from the service, as server-sent events
```

The example follows the same standards (TypeScript only, `@/` imports into its own `src`, SCSS with its own tokens). It consumes the built package, so `pnpm dev` and `pnpm check` build first. Its data is public site content only.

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
pnpm check       # typecheck + test + build + the example's typecheck and build + format
pnpm dev         # build, then serve the example
pnpm build       # tsdown -> dist/index.js + dist/core.js with their .d.ts; sass -> dist/artee-cards.css
pnpm test        # vitest
```

Every behaviour change comes with a test. `test/core.test.ts` keeps the React library identical to the blocks core library, with every card of the default one, and covers parsing programs and stored cards. `test/blocks-core.test.ts` keeps the default prompt free of the building blocks and parses a block program; `test/blocks.test.tsx` and `test/blocks-more.test.tsx` draw the blocks and their reading order, and `test/bare.test.tsx` the cards drawn bare inside a Panel. `test/render.test.tsx` covers drawing through `ArteeCards`, streaming and query states; `test/interact.test.tsx` covers what a visitor does (answers, links, state, the handoff form); `test/actions.test.ts` and `test/tools.test.ts` cover the actions and the tool provider; `test/model-actions.test.tsx` covers `Actions`, `Button`, `modelPlan` and a model-set `$binding`; `test/ready.test.tsx` covers the readiness check's done state and gauge; `test/reveal.test.tsx` and `test/stage.test.tsx` cover the reading order and the cards' rise, `test/sequence.test.tsx` the paced reveal and `onShown`, `test/source.test.tsx` the element an action leaves from, and `test/page.test.tsx` the page's mascot slot and read-only chat.

## CI and releases

- `ci.yml` runs `pnpm check` on GitHub-hosted runners. A public repository never runs pull requests from forks on self-hosted runners.
- Every GitHub Action is pinned to a full commit SHA, with its version in a trailing comment (`actions/checkout@<sha> # v7.0.1`). The same goes for container images, pinned by digest. Never use a floating tag.
- A pushed tag `v<version>` matching `package.json` publishes the package to GitHub Packages (`publish.yml`).

## Commits and pull requests

- **Conventional Commits** (`feat:`, `fix:`, `build:`, `docs:`, …), each with a body that says why.
- **No AI attribution**, ever: no `Co-Authored-By` trailer, and no "Generated with …" line in commits, PR titles or descriptions.
- **Branches** are named for the work (`type/topic`, e.g. `feat/handoff-card`), never after a person.
- Pull requests target `develop`, the default branch.
