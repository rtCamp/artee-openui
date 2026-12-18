# `ArteeCards` props

See the [quick start](../README.md#quick-start) for a full example.

## Content and data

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

## Actions and state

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
    [Model-written actions](components.md#model-written-actions));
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

## The page's own details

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

## What shows, and when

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

## Loading and the paced reveal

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

To restyle the cards, see [Styles](styles.md).
