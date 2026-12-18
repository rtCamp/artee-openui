# Two entries

- **`@rtcamp/artee-openui/core`** has no React. It holds each component's
  name, Zod props and description (`COMPONENTS`) in groups
  (`COMPONENT_GROUPS`), a lang-core library with no renderers to parse with
  (`arteeCoreLibrary`), the library a model is prompted with
  (`arteeModelLibrary`, without the `id` and `invite` only a server sets),
  the prompt helper (`arteeCorePrompt`), and the data tools: their names,
  argument and result schemas, and types (`TOOLS`, `ToolArgs`,
  `ToolResults`). A server parses and prompts with it, with
  `@openuidev/lang-core` and `zod` as peers; React is an optional peer.
- **`@rtcamp/artee-openui`** is the React side: the same components with
  their renderers (`arteeLibrary`, built from the core list so names and
  argument order cannot drift), `ArteeCards`, the page context and the tool
  provider. It re-exports everything in `core`.
