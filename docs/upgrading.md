# Upgrading

## From 0.1

- Every class now starts with `artee-` (0.1 used a different class
  prefix); a page that styled or queried the cards by class renames its
  selectors. The `--artee-*` tokens and the `.artee-cards` scope are
  unchanged.
- The tool provider's default path is `openui/tools/`. Pass your route as
  `arteeToolProvider(url, { sessionId, userId, path: '<your route>/' })`.
- `Actions` and `Button` are new in the library, so `arteeCorePrompt()`
  now teaches OpenUI's action steps. A service that told its model never to
  write `@` steps or buttons can drop that rule.
