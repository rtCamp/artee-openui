import { renderToStaticMarkup } from 'react-dom/server';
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

  it('keeps the reply fully visible while a card waits for its query', async () => {
    const pending = { case_studies: () => new Promise<never>(() => undefined) };
    const program = [
      'root = Reply([k, c])',
      'k = KeyPoints(null, [{lead: "Plan", detail: "First."}])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'c = Cases(found)',
    ].join('\n');
    const container = await draw({ program, toolProvider: pending });
    const content = container.querySelector<HTMLElement>('[aria-busy="true"]');
    expect(content?.style.opacity).toBe('1');
    expect(container.innerHTML).not.toContain('opacity: 0.7');
    expect(container.querySelector('.aipwc-points')).not.toBeNull();
    expect(container.querySelector('.aipwc-skeleton')?.getAttribute('data-kind')).toBe('cases');
  });

  it('draws nothing for a data card whose query found nothing', async () => {
    const program =
      'root = Reply([q])\nfound = Query("quote", {name: "Nobody"}, null)\nq = Quote(found)';
    const html = (await draw({ program, toolProvider: { quote: async () => null } })).innerHTML;
    expect(html).not.toContain('aipwc-quote');
    expect(html).not.toContain('aipwc-skeleton');
  });

  it('offers a retry on the card whose query failed, keeping the other cards', async () => {
    const program = [
      'root = Reply([k, c])',
      'k = KeyPoints(null, [{lead: "Plan", detail: "First."}])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'c = Cases(found)',
    ].join('\n');
    const failing = { case_studies: async () => Promise.reject(new Error('down')) };
    const container = await draw({ program, toolProvider: failing });
    const notice = container.querySelector('.artee-query-error');
    expect(notice?.getAttribute('data-kind')).toBe('cases');
    expect(notice?.textContent).toContain('This card did not load.');
    expect(notice?.textContent).toContain('Try again');
    expect(notice?.closest('.artee-cards')).not.toBeNull();
    expect(container.innerHTML).toContain('aipwc-points');
  });

  it("shows each data card's own state: one loading, one loaded", async () => {
    const program = [
      'root = Reply([c, q])',
      'found = Query("case_studies", {items: []}, {items: []})',
      'c = Cases(found)',
      'said = Query("quote", {name: "Sam"}, null)',
      'q = Quote(said)',
    ].join('\n');
    const tools = {
      case_studies: async () => CASES,
      quote: () => new Promise<never>(() => undefined),
    };
    const container = await draw({ program, toolProvider: tools });
    expect(container.textContent).toContain('A newsroom on one platform');
    const skeletons = container.querySelectorAll('.aipwc-skeleton');
    expect(skeletons).toHaveLength(1);
    expect(skeletons[0]?.getAttribute('data-kind')).toBe('quote');
  });

  it('draws the skeleton on the first render, before its query starts', () => {
    const program =
      'root = Reply([c])\nfound = Query("case_studies", {items: []}, {items: []})\nc = Cases(found)';
    const html = renderToStaticMarkup(
      <ArteeCards program={program} toolProvider={loaded} onAction={() => undefined} />,
    );
    expect(html).toContain('data-kind="cases"');
  });

  it('keeps cards drawn live from rising in again, but not what comes next', async () => {
    const program =
      'root = Reply([k, f])\nk = KeyPoints(null, [{lead: "Plan", detail: "First."}])\nf = Follow(["Next?"])';
    const container = await draw({ program, still: true });
    expect(container.querySelector('.aipwc-show')?.className).not.toContain('aipwc-stage');
    expect(container.querySelector('.aipwc-next')?.className).toContain('aipwc-stage--1');
  });

  it('hides what comes next while the page says so', async () => {
    const program = [
      'root = Reply([k, a, f, h])',
      'k = KeyPoints(null, [{lead: "Plan", detail: "First."}])',
      'a = Ask("Which one?", "one", null, ["A", "B"], "q1")',
      'f = Follow(["Next?"])',
      'h = Handoff(null, "h1")',
    ].join('\n');
    const container = await draw({ program, next: { show: false } });
    expect(container.querySelector('.aipwc-points')).not.toBeNull();
    expect(container.querySelector('.aipwc-next')).toBeNull();
    expect(container.querySelector('.aipwc-handoff')).toBeNull();
  });

  it("gives an answered readiness check the page's anchor", async () => {
    const ready = {
      id: 'r1',
      question: 'Ready?',
      questions: [{ text: 'An owner?', weight: 1 }],
      bands: [{ min: 0, label: 'Early', meaning: 'Start small.' }],
    };
    const container = await draw({
      program: `root = Reply([r])\nr = Ready(${JSON.stringify(ready)})`,
      questions: { r1: { answer: 'Readiness score: 0 of 100, Early.', anchor: 'turn-m2' } },
    });
    expect(container.querySelector('#turn-m2')?.className).toContain('aipwc-ready--done');
  });

  it('shows a link that is not a web address as text', async () => {
    const program =
      'root = Reply([r])\nr = Redirect({name: "Docs", url: "javascript:alert(1)", reason: "Not here."})';
    const container = await draw({ program });
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('Docs');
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
