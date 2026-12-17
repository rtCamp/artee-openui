import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { meterLevel } from '@/cards/blocks/Figures';
import { BLOCK_NAMES } from '@/core/blockSpecs';
import { readingOrder } from '@/order';
import { BLOCKS_PROGRAM, MORE_BLOCKS } from './blocks-fixtures';
import { PROGRAM } from './fixtures';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

const PACE = 100;

const STEP = PACE + 30;

const GRID = [
  'root = Reply([g, f])',
  'g = Grid([a, b])',
  'a = Panel([h1, t1], "One")',
  'h1 = Heading("First block")',
  't1 = Text("Inside the first panel.")',
  'b = Panel([h2], "Two")',
  'h2 = Heading("Second block")',
  'f = Follow(["Next?"])',
].join('\n');

/**
 * Renders a reply and lets it settle.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>): Promise<HTMLElement> {
  mounted = await mount(<ArteeCards {...props} onAction={() => undefined} />);
  await mounted.settle();
  return mounted.container;
}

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
 * Pure: an element node as OpenUI's parser gives one.
 *
 * @param typeName    The component.
 * @param statementId Its statement.
 * @param props       Its props.
 */
function element(typeName: string, statementId: string, props: Record<string, unknown> = {}) {
  return { type: 'element', typeName, statementId, props };
}

const text = (container: HTMLElement, selector: string) =>
  container.querySelector(selector)?.textContent ?? null;

const panels = (container: HTMLElement) =>
  [...container.querySelectorAll('.artee-block--panel > .artee-block__head')].map(
    (head) => head.textContent,
  );

describe('a block program drawn by ArteeCards', () => {
  it('draws every block of the first set', async () => {
    const container = await draw({ program: BLOCKS_PROGRAM });
    for (const name of BLOCK_NAMES.filter((block) => !MORE_BLOCKS.includes(block))) {
      expect(container.querySelector(`.artee-block--${name.toLowerCase()}`)).not.toBeNull();
    }
    expect(text(container, '.artee-block--heading-l > h3')).toBe('What a faster site takes');
    expect(text(container, '.artee-block--heading-l > .artee-block__eyebrow')).toBe('Plan');
    expect(container.querySelector('[role="meter"]')?.getAttribute('aria-valuenow')).toBe('92');
    expect(text(container, '.artee-block__trend--down')).toBe('Trending down');
    expect(container.querySelectorAll('.artee-block--list-check li')).toHaveLength(2);
    expect(text(container, '.artee-block--list-check li')).toBe('Yes: Edge cache');
    expect(text(container, '.artee-block__fact dt')).toBe('Uptime');
    expect(text(container, '.artee-block--badge-success')).toBe('Audited');
    expect(container.querySelector('hr.artee-block--divider')).not.toBeNull();
    expect(text(container, '.artee-block--text-muted')).toBe('Reviewed every quarter.');
    expect(container.querySelector('.artee-block--feature .artee-block__icon svg')).not.toBeNull();
    expect(container.querySelector('.artee-block--callout-info[role="note"] svg')).not.toBeNull();
    expect(container.querySelector('.artee-block--stat .artee-block__icon svg')).not.toBeNull();
  });

  it('draws a Grid of Panels, a Panel holding blocks and a card', async () => {
    const container = await draw({ program: BLOCKS_PROGRAM });
    expect(container.querySelectorAll('.artee-block--grid-2 > .artee-block--panel')).toHaveLength(
      2,
    );
    expect(panels(container)).toEqual(['PerformanceSpeed', 'Safety']);
    const dark = container.querySelector('.artee-block--panel-dark');
    expect(dark?.querySelector('.artee-block__body > .artee-show--keypoints')).not.toBeNull();
    expect(dark?.querySelector('.artee-block__body > .artee-block--feature')).not.toBeNull();
    expect(container.querySelector('.artee-block--panel-accent .artee-block--stat')).not.toBeNull();
  });

  it('rises a Panel and a block on its own, not the blocks inside a Panel', async () => {
    const container = await draw({ program: BLOCKS_PROGRAM });
    expect(container.querySelector('.artee-block--heading-l')?.className).toContain('artee-stage');
    expect(container.querySelector('.artee-block--panel-accent')?.className).toContain(
      'artee-stage',
    );
    expect(container.querySelector('.artee-block--panel .artee-block.artee-stage')).toBeNull();
  });

  it('keeps a meter between 0 and 100 and draws a Grid in two columns by default', async () => {
    expect([meterLevel(-5), meterLevel(42.6), meterLevel(140), meterLevel('x')]).toEqual([
      0, 43, 100, 0,
    ]);
    const program = 'root = Reply([g])\ng = Grid([Meter("Over", 140), Meter("Half", 50)])';
    const container = await draw({ program });
    const meters = [...container.querySelectorAll('[role="meter"]')];
    expect(meters.map((meter) => meter.getAttribute('aria-valuenow'))).toEqual(['100', '50']);
    expect(container.querySelector('.artee-block--grid-2')).not.toBeNull();
  });

  it('still draws a program of cards alone', async () => {
    const empty = async () => ({ items: [] });
    const container = await draw({
      program: PROGRAM,
      toolProvider: { case_studies: empty, clients: empty },
    });
    expect(container.querySelector('.artee-show--keypoints')).not.toBeNull();
    expect(container.querySelector('.artee-block')).toBeNull();
  });
});

describe('the reading order of blocks', () => {
  it('lists a Grid child by child and a Panel as one card', () => {
    const order = readingOrder([
      element('Grid', 'g', {
        children: [
          element('Panel', 'a', { children: [element('Heading', 'h1')] }),
          element('Panel', 'b', { children: [element('Stat', 's')] }),
        ],
      }),
      element('Text', 't'),
    ]);
    expect(order.cards).toEqual(['a', 'b', 't']);
    expect(order.starts.get('g')).toBe(0);
    expect(order.nodes.has('h1')).toBe(false);
    expect(order.nodes.has('s')).toBe(false);
  });

  it('reveals a Grid child by child, each Panel with its blocks', async () => {
    mounted = await mount(<ArteeCards program={GRID} pace={PACE} onAction={() => undefined} />);
    const container = mounted.container;
    await wait(0);
    expect(panels(container)).toEqual(['One']);
    expect(container.textContent).toContain('First block');
    expect(container.textContent).toContain('Inside the first panel.');
    expect(container.textContent).not.toContain('Second block');
    await wait(STEP);
    expect(panels(container)).toEqual(['One', 'Two']);
    expect(container.textContent).toContain('Second block');
    expect(container.querySelector('.artee-next')).toBeNull();
    await wait(STEP);
    expect(container.querySelector('.artee-next')).not.toBeNull();
  });
});
