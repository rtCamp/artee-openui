# artee-openui

ArTee's chat cards as an [OpenUI](https://www.openui.com/) component library.

[ArTee](https://rtcamp.com/artee/) is rtCamp's AI concierge. It answers a
visitor's questions about the services and products a company offers, then
shows the answer as the right cards: a comparison, case studies with their
results, a project timeline, a question to pick from, or an invitation to
talk to the team.

This package is how a reply's cards reach the screen through OpenUI:

1. Each card kind is an OpenUI component with its props as a Zod schema
   (`Compare`, `KeyPoints`, `Timeline`, `Stats`, `Cases`, `Quote`, `Reading`,
   `Risks`, `Flow`, `Ask`, `Suggestions`, `Handoff`, plus `Card` for any other
   kind), under a `Reply` root.
2. A reply's cards become an OpenUI Lang program (`cardsToOpenUI`).
3. The OpenUI renderer draws the program with the page's own view of each
   card (`ArteeCards`).
4. What a card does (pick an option, skip a question, ask a follow-up) comes
   back through OpenUI's action system as an ArTee action.

The same library also builds the instructions that teach a model to answer
in these components directly (`arteePrompt`).

## Install

The package is published to GitHub Packages:

```sh
echo "@rtcamp:registry=https://npm.pkg.github.com" >> .npmrc
pnpm add @rtcamp/artee-openui @openuidev/react-lang react zod
```

## Use

```tsx
import { ArteeCards, createArteeLibrary, type CardView } from '@rtcamp/artee-openui';

// How your page draws each card, and what it may send back.
const view: CardView = (card, actions) => <MyCard card={card} actions={actions} />;

// Once, at module scope: OpenUI parsers memoize by library.
const library = createArteeLibrary(view);

function Reply({ cards, onSend }) {
  return (
    <ArteeCards
      cards={cards}
      library={library}
      onAction={(action) => {
        if (action.type === 'send') onSend({ message: action.message });
        if (action.type === 'answer') onSend({ message: action.message, answer_to: action.id });
      }}
    />
  );
}
```

`actions.send(message)`, `actions.answer(id, message)` and `actions.skip(id)`
travel through `useTriggerAction()` and the renderer's `onAction`.

## Develop

```sh
pnpm install
pnpm check   # typecheck, test, build, format
```

## License

MIT, © rtCamp.
