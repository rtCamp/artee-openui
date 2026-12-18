import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards } from '@/ArteeCards';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

const PROGRAM =
  'root = Reply([c])\nfound = Query("case_studies", {items: []}, {items: []})\nc = Cases(found)';

const NUMBERED = {
  url: 'https://example.com/work/a/',
  title: 'A faster launch',
  client: 'Client A',
  summary: 'Moved the platform in waves.',
  metrics: [{ value: '50%', label: 'faster go-live' }],
};

const WORDED = {
  url: 'https://example.com/work/b/',
  title: 'A calmer newsroom',
  client: 'Client B',
  summary: 'Editors publish without waiting on developers.',
};

/**
 * Draws a Cases card over the given case studies.
 *
 * @param items The case studies the Query returns.
 */
async function cases(items: unknown[]): Promise<HTMLElement> {
  mounted = await mount(
    <ArteeCards
      program={PROGRAM}
      toolProvider={{ case_studies: async () => ({ items }) }}
      onAction={() => undefined}
    />,
  );
  await mounted.settle();
  return mounted.container;
}

describe('case study cards side by side', () => {
  it('show their figures when every card has one', async () => {
    const both = { ...WORDED, metrics: [{ value: '3x', label: 'reach' }] };
    const container = await cases([NUMBERED, both]);
    expect(container.querySelectorAll('.artee-case__metrics')).toHaveLength(2);
    expect(container.querySelectorAll('.artee-case__summary')).toHaveLength(0);
  });

  it('all show their summaries when one card has no figure', async () => {
    const container = await cases([NUMBERED, WORDED]);
    expect(container.querySelectorAll('.artee-case__metrics')).toHaveLength(0);
    expect(
      [...container.querySelectorAll('.artee-case__summary')].map((node) => node.textContent),
    ).toEqual(['Moved the platform in waves.', 'Editors publish without waiting on developers.']);
  });

  it('keep the figures of a card that has no summary to show instead', async () => {
    const bare = { url: NUMBERED.url, title: NUMBERED.title, metrics: NUMBERED.metrics };
    const container = await cases([bare, WORDED]);
    expect(container.querySelectorAll('.artee-case__metrics')).toHaveLength(1);
  });
});
