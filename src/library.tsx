import { createLibrary, defineComponent } from '@openuidev/react-lang';
import { Fragment, type ReactNode } from 'react';
import { z } from 'zod';

import { Ask, Range, Suggestions } from './cards/Ask.js';
import { Cases } from './cards/Cases.js';
import { Clients } from './cards/Clients.js';
import { Compare } from './cards/Compare.js';
import { Handoff } from './cards/Handoff.js';
import { Meme } from './cards/Meme.js';
import { Flow, Risks } from './cards/Plan.js';
import { KeyPoints, Stats, Timeline } from './cards/Points.js';
import { Product, Products, Redirect } from './cards/Products.js';
import { Quote, Reading } from './cards/Proof.js';
import { Ready } from './cards/Ready.js';
import { Services } from './cards/Services.js';
import { COMPONENT_NAMES, DESCRIPTIONS } from './names.js';
import { CARD_SCHEMAS, cardProps, type CardProps, type ModelledKind } from './schemas.js';

export { COMPONENT_NAMES } from './names.js';

/**
 * One card kind as an OpenUI component: its name, its props and the markup
 * that draws it.
 *
 * @param kind The card kind.
 * @param view Draws the card from its props.
 */
function card<K extends ModelledKind>(kind: K, view: (props: CardProps<K>) => ReactNode) {
  const props: z.ZodObject = CARD_SCHEMAS[kind];
  return defineComponent({
    name: COMPONENT_NAMES[kind],
    props,
    description: DESCRIPTIONS[kind],
    component: ({ props: fields }) => view(fields as CardProps<K>),
  });
}

const components = [
  card('compare', (props) => <Compare card={props} />),
  card('keypoints', (props) => <KeyPoints card={props} />),
  card('timeline', (props) => <Timeline card={props} />),
  card('stats', (props) => <Stats card={props} />),
  card('cases', (props) => <Cases card={props} />),
  card('quote', (props) => <Quote card={props} />),
  card('reading', (props) => <Reading card={props} />),
  card('risks', (props) => <Risks card={props} />),
  card('flow', (props) => <Flow card={props} />),
  card('clients', (props) => <Clients card={props} />),
  card('meme', (props) => <Meme card={props} />),
  card('services', (props) => <Services card={props} />),
  card('product', (props) => <Product card={props} />),
  card('products', (props) => <Products card={props} />),
  card('redirect', (props) => <Redirect card={props} />),
  card('ask', (props) => <Ask card={props} />),
  card('ready', (props) => <Ready card={props} />),
  card('range', () => <Range />),
  card('suggestions', (props) => <Suggestions card={props} />),
  card('handoff', (props) => <Handoff card={props} />),
];

const other = defineComponent({
  name: 'Card',
  props: cardProps,
  description: 'Any other card, by its kind and fields.',
  component: () => null,
});

const reply = defineComponent({
  name: 'Reply',
  props: z.object({
    cards: z.array(z.union([...components.map((c) => c.ref), other.ref])),
  }),
  description: "The cards of one reply, in the order they show under the reply's text.",
  component: ({ props, renderNode }) => (
    <div className="artee-cards">
      {props.cards.map((child, index) => (
        <Fragment key={index}>{renderNode(child)}</Fragment>
      ))}
    </div>
  ),
});

/**
 * The OpenUI component library of ArTee's cards. Each card kind is a
 * component with its own props that draws the card itself; `Card` carries
 * any other kind and draws nothing; `Reply` is the root, the cards of one
 * reply in order. Built once, as OpenUI parsers memoize by library.
 */
export const arteeLibrary = createLibrary({
  root: 'Reply',
  components: [reply, ...components, other],
});

export type ArteeLibrary = typeof arteeLibrary;
