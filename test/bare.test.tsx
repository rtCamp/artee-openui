import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards } from '@/ArteeCards';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

const POINTS = 'KeyPoints("Why it works", [{lead: "Plan", detail: "We plan the move first."}])';

const CLIENTS = JSON.stringify({
  title: 'Some of our clients',
  items: ['Media', 'Media', 'Retail', 'Retail', 'Media', 'Retail'].map((industry, index) => ({
    name: `Client ${index}`,
    industry,
  })),
});

/**
 * Renders a program and lets it settle.
 *
 * @param program The program.
 */
async function draw(program: string): Promise<HTMLElement> {
  mounted = await mount(<ArteeCards program={program} onAction={() => undefined} />);
  await mounted.settle();
  return mounted.container;
}

const heads = (container: HTMLElement) =>
  [...container.querySelectorAll('.artee-show__head, .artee-block__head')].map(
    (head) => head.textContent,
  );

describe('a card inside a Panel', () => {
  it('drops its own frame and title, keeping its body', async () => {
    const container = await draw(
      [
        'root = Reply([p])',
        'p = Panel([k, w], "Enterprise partners", "Our clients", "soft")',
        `k = ${POINTS}`,
        `w = Clients(${CLIENTS})`,
      ].join('\n'),
    );
    const panel = container.querySelector('.artee-block--panel-soft');
    expect(panel?.querySelector('.artee-show__head')).toBeNull();
    expect(panel?.querySelector('.artee-show--keypoints')?.className).toContain('artee-show--bare');
    expect(panel?.querySelector('.artee-show--clients')?.className).toContain('artee-show--bare');
    expect(panel?.querySelector('.artee-show--bare.artee-stage')).toBeNull();
    expect(panel?.querySelector('.artee-points__item dt')?.textContent).toBe('Plan');
    expect(panel?.querySelectorAll('.artee-clients__filter button')).toHaveLength(3);
    expect(panel?.querySelectorAll('.artee-clients__item')).toHaveLength(6);
    expect(heads(container)).toEqual(['Our clientsEnterprise partners']);
  });

  it('drops them in a Panel inside a Grid cell too', async () => {
    const container = await draw(
      [
        'root = Reply([g])',
        'g = Grid([a, b])',
        `a = Panel([${POINTS}], "One")`,
        'b = Panel([Text("Second")], "Two")',
      ].join('\n'),
    );
    expect(container.querySelector('.artee-block--grid .artee-show--bare')).not.toBeNull();
    expect(container.querySelector('.artee-show__head')).toBeNull();
    expect(heads(container)).toEqual(['One', 'Two']);
  });

  it('keeps its frame and title outside a Panel', async () => {
    const container = await draw(
      ['root = Reply([k, w])', `k = ${POINTS}`, `w = Clients(${CLIENTS})`].join('\n'),
    );
    expect(container.querySelector('.artee-show--bare')).toBeNull();
    expect(heads(container)).toEqual(['Why it works', 'Some of our clients']);
    expect(container.querySelector('.artee-show--keypoints')?.className).toContain('artee-stage');
  });
});
