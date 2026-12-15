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

const STATEMENTS = [
  'root = Reply([cases1, follow1])',
  'found = Query("case_studies", {items: []}, {items: []})',
  'cases1 = Cases(found)',
  'follow1 = Follow(["Next?"])',
];

/**
 * A case studies tool whose answer the test gives when it chooses.
 */
function later() {
  let answer: (value: unknown) => void = () => undefined;
  const tools = {
    case_studies: () =>
      new Promise<unknown>((resolve) => {
        answer = resolve;
      }),
  };
  return { tools, answer: (value: unknown) => answer(value) };
}

/**
 * Renders the reply with these props.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>) {
  const element = <ArteeCards {...props} onAction={() => undefined} />;
  if (mounted === undefined) {
    mounted = await mount(element);
  } else {
    await mounted.rerender(element);
  }
  await mounted.settle();
  return mounted.container;
}

const rises = (node: Element | null) => (node?.closest('.artee-stage') ?? null) !== null;

describe('a card while the reply streams in', () => {
  it('keeps one skeleton as the statements after it arrive, then rises once', async () => {
    const { tools, answer } = later();
    const container = await draw({
      program: STATEMENTS.slice(0, 3).join('\n'),
      streaming: true,
      toolProvider: tools,
    });
    const skeleton = container.querySelector('.artee-skeleton');
    expect(skeleton).not.toBeNull();
    await draw({ program: STATEMENTS.join('\n'), streaming: true, toolProvider: tools });
    expect(container.querySelector('.artee-skeleton')).toBe(skeleton);
    await draw({ program: STATEMENTS.join('\n'), toolProvider: tools });
    expect(container.querySelector('.artee-skeleton')).toBe(skeleton);
    expect(container.querySelector('.artee-next')).toBeNull();
    await act(async () => answer(CASES));
    await mounted?.settle();
    expect(container.querySelector('.artee-skeleton')).toBeNull();
    expect(rises(container.querySelector('.artee-cases'))).toBe(true);
    expect(container.querySelector('.artee-next')?.className).toContain('artee-stage');
  });
});

describe('a reply drawn again once its cards were on screen', () => {
  it('does not rise its skeleton again, but rises the card when its data comes', async () => {
    const { tools, answer } = later();
    const container = await draw({
      program: STATEMENTS.join('\n'),
      toolProvider: tools,
      still: true,
    });
    expect(container.querySelector('.artee-skeleton')?.className).not.toContain('artee-stage');
    expect(container.querySelector('.artee-next')).toBeNull();
    await act(async () => answer(CASES));
    await mounted?.settle();
    expect(rises(container.querySelector('.artee-cases'))).toBe(true);
    expect(container.querySelector('.artee-next')).not.toBeNull();
  });

  it('keeps a card that rose as it is when the page marks the reply still', async () => {
    const program = 'root = Reply([k])\nk = KeyPoints(null, [{lead: "Plan", detail: "First."}])';
    const container = await draw({ program, streaming: true });
    const card = container.querySelector('.artee-show');
    expect(card?.className).toContain('artee-stage');
    await draw({ program, still: true });
    expect(container.querySelector('.artee-show')).toBe(card);
    expect(card?.className).toContain('artee-stage');
  });
});
