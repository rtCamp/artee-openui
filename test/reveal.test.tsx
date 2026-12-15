import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { CASES } from './fixtures';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

/**
 * Renders a reply and lets its queries start.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>): Promise<HTMLElement> {
  mounted = await mount(<ArteeCards {...props} onAction={() => undefined} />);
  await mounted.settle();
  return mounted.container;
}

/**
 * A tool whose answer the test gives when it chooses.
 */
function later() {
  let answer: (value: unknown) => void = () => undefined;
  const call = () =>
    new Promise<unknown>((resolve) => {
      answer = resolve;
    });
  return { call, answer: (value: unknown) => answer(value) };
}

/**
 * Answers a tool and lets the reply draw what it brought.
 *
 * @param tool  The tool.
 * @param value Its answer.
 */
async function answer(tool: ReturnType<typeof later>, value: unknown) {
  await act(async () => tool.answer(value));
  await mounted?.settle();
}

const CASES_THEN_FOLLOW = [
  'root = Reply([cases1, follow1])',
  'found = Query("case_studies", {items: []}, {items: []})',
  'cases1 = Cases(found)',
  'follow1 = Follow(["How long does a move take?"])',
].join('\n');

const order = (container: HTMLElement) =>
  [...container.querySelectorAll('.aipwc-skeleton, .aipwc-cases, .aipwc-next, .aipwc-quote')].map(
    (node) =>
      node.classList.contains('aipwc-skeleton')
        ? `skeleton:${node.getAttribute('data-kind')}`
        : node.className.split(' ')[0],
  );

describe('cards in reading order', () => {
  it('hold a card after one still loading, then show both in order', async () => {
    const tool = later();
    const container = await draw({
      program: CASES_THEN_FOLLOW,
      toolProvider: { case_studies: tool.call },
    });
    expect(order(container)).toEqual(['skeleton:cases']);
    expect(container.textContent).not.toContain('How long does a move take?');
    await answer(tool, CASES);
    expect(order(container)).toEqual(['aipwc-cases', 'aipwc-next']);
    expect(container.querySelector('.aipwc-next')?.className).toContain('aipwc-stage');
  });

  it('show one loading state, for the first card still loading', async () => {
    const cases = later();
    const quote = later();
    const program = [
      'root = Reply([c, q, f])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'c = Cases(found)',
      'said = Query("quote", {name: "Sam"}, null)',
      'q = Quote(said)',
      'f = Follow(["Next?"])',
    ].join('\n');
    const container = await draw({
      program,
      toolProvider: { case_studies: cases.call, quote: quote.call },
    });
    expect(order(container)).toEqual(['skeleton:cases']);
    await answer(cases, CASES);
    expect(order(container)).toEqual(['aipwc-cases', 'skeleton:quote']);
    await answer(quote, { text: 'They moved us in a week.', name: 'Sam Lee' });
    expect(order(container)).toEqual(['aipwc-cases', 'aipwc-quote', 'aipwc-next']);
  });

  it('hold the cards after a layout with a card still loading inside it', async () => {
    const tool = later();
    const program = [
      'root = Reply([s, f])',
      's = Section("Proof", [c])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'c = Cases(found)',
      'f = Follow(["Next?"])',
    ].join('\n');
    const container = await draw({ program, toolProvider: { case_studies: tool.call } });
    expect(container.textContent).toContain('Proof');
    expect(order(container)).toEqual(['skeleton:cases']);
    await answer(tool, CASES);
    expect(order(container)).toEqual(['aipwc-cases', 'aipwc-next']);
  });

  it('let the cards after a failed query show', async () => {
    const failing = { case_studies: async () => Promise.reject(new Error('down')) };
    const container = await draw({ program: CASES_THEN_FOLLOW, toolProvider: failing });
    expect(container.querySelector('.artee-query-error')).not.toBeNull();
    expect(container.textContent).toContain('How long does a move take?');
  });

  it('give up on a query that takes too long, its card showing its default', async () => {
    const stuck = { case_studies: () => new Promise<never>(() => undefined) };
    const container = await draw({
      program: CASES_THEN_FOLLOW,
      toolProvider: stuck,
      queryTimeout: 20,
    });
    expect(order(container)).toEqual(['skeleton:cases']);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });
    expect(order(container)).toEqual(['aipwc-next']);
  });

  it('keep the cards after a card that loads again once shown', async () => {
    const items = ['Media', 'Media', 'Retail', 'Retail', 'Media', 'Retail'].map(
      (industry, index) => ({ name: `Client ${index}`, industry }),
    );
    const calls: unknown[] = [];
    const clients = (args: unknown) => {
      calls.push(args);
      return calls.length === 1 ? Promise.resolve({ items }) : new Promise<never>(() => undefined);
    };
    const program = [
      'root = Reply([w, f])',
      'wall = Query("clients", {industry: $industry}, {items: []})',
      'w = Clients(wall, $industry)',
      'f = Follow(["Next?"])',
    ].join('\n');
    const container = await draw({ program, toolProvider: { clients } });
    expect(container.textContent).toContain('Next?');
    const retail = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Retail',
    );
    await act(async () => {
      retail?.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
    });
    await mounted?.settle();
    expect(calls.length).toBeGreaterThan(1);
    expect(container.textContent).toContain('Next?');
  });
});

describe('cards in reading order while the reply streams', () => {
  it('hold a card written after one whose query is loading', async () => {
    const tool = later();
    const streamed = [
      'root = Reply([cases1, follow1])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'cases1 = Cases(found)',
      'follow1 = Follow(["Next?"])',
    ];
    const tools = { case_studies: tool.call };
    const container = await draw({
      program: streamed.slice(0, 3).join('\n'),
      streaming: true,
      toolProvider: tools,
    });
    expect(order(container)).toEqual(['skeleton:cases']);
    await mounted?.rerender(
      <ArteeCards
        program={streamed.join('\n')}
        streaming
        toolProvider={tools}
        onAction={() => undefined}
      />,
    );
    expect(order(container)).toEqual(['skeleton:cases']);
    await mounted?.rerender(
      <ArteeCards program={streamed.join('\n')} toolProvider={tools} onAction={() => undefined} />,
    );
    await mounted?.settle();
    expect(order(container)).toEqual(['skeleton:cases']);
    await answer(tool, CASES);
    expect(order(container)).toEqual(['aipwc-cases', 'aipwc-next']);
  });
});
