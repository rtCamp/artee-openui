# ArTee (experimental build with OpenUI)

<a href="https://www.youtube.com/watch?v=vcaGILkfNAw">
  <img
    src="https://img.youtube.com/vi/vcaGILkfNAw/maxresdefault.jpg"
    alt="Watch the ArTee demo on YouTube"
    width="100%"
  />
</a>

ArTee's chat cards as an [OpenUI](https://www.openui.com/) component library.

[ArTee](https://rtcamp.com/artee/) is rtCamp's AI concierge. It answers a
visitor's questions about the services and products a company offers, then
shows the answer as the right cards: a comparison, case studies with their
results, a project timeline, a question to pick from, or a form to talk to
the team.

With this package a model writes its cards in OpenUI Lang, and OpenUI's
renderer draws them as they stream in. It uses only OpenUI's open-source
packages, `@openuidev/lang-core` and `@openuidev/react-lang`.

<!-- SCREENSHOT: a reply on the live page, a comparison and case studies under the answer -->

## Try it

ArTee runs on this package at
[artee-openui.rtcamp.com](https://artee-openui.rtcamp.com/): ask it about
rtCamp's services, products or case studies.

The demo in [`example/`](example) replays replies recorded from ArTee's
service into `ArteeCards`, token by token, with no service, keys or network
calls. It needs Node 24 and pnpm:

```sh
pnpm install
pnpm dev     # builds the package, then serves the demo at http://localhost:5173
```

Pick a scenario at the top of the page:

- **Compare AEM vs WordPress**: a `Compare` table and `Cases` from a Query.
- **Case studies**, **Products**, **AI for a newsroom**: data cards whose
  queries a local tool provider answers after a short delay, so each shows
  its skeleton first.
- **Pricing**: a question card; the streamed program is replaced by the
  final one, as the service sends it.
- **Readiness check**: answer it to see the score on its gauge.
- **Layouts and actions**: `Tabs` and a `Row`, and model-written buttons
  that filter the clients wall through `$industry`, reset it, open a page
  and ask a follow-up.
- **Site speed**, **Talk to the team**: `Stats`, and the handoff form.

Follow-ups lead on to other recordings. "Read-only" shows the chat as a
shared link does: only links work. The two scenarios no recording covered
are written in the same format and marked "written" in the picker.

<!-- SCREENSHOT: the demo with the scenario picker -->

## Two entries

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

## Components

One answer, drawn with these components as it streams in:

<img
  src="assets/artee-answers-with-ui.gif"
  alt="ArTee answers a question about moving a site from Adobe Experience Manager to WordPress with cards, among them a list of the migration's risks and how each is handled"
  width="100%"
/>

Arguments are positional, in this order; `?` marks an optional one.

| Kind    | Components                                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root    | `Reply(children)`                                                                                                                                                                     |
| Layout  | `Stack(children, gap?)`, `Row(children)`, `Section(title, children)`, `Tabs(tabs: {label, children}[])`                                                                               |
| Content | `KeyPoints(title?, points)`, `Timeline(title?, phases)`, `Compare(title?, columns, rows, highlight?)`, `Stats(title?, items)`, `Risks(title?, items)`, `Flow(title?, nodes, key?)`    |
|         | `Meme(top, bottom, prop?, pose?)`, `Ask(q, style?, about?, options, id?)`, `Range(q, min, max, step?, value?, unit, unit1?, about?)`, `Follow(items)`, `Handoff(rows?, id?, invite?)` |
| Data    | `Cases(data)`, `Quote(data)`, `Reading(data)`, `Clients(data, industry?)`, `Services(data)`, `Product(data)`, `Products(data)`, `Redirect(data)`, `Ready(data)`                       |
| Actions | `Actions(buttons)`, `Button(label, action?, style?)`                                                                                                                                  |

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

<!-- SCREENSHOT: an answered readiness check with its gauge -->

### Model-written actions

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

## Building blocks

The cards above are finished designs a model picks from. The building
blocks are lower-level pieces, styled with the same `--artee-*` tokens,
that a model composes into a new layout for each answer. They ship in the
regular release, beside the cards; the default prompt (`arteeCorePrompt`)
leaves them out, and the blocks prompt (`arteeBlocksPrompt`) teaches them.

Containers hold blocks, cards and layouts:

- `Panel(children, title?, eyebrow?, tone?)`: a card made of blocks, with
  `tone` `"plain"` (default), `"soft"`, `"accent"` or `"dark"`.
- `Grid(children, columns?)`: panels or blocks side by side in `2`
  (default), `3` or `4` columns, one column on narrow screens.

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

## Install

The package is published to GitHub Packages, so an install needs a GitHub
token that can read packages (a classic personal access token with
`read:packages`, or `GITHUB_TOKEN` in a workflow). Point the `@rtcamp`
scope at the registry in your project's `.npmrc`:

```ini
@rtcamp:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Then, with `GITHUB_TOKEN` set in your environment:

```sh
pnpm add @rtcamp/artee-openui @openuidev/react-lang @openuidev/lang-core zod react react-dom
```

## Use

```tsx
import { useMemo } from 'react';
import { ArteeCards, arteeToolProvider } from '@rtcamp/artee-openui';
import '@rtcamp/artee-openui/styles.css';

function Reply({ program, streaming, ids, questions, handoffs, onSend, onSkip, onHandoff }) {
  const tools = useMemo(
    () => arteeToolProvider('https://service.example/', { ...ids, path: 'api/openui/tools/' }),
    [ids.sessionId, ids.userId],
  );
  return (
    <ArteeCards
      program={program}
      streaming={streaming}
      toolProvider={tools}
      questions={questions}
      handoffs={handoffs}
      mascot="/images/mascot.webp"
      team={{ name: 'Sam', photo: '/images/sam.jpg', responseTime: 'We reply within a day.' }}
      renderBooking={(id) => <Booking handoff={id} />}
      onError={(errors) => console.warn(errors)}
      onAction={(action) => {
        if (action.type === 'send') onSend({ message: action.message });
        if (action.type === 'answer') onSend({ message: action.message, answer_to: action.id });
        if (action.type === 'book') onSend({ message: action.message, action: 'book_call' });
        if (action.type === 'open') window.open(action.url, '_blank', 'noopener');
        if (action.type === 'skip') onSkip(action.id);
        if (action.type === 'handoff') onHandoff(action.id, action.details);
      }}
    />
  );
}
```

### Props

- `program`: the reply's OpenUI Lang program, as it streams or once final.
  `finalProgram(streamed, final)` merges a final program or patch over the
  streamed one by statement.
- `cards`: for a reply stored before programs, its cards in the render shape
  (`{ kind, … }`); they go through `cardsToOpenUI`.
- `streaming`: whether the reply is still streaming. Question cards and the
  handoff form are off while it is.
- `toolProvider`: what loads the data cards' queries.
  `arteeToolProvider(url, { sessionId, userId, path }, fetch?)` posts
  `{ args, session_id, user_id }` to `{url}{path}{name}` and reads
  `{ result }`. `path` is the tools' route under `url`: `openui/tools/`
  (`TOOLS_PATH`) unless you pass your own, as in
  `{ path: 'api/v1/openui/tools/' }`; a leading slash is ignored and a
  trailing one added;
  the ids let the service fill a card for the conversation. The same call
  is answered once; a failed one is fetched again on retry.
- `onAction`: `(action: ArteeAction, source: HTMLElement | null) => void`.
  `source` is the element the action left from: the button or link pressed,
  or, for an option picked with its number key or several sent with
  Continue, the question card itself. A page that rises a sent message from
  where it was picked uses it for taps and number keys alike. The action is
  one of these:
  - `send` and `answer` (with `id`, the card's `answer_to`) and `book` come
    from OpenUI's `ToAssistant` step, its context carrying `answer_to` or
    `action: 'book_call'`;
  - `open` (a `url`, web addresses only) comes from OpenUI's `OpenUrl` step,
    for every link in a card;
  - a model-written `Button` sends `send` and `open` only (see
    [Model-written actions](#model-written-actions));
  - `skip` (an `id`) and `handoff` (an `id` and the form's `details`: `name`,
    `email`, `notes`, `website`, `rows`) are this package's own steps,
    `ArteeSkip` and `ArteeHandoff`.
- `onError`, `onStateUpdate`, `initialState`: passed to OpenUI's renderer.
  Cards keep their interactive state (a tab, a filter, readiness picks, an
  opened handoff, its draft) in OpenUI's state, so storing what
  `onStateUpdate` reports and passing it back as `initialState` restores it.
- `questions`: per question card id, `{ answer?, open?, disabled?, anchor? }`;
  an answered readiness check takes `anchor` as its element id.
- `handoffs`: per handoff id, `{ sending?, error?, sent? }`.
- `mascot`, `team`, `image`: the mascot's image, the team's details
  (`name`, `company` for the form's label, `photo`, `responseTime`), and a
  page's featured image by its URL (a case study's, a product's, and each
  product tile's on the `Products` card).
- `logo`: `(name: string) => string | undefined`, a client's logo by its
  name. The `Clients` wall draws each client it finds a logo for as that
  logo (its name as the image's alt text), still linked to its case study,
  and any other client as its name.
- `mark`: `(label: string) => string | undefined`, the mark of a
  certification or partnership a `Badge` names, by the badge's text. A badge
  with a mark draws the mark beside its text on a light tile, and marked
  badges next to each other in a `Panel` sit side by side; any other badge
  stays a pill.
- `contact`: `{ name?, email? }`, what the visitor already gave the page
  (kept in their own browser, say). A `Handoff` form fills its empty name and
  email fields with it once; an edit is never overwritten.
- `renderMascot`: `(pose: MemePose) => ReactNode`, the page's own mascot
  for the `Meme` card in its pose (`'needs'` or `'working'`), drawn in place
  of the `mascot` image (a rigged, posed mascot, say).
- `renderBooking`: what shows under "Message sent", by handoff id.
- `follow`: `{ show?, disabled? }` for the reply's `Follow` card. It shows
  by default; `show: false` hides it (an older reply, or a question still
  open) and `disabled: true` turns it off (another tab sends). It is also off
  while the reply streams.
- `next`: `{ show? }`; `show: false` hides what comes next (questions,
  follow-ups, the handoff), as a page does while a reply is still written.
- `still`: true when the reply's cards were already on screen while it was
  written, so its show cards and skeletons don't rise in again. A card that
  mounts after the first draw (its data came in, or the cards before it
  did) still rises, once. Each card keeps the rise it mounted with, so
  passing `still` to the same `ArteeCards` once the reply settles changes
  nothing on screen; keeping one `ArteeCards` mounted from the streaming
  reply to the settled one keeps every card, skeletons included, in place.
- `readOnly`: true where the chat cannot send (a shared chat). Every button
  that sends or opens a flow is off: service tiles, product picks, question
  and follow-up options, readiness answers, the handoff invitation and form,
  and model-written buttons that send; a product's "Book a demo" is left
  out. Links still open, and only `open` actions reach `onAction`.

Each data card shows its own query's state from OpenUI's data sources: a
skeleton until its query has run, and a notice with OpenUI's retry when it
failed. The rest of the reply is never dimmed while a query loads.

Cards show in reading order. In a reply or layout, the cards after one still
waiting for its data wait with it, so only the first shows a skeleton; once
its data is in, its query failed, or `queryTimeout` passed, it shows and the
cards after it follow, each rising in as it mounts. A card once shown stays,
so one that loads again (a filter, a retry) never hides the cards after it.

- `queryTimeout`: how long a query may hold the cards after it, in
  milliseconds (default `8000`). A query given up on leaves its card with
  its default data, which for most cards draws nothing.
- `pace`: milliseconds between cards, to reveal a reply one card at a time
  in reading order, its end card last: the first card at once, each next
  one `pace` after the one before and never while that one still waits for
  its data. Cards streamed in later join the order, so a page can pass the
  program as it streams and watch OpenUI draw it card by card. A layout
  shows with its first card; of a set of tabs only the first tab is paced.
  Without a pace every card shows as soon as it can.
- `onShown`: called once, when the reply has stopped streaming and its last
  card has been on screen for `pace`, so a page can bring in what comes
  after the cards (its sources, its feedback buttons) in turn.
- `shown`: true when the reply's cards were already revealed elsewhere (the
  page drew them while the reply was written, then remounted it as
  settled): every card shows at once, none rises, and `onShown` is called
  straight away.

The cards' rules are scoped to `.artee-cards`, so a page's own elements with
the same class names are never touched.

An `Ask` answers to its `id`, else the statement that holds it, else its
`about`, else its question.

### Styles

`@rtcamp/artee-openui/styles.css` is one plain CSS file, compiled from the
SCSS in `src/styles`. Every colour, size, space, radius and timing is a
custom property on `.artee-cards` (`--artee-red`, `--artee-font`,
`--artee-radius-card`, …), so you can restyle the cards by overriding them:

```css
.artee-cards {
  --artee-red: #0a66c2;
  --artee-accent-ink: #004182;
  --artee-font: inherit;
}
```

Cards rise in when an ancestor has the `is-entering` class.

## Upgrading from 0.1

- Every class now starts with `artee-` (0.1 used a different class
  prefix); a page that styled or queried the cards by class renames its
  selectors. The `--artee-*` tokens and the `.artee-cards` scope are
  unchanged.
- The tool provider's default path is `openui/tools/`. Pass your route as
  `arteeToolProvider(url, { sessionId, userId, path: '<your route>/' })`.
- `Actions` and `Button` are new in the library, so `arteeCorePrompt()`
  now teaches OpenUI's action steps. A service that told its model never to
  write `@` steps or buttons can drop that rule.

## Develop

```sh
pnpm install
pnpm check   # typecheck, test, build, the example's typecheck and build, format
pnpm dev     # build, then serve the example
```

The example lives in `example/`, a workspace package that is never
published.

## License

MIT, © rtCamp.
