# The local demo

The demo in [`example/`](../example) replays replies recorded from ArTee's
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
