# artee-openui

ArTee's chat cards as an [OpenUI](https://www.openui.com/) component library.

[ArTee](https://rtcamp.com/artee/) is rtCamp's AI concierge. It answers a
visitor's questions about the services and products a company offers, then
shows the answer as the right cards: a comparison, case studies with their
results, a project timeline, a question to pick from, or an invitation to
talk to the team.

This package is how a reply's cards reach the screen through OpenUI:

1. Each card kind is an OpenUI component with its props as a Zod schema, and
   draws the card itself in React (`Compare`, `KeyPoints`, `Timeline`,
   `Stats`, `Cases`, `Quote`, `Reading`, `Risks`, `Flow`, `Clients`, `Meme`,
   `Services`, `Product`, `Products`, `Redirect`, `Ask`, `Ready`, `Range`,
   `Suggestions`, `Handoff`), under a `Reply` root. `Card` carries any other
   kind and draws nothing.
2. A reply's cards become an OpenUI Lang program (`cardsToOpenUI`).
3. The OpenUI renderer draws the program with the library (`ArteeCards`).
4. What a card does (pick an option, skip a question, ask a follow-up, book a
   demo) comes back through OpenUI's action system as an ArTee action.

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
import { ArteeCards } from '@rtcamp/artee-openui';
import '@rtcamp/artee-openui/styles.css';

function Reply({ cards, questions, sent, onSend, onSkip }) {
  return (
    <ArteeCards
      cards={cards}
      streaming={false}
      questions={questions}
      mascot="/images/mascot.webp"
      team={{ name: 'Sam', photo: '/images/sam.jpg', responseTime: 'We reply within a day.' }}
      sent={sent}
      image={(url) => featuredImages.get(url)}
      renderHandoffForm={(card, { sent }) =>
        sent ? <Booking /> : <HandoffForm rows={card.rows} handoffId={card.id} />
      }
      onAction={(action) => {
        if (action.type === 'send') onSend({ message: action.message });
        if (action.type === 'book') onSend({ message: action.message, action: 'book_call' });
        if (action.type === 'answer') onSend({ message: action.message, answer_to: action.id });
        if (action.type === 'skip') onSkip(action.id);
      }}
    />
  );
}
```

### Props

- `cards`: the reply's cards, in order, as the service sent them.
- `onAction`: receives `send`, `answer`, `skip` and `book` actions.
- `streaming`: whether the reply is still streaming; question cards are
  disabled while it is.
- `questions`: per question card id, `{ answer?, open?, disabled? }`. A
  question is open by default; an answered `Ready` card shows its score.
- `mascot`: the mascot image's URL, for the `Meme` card.
- `team`: `{ name?, photo?, responseTime? }`, for the `Handoff` card.
- `sent`: ids of the handoff cards the page has already sent.
- `image`: a page's featured image by its URL, for `Cases` and `Product`.
- `renderHandoffForm`: `(card, { sent }) => ReactNode`, your form (its
  submission, reCAPTCHA) under the brief, or what follows "Message sent".
  Without it, `Handoff` draws nothing.
- `handoffFormCard`: true when your form draws the whole open handoff card
  (the team, the brief and the fields); the package then draws only the
  invitation and the "Message sent" confirmation around it.

`card.rows` in `renderHandoffForm` holds the brief as the visitor edited it.
Inside the handoff card, a form can use the package's classes:
`aipwc-handoff__body` (two-column grid), `aipwc-field`, `aipwc-handoff__full`,
`aipwc-error` and `aipwc-handoff__foot`.

Every card reads the same state through `ArteeCardsProvider`, which you can
mount yourself around your own OpenUI `Renderer` with `arteeLibrary`.
`AnsweredCard` and `CardSkeleton` are exported for use outside a reply; put
them inside an element with the `artee-cards` class so they get the styles.

Pass `suggestions` cards only on the latest reply once no question is open:
their options, like an open question's, answer to the number keys.

### Styles

`@rtcamp/artee-openui/styles.css` is one plain CSS file, compiled from the
SCSS in `src/styles` (one partial per card family, breakpoints through the
`from()` mixin). Every colour, size,
space, radius and timing is a custom property on `.artee-cards`
(`--artee-red`, `--artee-font`, `--artee-radius-card`, …), so you can restyle
the cards by overriding them:

```css
.artee-cards {
  --artee-red: #0a66c2;
  --artee-accent-ink: #004182;
  --artee-font: inherit;
}
```

Cards rise in when an ancestor has the `is-entering` class.

## Develop

```sh
pnpm install
pnpm check   # typecheck, test, build, format
```

## License

MIT, © rtCamp.
