# Building blocks

The [cards](components.md) are finished designs a model picks from. The
building blocks are lower-level pieces, styled with the same `--artee-*`
tokens, that a model composes into a new layout for each answer. They ship
in the regular release, beside the cards; the default prompt
(`arteeCorePrompt`) leaves them out, and the blocks prompt
(`arteeBlocksPrompt`) teaches them.

## Containers

Containers hold blocks, cards and layouts:

- `Panel(children, title?, eyebrow?, tone?)`: a card made of blocks, with
  `tone` `"plain"` (default), `"soft"`, `"accent"` or `"dark"`.
- `Grid(children, columns?)`: panels or blocks side by side in `2`
  (default), `3` or `4` columns, one column on narrow screens.

## Leaves

Leaves hold plain text, no markdown:

- `Heading(text, eyebrow?, size?)`, `Text(text, tone?)`,
  `Badge(text, tone?)`, `Divider()`
- `Stat(value, label, note?, icon?, trend?)`, `Meter(label, value, note?)`
  (a level from 0 to 100), `Facts(rows: {label, value}[])`
- `Callout(title, text?, tone?, icon?)`, `List(items, marker?)`,
  `Feature(icon, title, text)`
- `Hero(title, text?, eyebrow?, tone?)`: a large lead statement for the
  top of a screen, with `tone` `"plain"` (default), `"accent"` or `"dark"`.
- `Steps(items: {title, text?}[], orientation?)`: numbered steps,
  `"column"` (default) or `"row"`, which stacks on narrow screens.
- `Accordion(items: {title, text}[])`: rows a visitor opens one at a time,
  the first open; the open row is kept in OpenUI's state.
- `ProsCons(pros, cons, prosLabel?, consLabel?)`: two short lists side by
  side, ticked and crossed, stacked on narrow screens.
- `Bars(items: {label, value, display?}[], title?)`: labelled bars, each
  `value` from 0 to 100 setting the width and `display` (e.g. `"3 of 5"`)
  the text shown, else the percentage.

An `icon` is one of `BLOCK_ICONS` (`zap`, `shield`, `gauge`, `rocket`, …).
In the paced reveal a `Panel` counts as one card, its blocks showing with
it, and a `Grid` shows its children one at a time, as a `Stack` does.

## Cards inside a Panel

A card inside a `Panel` is drawn bare: no border, shadow, radius or fill of
its own and no title, so the Panel's title is the only one; its body (rows,
logos, tiles, filters, buttons and links) stays. The bare card carries the
`artee-show--bare` class, and inside a `"dark"` Panel it sits on a light
inner surface. The same card outside a Panel is unchanged.

```
root = Reply([grid, next])
grid = Grid([speed, safety])
speed = Panel([Stat("2.1s", "Largest paint", "Down from 4.8s", "gauge", "down"), Meter("Pages passing", 92)], "Speed", "Performance", "accent")
safety = Panel([Feature("shield", "Hardened", "Least-privilege roles."), List(["Daily backups", "Audit log"], "check")], "Safety")
next = Callout("Next step", "Book an audit.", "info", "calendar")
```

## What the core entry adds

The blocks live in a second family, with its own `Reply` and layouts whose
children add the blocks, so nothing changes for a program of cards:
`arteeCoreLibrary`, `arteeModelLibrary`, `arteeCorePrompt()` and
`COMPONENTS` are as they were, and the default prompt names no block. The
core entry adds:

- `arteeBlocksCoreLibrary`: every card, the blocks family's layouts and
  the blocks, with no renderers, to parse block programs with;
- `arteeBlocksModelLibrary` and `arteeBlocksPrompt(options)`: the library
  and prompt for a model that writes blocks, with a "Blocks" group;
- `BLOCK_COMPONENTS`, `BLOCK_NAMES`, `BLOCK_CONTAINERS` (`Panel`, `Grid`),
  `BLOCKS_COMPONENT_GROUPS`, the `BlockName` and `BlockPropsOf` types, and
  each block's Zod props.

The React `arteeLibrary` holds the cards and the blocks, so `ArteeCards`
draws a program of either kind.
