import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { readingOrder } from '@/sequence';
import { CASES } from './fixtures';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

const PACE = 100;

const STEP = PACE + 30;

const THREE = [
  'root = Reply([points, stats, follow])',
  'points = KeyPoints("Why", [{lead: "Plan", detail: "First."}])',
  'stats = Stats(null, [{value: "2x", label: "faster"}])',
  'follow = Follow(["How long does a move take?"])',
].join('\n');

/**
 * Waits in real time, letting React draw what the wait brought.
 *
 * @param ms How long, in milliseconds.
 */
async function wait(ms: number) {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

/**
 * Renders a reply.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>): Promise<HTMLElement> {
  mounted = await mount(<ArteeCards {...props} onAction={() => undefined} />);
  return mounted.container;
}

const drawn = (container: HTMLElement) =>
  [...container.querySelectorAll('.artee-points, .artee-stats, .artee-next')].map(
    (node) => node.className.split(' ')[0],
  );

/**
 * Pure: an element node as OpenUI's parser gives one.
 *
 * @param typeName    The component.
 * @param statementId Its statement.
 * @param props       Its props.
 */
function element(typeName: string, statementId: string, props: Record<string, unknown> = {}) {
  return { type: 'element', typeName, statementId, props };
}

describe('the reading order', () => {
  it('lists the cards in order, a layout at its first card, and only the first tab', () => {
    const order = readingOrder([
      element('Section', 'intro', {
        title: 'How',
        children: [element('Row', 'row', { children: [element('KeyPoints', 'a')] })],
      }),
      element('Tabs', 'tabs', {
        tabs: [
          { label: 'One', children: [element('Cases', 'b')] },
          { label: 'Two', children: [element('Clients', 'hidden')] },
        ],
      }),
      element('Actions', 'acts', { buttons: [element('Button', 'go')] }),
      element('Follow', 'next'),
    ]);
    expect(order.cards).toEqual(['a', 'b', 'acts', 'next']);
    expect(order.starts.get('intro')).toBe(0);
    expect(order.starts.get('row')).toBe(0);
    expect(order.starts.get('tabs')).toBe(1);
    expect(order.nodes.has('hidden')).toBe(false);
  });
});

describe('a paced reply', () => {
  it('shows its cards one at a time, the end card last, then says so once', async () => {
    let told = 0;
    const container = await draw({ program: THREE, pace: PACE, onShown: () => (told += 1) });
    await wait(0);
    expect(drawn(container)).toEqual(['artee-points']);
    await wait(STEP);
    expect(drawn(container)).toEqual(['artee-points', 'artee-stats']);
    expect(told).toBe(0);
    await wait(STEP);
    expect(drawn(container)).toEqual(['artee-points', 'artee-stats', 'artee-next']);
    expect(told).toBe(0);
    await wait(STEP);
    await wait(STEP);
    expect(told).toBe(1);
  });

  it('holds the cards after one that waits for its data', async () => {
    let answer: (value: unknown) => void = () => undefined;
    const case_studies = () =>
      new Promise<unknown>((resolve) => {
        answer = resolve;
      });
    const program = [
      'root = Reply([cases1, follow1])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'cases1 = Cases(found)',
      'follow1 = Follow(["How long does a move take?"])',
    ].join('\n');
    const container = await draw({ program, pace: PACE, toolProvider: { case_studies } });
    await wait(PACE * 3);
    expect(container.querySelector('.artee-next')).toBeNull();
    await act(async () => answer(CASES));
    await wait(STEP);
    expect(container.querySelector('.artee-cases')).not.toBeNull();
    expect(container.querySelector('.artee-next')).not.toBeNull();
  });

  it('waits for the stream to end before it says the cards are shown', async () => {
    let told = 0;
    const container = await draw({
      program: THREE,
      pace: PACE,
      streaming: true,
      onShown: () => (told += 1),
    });
    await wait(PACE * 5);
    expect(drawn(container)).toEqual(['artee-points', 'artee-stats', 'artee-next']);
    expect(told).toBe(0);
    await mounted?.rerender(
      <ArteeCards program={THREE} pace={PACE} onShown={() => (told += 1)} onAction={() => {}} />,
    );
    await wait(PACE * 4);
    expect(drawn(container)).toEqual(['artee-points', 'artee-stats', 'artee-next']);
    expect(told).toBe(1);
  });
});

describe('a reply already shown', () => {
  it('draws every card at once, marked so none rises', async () => {
    let told = 0;
    const container = await draw({
      program: THREE,
      pace: PACE,
      shown: true,
      onShown: () => (told += 1),
    });
    await wait(0);
    expect(drawn(container)).toEqual(['artee-points', 'artee-stats', 'artee-next']);
    expect(container.querySelector('.artee-cards--shown')).not.toBeNull();
    expect(told).toBe(1);
  });

  it('draws every card at once without a pace', async () => {
    const container = await draw({ program: THREE });
    await wait(0);
    expect(drawn(container)).toEqual(['artee-points', 'artee-stats', 'artee-next']);
  });
});
