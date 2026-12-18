# Components

Arguments are positional, in this order; `?` marks an optional one.

| Kind    | Components                                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root    | `Reply(children)`                                                                                                                                                                     |
| Layout  | `Stack(children, gap?)`, `Row(children)`, `Section(title, children)`, `Tabs(tabs: {label, children}[])`                                                                               |
| Content | `KeyPoints(title?, points)`, `Timeline(title?, phases)`, `Compare(title?, columns, rows, highlight?)`, `Stats(title?, items)`, `Risks(title?, items)`, `Flow(title?, nodes, key?)`    |
|         | `Meme(top, bottom, prop?, pose?)`, `Ask(q, style?, about?, options, id?)`, `Range(q, min, max, step?, value?, unit, unit1?, about?)`, `Follow(items)`, `Handoff(rows?, id?, invite?)` |
| Data    | `Cases(data)`, `Quote(data)`, `Reading(data)`, `Clients(data, industry?)`, `Services(data)`, `Product(data)`, `Products(data)`, `Redirect(data)`, `Ready(data)`                       |
| Actions | `Actions(buttons)`, `Button(label, action?, style?)`                                                                                                                                  |

For lower-level pieces a model composes into its own layout, see
[Building blocks](building-blocks.md).

## Data cards

Each data card takes the result of a `Query` on its tool, and shows a
skeleton while the query loads:

```
root = Reply([proof])
found = Query("case_studies", {items: [{id: "a-case"}]}, {items: []})
proof = Cases(found)
```

The tools are `case_studies`, `quote`, `reading`, `clients`, `services`,
`product`, `products`, `redirect` and `ready`. `Clients` also takes a
`$binding` for its industry filter, which a `Query` can read too.

## Layout and flow

A `Row` groups the cards that answer one part, one under another at full
width: a chat column is too narrow to set cards side by side. `Tabs` wrap
their labels.
`Handoff` with `invite` shows an invitation first, and its button opens the
form.

A `Ready` check shows its questions until the visitor sends a score or
skips it. Sending turns it into its result at once: the score on a
half-circle gauge split at each band's start, the band and what it means.
How it was closed lives in OpenUI's state, so it cannot be sent twice and a
restored reply keeps it; the page's `questions[id].answer` (and `anchor`)
win once they arrive.

An `Ask` answers to its `id`, else the statement that holds it, else its
`about`, else its question.

<!-- SCREENSHOT: an answered readiness check with its gauge -->

## Model-written actions

`Actions` holds a few `Button`s, and each `Button` takes an action in
OpenUI's own syntax: one `@step`, or `Action([...])` for several. The
model is taught them by `arteeCorePrompt()`, from OpenUI's prompt.

```
root = Reply([wall, acts])
$industry = ""
data = Query("clients", {industry: $industry}, {items: []})
wall = Clients(data, $industry)
acts = Actions([Button("Retail clients", @Set($industry, "Retail")), Button("Every client", @Reset($industry)), Button("Read the story", @OpenUrl("https://example.com/work/"), "primary"), Button("Ask about pricing", @ToAssistant("How is a project like this priced?"))])
```

- `@ToAssistant(message)` reaches `onAction` as `{ type: 'send', message }`.
  A context is dropped, so a model's button can never answer a question
  card or book a call.
- `@OpenUrl(url)` reaches it as `{ type: 'open', url }`, for web addresses
  only.
- `@Set($variable, value)` and `@Reset($variable)` change OpenUI state in
  place: `Clients` reads `$industry`, and a `Query` that passes it fetches
  again. Nothing reaches `onAction`.
- `@Run(query)` fetches a Query again; a Mutation never fires, and the
  page's own steps (`ArteeSkip`, `ArteeHandoff`) never run from a model's
  button.
- A `Button` without an action sends its label, as OpenUI's buttons do.
  `style` is `"primary"` or `"secondary"` (the default).

A button that sends is off while the reply streams and in a read-only chat;
one that only opens a link or changes state stays on. `modelPlan(action,
label)` is the filter, exported for a page that draws its own buttons.
