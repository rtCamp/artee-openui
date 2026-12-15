import {
  createLibrary,
  defineComponent,
  useTriggerAction,
  type ComponentRenderProps,
} from '@openuidev/react-lang';
import { Fragment, type ReactNode } from 'react';
import { z } from 'zod';

import { cardActions, type CardActions } from './actions.js';
import { CARD_SCHEMAS, cardProps, type ModelledKind, type WireCard } from './schemas.js';

/** How the page draws one card, in its own look, with the actions it may send. */
export type CardView = (card: WireCard, actions: CardActions) => ReactNode;

/** The OpenUI component name for each modelled card kind. */
export const COMPONENT_NAMES: Record<ModelledKind, string> = {
  compare: 'Compare',
  keypoints: 'KeyPoints',
  timeline: 'Timeline',
  stats: 'Stats',
  cases: 'Cases',
  quote: 'Quote',
  reading: 'Reading',
  risks: 'Risks',
  flow: 'Flow',
  ask: 'Ask',
  suggestions: 'Suggestions',
  handoff: 'Handoff',
};

const DESCRIPTIONS: Record<ModelledKind, string> = {
  compare: 'A side-by-side comparison of two or more options, row by row.',
  keypoints: 'A short list of points, each a lead and its detail.',
  timeline: 'The phases of a project in order, each with what happens.',
  stats: 'A few published figures, each a value and its label.',
  cases: 'Case studies of clients, each with the results its page states.',
  quote: "A client's words about us, as their testimonial gives them.",
  reading: 'Pages to read next on the site.',
  risks: 'Risks of a project, each with its level and how it is handled.',
  flow: 'The steps of a process as a flow.',
  ask: 'A question for the visitor with options to pick.',
  suggestions: 'Follow-up questions the visitor can ask next.',
  handoff: 'An invitation to talk to the team, with what we know so far.',
};

function Card({ card, view }: { card: WireCard; view: CardView }): ReactNode {
  const trigger = useTriggerAction();
  return view(card, cardActions(trigger));
}

function modelled(kind: ModelledKind, view: CardView) {
  const props: z.ZodObject = CARD_SCHEMAS[kind];
  return defineComponent({
    name: COMPONENT_NAMES[kind],
    props,
    description: DESCRIPTIONS[kind],
    component: ({ props: fields }: ComponentRenderProps<Record<string, unknown>>) => (
      <Card card={{ ...fields, kind }} view={view} />
    ),
  });
}

/**
 * An OpenUI component library of ArTee's cards. Each card kind is a component
 * with its own props, drawn by the page's own view of it; `Card` carries any
 * other kind with its fields as they are; `Reply` is the root, the cards of
 * one reply in order.
 *
 * @param view How the page draws a card.
 */
export function createArteeLibrary(view: CardView) {
  const kinds = Object.keys(CARD_SCHEMAS) as ModelledKind[];
  const components = kinds.map((kind) => modelled(kind, view));
  const other = defineComponent({
    name: 'Card',
    props: cardProps,
    description: 'Any other card, by its kind and fields.',
    component: ({ props }) => <Card card={{ ...props.data, kind: props.kind }} view={view} />,
  });
  const reply = defineComponent({
    name: 'Reply',
    props: z.object({
      cards: z.array(z.union([...components.map((c) => c.ref), other.ref])),
    }),
    description: "The cards of one reply, in the order they show under the reply's text.",
    component: ({ props, renderNode }) => (
      <>
        {props.cards.map((card, index) => (
          <Fragment key={index}>{renderNode(card)}</Fragment>
        ))}
      </>
    ),
  });
  return createLibrary({ root: 'Reply', components: [reply, ...components, other] });
}

export type ArteeLibrary = ReturnType<typeof createArteeLibrary>;
