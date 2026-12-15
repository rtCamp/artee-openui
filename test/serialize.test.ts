import { createParser } from '@openuidev/lang-core';
import { describe, expect, it } from 'vitest';

import { readAction } from '../src/actions.js';
import { arteeLibrary } from '../src/library.js';
import { cardElement, cardsToOpenUI } from '../src/serialize.js';
import { CARDS, ask, compare } from './fixtures.js';

type Parsed = { typeName: string; props: Record<string, unknown> };

function roundTrip(cards: readonly { kind: string }[]): Parsed[] {
  const program = cardsToOpenUI(cards);
  const parsed = createParser(arteeLibrary.toJSONSchema(), 'Reply').parse(program);
  expect(parsed.root?.typeName).toBe('Reply');
  return parsed.root?.props['cards'] as Parsed[];
}

describe('a card as an OpenUI element', () => {
  it('uses its own component when its fields fit, without the kind', () => {
    expect(cardElement(compare)).toMatchObject({
      typeName: 'Compare',
      props: { title: 'AEM and WordPress', highlight: 1 },
    });
    expect(cardElement(compare).props).not.toHaveProperty('kind');
  });

  it('carries any other kind, or a card whose fields do not fit, as Card', () => {
    expect(cardElement({ kind: 'pattern', pattern: 'hero', data: {} })).toMatchObject({
      typeName: 'Card',
      props: { kind: 'pattern', data: { pattern: 'hero', data: {} } },
    });
    expect(cardElement({ kind: 'stats', items: 'none' })).toMatchObject({ typeName: 'Card' });
    expect(
      cardElement({ kind: 'meme', top: 'a', bottom: 'b', prop: 'cake', pose: 'needs' }),
    ).toMatchObject({
      typeName: 'Card',
    });
  });
});

describe('a reply as an OpenUI Lang program', () => {
  it('parses back to the same cards, in order, under Reply', () => {
    const cards = roundTrip([compare, ask]);
    expect(cards.map((card) => card.typeName)).toEqual(['Compare', 'Ask']);
    expect(cards[1]?.props).toMatchObject({ id: 'q1', style: 'single', about: 'platform' });
  });

  it('parses back every card kind with its fields', () => {
    const cards = roundTrip(Object.values(CARDS));
    expect(cards.map((card) => card.typeName)).toEqual([
      'Clients',
      'Meme',
      'Services',
      'Product',
      'Products',
      'Redirect',
      'Ready',
      'Range',
    ]);
    const [clients, meme, services, product, products, redirect, ready, range] = cards;
    const { kind: _clients, ...clientFields } = CARDS.clients;
    expect(clients?.props).toEqual(clientFields);
    expect(meme?.props).toMatchObject({ prop: 'sheet', pose: 'working' });
    expect(services?.props).toMatchObject({ focus: ['Migrations'] });
    expect(product?.props).toMatchObject({ features: ['Video SEO', 'Adaptive streaming'] });
    expect(products?.props['items']).toHaveLength(2);
    expect(redirect?.props).toMatchObject({ url: 'https://example.org/video/' });
    expect(ready?.props).toMatchObject({ id: 'r1', bands: [{ min: 70, label: 'Ready' }, {}] });
    expect(range?.props).toMatchObject({ id: 'g1', min: 1, max: 50, unit_one: 'site' });
  });
});

describe("a card's action", () => {
  it('reads what an ArTee card sent, and nothing else', () => {
    const at = (type: string, params: Record<string, unknown>, message = 'WordPress') => ({
      type,
      params,
      humanFriendlyMessage: message,
    });
    expect(readAction(at('artee.answer', { id: 'q1' }))).toEqual({
      type: 'answer',
      id: 'q1',
      message: 'WordPress',
    });
    expect(readAction(at('artee.send', {}, 'How long does it take?'))).toEqual({
      type: 'send',
      message: 'How long does it take?',
    });
    expect(readAction(at('artee.book', {}, 'A demo, please.'))).toEqual({
      type: 'book',
      message: 'A demo, please.',
    });
    expect(readAction(at('artee.skip', { id: 'q1' }))).toEqual({ type: 'skip', id: 'q1' });
    expect(readAction(at('open_url', { url: 'https://example.com/' }))).toBeNull();
    expect(readAction(at('artee.answer', {}))).toBeNull();
  });
});
