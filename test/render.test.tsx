import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { CASES, LEGACY, PROGRAM } from './fixtures';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

/**
 * Renders a reply and lets its queries settle.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>): Promise<HTMLElement> {
  mounted = await mount(<ArteeCards {...props} onAction={() => undefined} />);
  await mounted.settle();
  return mounted.container;
}

const loaded = { case_studies: async () => CASES, clients: async () => ({ items: [] }) };

describe('a program drawn by ArteeCards', () => {
  it('draws layouts with the cards inside them, in the page markup', async () => {
    const html = (await draw({ program: PROGRAM, toolProvider: loaded })).innerHTML;
    expect(html).toContain('class="artee-cards"');
    expect(html).toContain('<h3 class="artee-section__head">How we work</h3>');
    expect(html).toContain('class="artee-row"');
    expect(html).toContain('aipwc-show aipwc-show--keypoints');
    expect(html).toContain('aipwc-flow__node is-key');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('A newsroom on one platform');
    expect(html).toContain('data-ask="asked"');
    expect(html).toContain('How long does a move take?');
  });

  it('shows a skeleton while a data card waits for its query', async () => {
    const pending = { case_studies: () => new Promise<never>(() => undefined) };
    const program =
      'root = Reply([c])\nfound = Query("case_studies", {items: []}, {items: []})\nc = Cases(found)';
    const html = (await draw({ program, toolProvider: pending })).innerHTML;
    expect(html).toContain('aipwc-skeleton');
    expect(html).toContain('data-kind="cases"');
    expect(html).toContain('Loading cards');
  });

  it('draws nothing for a data card whose query found nothing', async () => {
    const program =
      'root = Reply([q])\nfound = Query("quote", {name: "Nobody"}, null)\nq = Quote(found)';
    const html = (await draw({ program, toolProvider: { quote: async () => null } })).innerHTML;
    expect(html).not.toContain('aipwc-quote');
    expect(html).not.toContain('aipwc-skeleton');
  });

  it('offers a retry when a query fails, keeping the other cards', async () => {
    const program = [
      'root = Reply([k, c])',
      'k = KeyPoints(null, [{lead: "Plan", detail: "First."}])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'c = Cases(found)',
    ].join('\n');
    const failing = { case_studies: async () => Promise.reject(new Error('down')) };
    const html = (await draw({ program, toolProvider: failing })).innerHTML;
    expect(html).toContain('Some of these cards did not load.');
    expect(html).toContain('Try again');
    expect(html).toContain('aipwc-points');
  });
});

describe('a reply while it streams', () => {
  it('draws what has arrived and never breaks on a cut program', async () => {
    const cut = [
      'root = Reply([k, c, s, t])',
      'k = KeyPoints("Why", [{lead: "Plan", detail: "We pl',
    ].join('\n');
    const html = (await draw({ program: cut, streaming: true })).innerHTML;
    expect(html).toContain('class="artee-cards"');
    expect(html).toContain('Plan');
    for (const partial of [
      'root = Reply([a])\na = Compare("T", ["A", "B"], [{label: "Cost", values: ["Lo',
      'root = Reply([a])\na = Ask("Which one?", "multi", null, ["A"',
      'root = Reply([a])\na = Tabs([{label: "One", children: [Stats(null, [{value: "4',
      'root = Reply([a])\na = Handoff([{label: "Goal", value: "Mo',
    ]) {
      await mounted?.rerender(
        <ArteeCards program={partial} streaming onAction={() => undefined} />,
      );
      expect(mounted?.container.innerHTML).toContain('artee-cards');
    }
  });
});

describe('follow-up questions', () => {
  const program = 'root = Reply([f])\nf = Follow(["How long does it take?"])';
  const options = (html: HTMLElement) => [...html.querySelectorAll('.aipwc-next__option')];

  it('show and take a pick by default', async () => {
    const container = await draw({ program });
    expect(options(container)).toHaveLength(1);
    expect(options(container)[0]?.hasAttribute('disabled')).toBe(false);
  });

  it('show nothing when the page hides them', async () => {
    const container = await draw({ program, follow: { show: false } });
    expect(container.textContent).not.toContain('How long does it take?');
  });

  it('are off when the page turns them off or the reply streams', async () => {
    const off = await draw({ program, follow: { show: true, disabled: true } });
    expect(options(off)[0]?.hasAttribute('disabled')).toBe(true);
    mounted?.unmount();
    const streaming = await draw({ program, streaming: true });
    expect(options(streaming)[0]?.hasAttribute('disabled')).toBe(true);
  });
});

describe('cards stored before programs', () => {
  it('still draw, through the same components', async () => {
    const html = (await draw({ cards: LEGACY })).innerHTML;
    expect(html).toContain('aipwc-show aipwc-show--compare');
    expect(html).toContain('(recommended)');
    expect(html).toContain('data-ask="q1"');
    expect(html).toContain('They moved us in a week.');
    expect(html).toContain('How long does it take?');
    expect(html).toContain('Filled in from our chat');
  });

  it('honour the page state for a question and a sent handoff', async () => {
    const html = (
      await draw({
        cards: LEGACY,
        questions: { q1: { answer: 'WordPress' } },
        handoffs: { h1: { sent: true } },
        renderBooking: (id) => <p className="page-booking">{id}</p>,
      })
    ).innerHTML;
    expect(html).not.toContain('data-ask="q1"');
    expect(html).toContain('Message sent');
    expect(html).toContain('<p class="page-booking">h1</p>');
  });
});
