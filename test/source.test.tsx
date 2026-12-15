import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards } from '@/ArteeCards';
import { click, mount, press } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

/**
 * Renders a program, collecting each action with the element it left from.
 *
 * @param program The reply's program.
 */
async function draw(program: string) {
  const sent: { action: ArteeAction; source: HTMLElement | null }[] = [];
  mounted = await mount(
    <ArteeCards program={program} onAction={(action, source) => sent.push({ action, source })} />,
  );
  await mounted.settle();
  return { sent, container: mounted.container };
}

describe('the element an action leaves from', () => {
  const follow = 'root = Reply([f])\nf = Follow(["How long?", "What does it cost?"])';

  it('is the option tapped', async () => {
    const { sent, container } = await draw(follow);
    const option = container.querySelectorAll('.artee-next__option')[1];
    await click(option);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.action).toEqual({ type: 'send', message: 'What does it cost?' });
    expect(sent[0]?.source).toBe(option);
  });

  it('is the card for a pick by number key, which sends at once like a tap', async () => {
    const { sent, container } = await draw(follow);
    await press(document.body, '2');
    expect(sent).toHaveLength(1);
    expect(sent[0]?.action).toEqual({ type: 'send', message: 'What does it cost?' });
    expect(sent[0]?.source).toBe(container.querySelector('.artee-next'));
  });

  it('is the card for an answer picked by number key', async () => {
    const { sent, container } = await draw(
      'root = Reply([a])\na = Ask("Which one?", "one", null, ["A", "B"], "q1")',
    );
    await press(document.body, '1');
    expect(sent[0]?.action).toEqual({ type: 'answer', id: 'q1', message: 'A' });
    expect(sent[0]?.source).toBe(container.querySelector('[data-ask="q1"]'));
  });

  it('is the card for several picks sent with Continue', async () => {
    const { sent, container } = await draw(
      'root = Reply([a])\na = Ask("Which ones?", "multi", null, ["A", "B"], "q1")',
    );
    await press(document.body, '2');
    expect(sent).toEqual([]);
    const buttons = [...container.querySelectorAll('button')];
    await click(buttons.find((button) => button.textContent === 'Continue'));
    expect(sent[0]?.action).toEqual({ type: 'answer', id: 'q1', message: 'B' });
    expect(sent[0]?.source).toBe(container.querySelector('[data-ask="q1"]'));
  });

  it('is the button pressed on any other card', async () => {
    const { sent, container } = await draw(
      'root = Reply([s])\ns = Services({items: [{name: "Migrations", line: "Move sites."}]})',
    );
    const tile = container.querySelector('.artee-service');
    await click(tile?.querySelector('.artee-service__name'));
    expect(sent[0]?.source).toBe(tile);
  });
});
