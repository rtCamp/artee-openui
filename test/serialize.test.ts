import { createParser } from '@openuidev/lang-core';
import { describe, expect, it } from 'vitest';

import { readAction } from '../src/actions.js';
import { createArteeLibrary } from '../src/library.js';
import { cardElement, cardsToOpenUI } from '../src/serialize.js';

const library = createArteeLibrary(() => null);

const compare = {
  kind: 'compare',
  title: 'AEM and WordPress',
  columns: ['Adobe Experience Manager', 'WordPress VIP'],
  rows: [{ label: 'Licence fees', values: ['Annual licence', 'Open source'] }],
  highlight: 1,
};

const ask = {
  kind: 'ask',
  id: 'q1',
  question: 'Which platform does your website run on today?',
  style: 'single',
  about: 'platform',
  options: [
    { id: 'o1', label: 'WordPress' },
    { id: 'o2', label: 'Another CMS' },
  ],
};

describe('a card as an OpenUI element', () => {
  it('uses its own component when its fields fit, without the kind', () => {
    expect(cardElement(compare)).toMatchObject({
      typeName: 'Compare',
      props: { title: 'AEM and WordPress', highlight: 1 },
    });
    expect(cardElement(compare).props).not.toHaveProperty('kind');
  });

  it('carries any other kind, or a card whose fields do not fit, as Card', () => {
    expect(cardElement({ kind: 'services', lines: [{ name: 'Migrations' }] })).toMatchObject({
      typeName: 'Card',
      props: { kind: 'services', data: { lines: [{ name: 'Migrations' }] } },
    });
    expect(cardElement({ kind: 'stats', items: 'none' })).toMatchObject({ typeName: 'Card' });
  });
});

describe('a reply as an OpenUI Lang program', () => {
  it('parses back to the same cards, in order, under Reply', () => {
    const program = cardsToOpenUI([compare, ask], library);
    const parsed = createParser(library.toJSONSchema(), 'Reply').parse(program);
    expect(parsed.root?.typeName).toBe('Reply');
    const cards = parsed.root?.props['cards'] as Array<{
      typeName: string;
      props: Record<string, unknown>;
    }>;
    expect(cards.map((card) => card.typeName)).toEqual(['Compare', 'Ask']);
    expect(cards[1]?.props).toMatchObject({ id: 'q1', style: 'single', about: 'platform' });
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
    expect(readAction(at('artee.skip', { id: 'q1' }))).toEqual({ type: 'skip', id: 'q1' });
    expect(readAction(at('open_url', { url: 'https://rtcamp.com/' }))).toBeNull();
    expect(readAction(at('artee.answer', {}))).toBeNull();
  });
});
