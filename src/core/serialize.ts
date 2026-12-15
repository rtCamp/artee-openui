import { jsonToOpenUI, type ElementNode, type Library } from '@openuidev/lang-core';

import { arteeCoreLibrary } from '@/core/library';
import { COMPONENTS, type ComponentName } from '@/core/specs';

export interface WireCard {
  kind: string;
  [field: string]: unknown;
}

type Fields = Record<string, unknown>;

const SAME: Record<string, ComponentName> = {
  keypoints: 'KeyPoints',
  timeline: 'Timeline',
  compare: 'Compare',
  stats: 'Stats',
  risks: 'Risks',
  flow: 'Flow',
  meme: 'Meme',
};

const DATA: Record<string, ComponentName> = {
  cases: 'Cases',
  quote: 'Quote',
  reading: 'Reading',
  clients: 'Clients',
  services: 'Services',
  product: 'Product',
  products: 'Products',
  redirect: 'Redirect',
  ready: 'Ready',
};

/**
 * Pure: the labels of a list of options or suggestions, as the render shapes
 * carry them (`{ label }` objects).
 *
 * @param value The list.
 */
function labels(value: unknown): string[] {
  return Array.isArray(value)
    ? value.flatMap((item: unknown) =>
        typeof item === 'object' && item !== null && 'label' in item ? [String(item.label)] : [],
      )
    : [];
}

/**
 * Pure: a render-shape card's component and props, for the cards the
 * library has a component for; null for any other kind.
 *
 * @param card A card in the render shape.
 */
export function cardComponent(card: WireCard): [ComponentName, Fields] | null {
  const { kind, ...fields } = card;
  const same = SAME[kind];
  if (same !== undefined) {
    return [same, fields];
  }
  const data = DATA[kind];
  if (data !== undefined) {
    return [data, { data: fields }];
  }
  switch (kind) {
    case 'ask':
      return [
        'Ask',
        {
          q: fields['question'],
          style: fields['style'] === 'multi' ? 'multi' : 'one',
          about: fields['about'],
          options: labels(fields['options']),
          id: fields['id'],
        },
      ];
    case 'range':
      return ['Range', { ...fields, q: fields['question'], unit1: fields['unit_one'] }];
    case 'suggestions':
      return ['Follow', { items: labels(fields['items']) }];
    case 'handoff':
      return ['Handoff', { rows: fields['rows'], id: fields['id'], invite: fields['invite'] }];
    default:
      return null;
  }
}

/**
 * Pure: one render-shape card as an OpenUI element whose props fit its
 * component, or null when it has no component or its fields do not fit.
 *
 * @param card A card in the render shape.
 */
export function cardElement(card: WireCard): ElementNode | null {
  const found = cardComponent(card);
  if (found === null) {
    return null;
  }
  const [name, fields] = found;
  const parsed = COMPONENTS[name].props.safeParse(fields);
  return parsed.success
    ? {
        type: 'element',
        typeName: name,
        props: parsed.data,
        partial: false,
        hasDynamicProps: false,
      }
    : null;
}

/**
 * Pure: a reply's cards in the render shape (as replies stored before OpenUI
 * Lang carry them) as an OpenUI Lang program rooted at `Reply`, leaving out
 * any card without a component or whose fields do not fit.
 *
 * @param cards   The reply's cards, in order.
 * @param library The library, for each component's argument order.
 */
export function cardsToOpenUI(
  cards: readonly WireCard[],
  library: Library = arteeCoreLibrary,
): string {
  const children = cards.flatMap((card) => cardElement(card) ?? []);
  return jsonToOpenUI(
    {
      type: 'element',
      typeName: 'Reply',
      props: { children },
      partial: false,
      hasDynamicProps: false,
    },
    library,
  );
}
