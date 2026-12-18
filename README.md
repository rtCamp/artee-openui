# ArTee (experimental build with OpenUI)

<img
  src="assets/artee-answers-with-ui.gif"
  alt="ArTee answers a question about moving a site from Adobe Experience Manager to WordPress with cards, among them a list of the migration's risks and how each is handled"
  width="100%"
/>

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

Or run the demo locally: it replays recorded replies with no service, keys
or network calls (Node 24 and pnpm).

```sh
pnpm install
pnpm dev     # builds the package, then serves the demo at http://localhost:5173
```

[The local demo](docs/demo.md) lists what each scenario shows.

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

## Quick start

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

## Documentation

- [Two entries](docs/entries.md): the React-free `core` for a server, and
  the React side for a page.
- [Components](docs/components.md): every card, data cards and their
  tools, and the buttons a model can write.
- [Building blocks](docs/building-blocks.md): the lower-level pieces a
  model composes into its own layout.
- [`ArteeCards` props](docs/props.md): everything the renderer takes, and
  how cards load and reveal.
- [Styles](docs/styles.md): restyling the cards through their tokens.
- [Upgrading](docs/upgrading.md): changes from earlier releases.
- [Develop](docs/develop.md): working on this package.

## Watch the demo

The full walkthrough on YouTube:

<a href="https://www.youtube.com/watch?v=vcaGILkfNAw">
  <img
    src="https://img.youtube.com/vi/vcaGILkfNAw/maxresdefault.jpg"
    alt="Watch the ArTee demo on YouTube"
    width="100%"
  />
</a>

## License

MIT, © rtCamp.
