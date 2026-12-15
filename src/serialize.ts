import { jsonToOpenUI, type ElementNode, type Library } from '@openuidev/lang-core';

import { arteeLibrary } from './library.js';
import { COMPONENT_NAMES } from './names.js';
import { CARD_SCHEMAS, type ModelledKind, type WireCard } from './schemas.js';

function isModelled(kind: string): kind is ModelledKind {
  return Object.hasOwn(CARD_SCHEMAS, kind);
}

function element(typeName: string, props: Record<string, unknown>): ElementNode {
  return { type: 'element', typeName, props, partial: false, hasDynamicProps: false };
}

/**
 * Pure: one card as an OpenUI element: its own component when its fields
 * fit that component's props (fields the component does not take are left
 * out), else `Card` with its kind and fields as they are.
 *
 * @param card A card as the service sent it.
 */
export function cardElement(card: WireCard): ElementNode {
  const { kind, ...fields } = card;
  if (isModelled(kind)) {
    const parsed = CARD_SCHEMAS[kind].safeParse(fields);
    if (parsed.success) {
      return element(COMPONENT_NAMES[kind], parsed.data);
    }
  }
  return element('Card', { kind, data: fields });
}

/**
 * Pure: a reply's cards as an OpenUI Lang program, rooted at `Reply`, for the
 * OpenUI renderer to draw.
 *
 * @param cards   The reply's cards, in order.
 * @param library The library, for each component's argument order; ArTee's by default.
 */
export function cardsToOpenUI(cards: readonly WireCard[], library: Library = arteeLibrary): string {
  return jsonToOpenUI(element('Reply', { cards: cards.map(cardElement) }), library);
}
