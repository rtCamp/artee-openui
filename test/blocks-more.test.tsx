import { afterEach, describe, expect, it } from 'vitest';

import { ArteeCards } from '@/ArteeCards';
import { isSealed, runs } from '@/cards/blocks/Seals';
import { readingOrder } from '@/order';
import { MORE_BLOCKS, MORE_PROGRAM } from './blocks-fixtures';
import { click, mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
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

const MARKED = [
  'root = Reply([p])',
  'p = Panel([a, c, b], "Security")',
  'a = Badge("SOC 2 Type II")',
  'c = Badge("ISO 27001")',
  'b = Badge("Audited", "success")',
].join('\n');

const MARKS: Readonly<Record<string, string>> = {
  'SOC 2 Type II': '/marks/soc2.svg',
  'ISO 27001': '/marks/iso.svg',
};

const texts = (container: HTMLElement, selector: string) =>
  [...container.querySelectorAll(selector)].map((node) => node.textContent);

describe('the newer blocks', () => {
  it('draws each of them', async () => {
    const container = await draw(MORE_PROGRAM);
    for (const name of MORE_BLOCKS) {
      expect(container.querySelector(`.artee-block--${name.toLowerCase()}`)).not.toBeNull();
    }
    const hero = container.querySelector('.artee-block--hero-dark');
    expect(hero?.querySelector('h3')?.textContent).toBe('A faster site in six weeks');
    expect(hero?.querySelector('.artee-block__eyebrow')?.textContent).toBe('Plan');
    expect(texts(container, '.artee-block--proscons .artee-block__side > h4')).toEqual([
      'Gains',
      'Costs',
    ]);
    expect(container.querySelectorAll('.artee-block__side--pros li')).toHaveLength(2);
    expect(container.querySelectorAll('.artee-block__side--cons li')).toHaveLength(1);
  });

  it('draws every step, numbered, in a row', async () => {
    const container = await draw(MORE_PROGRAM);
    const row = 'ol.artee-block--steps-row > .artee-block__step';
    expect(texts(container, `${row} h4`)).toEqual(['Audit', 'Fix', 'Prove']);
    expect(texts(container, `${row} .artee-block__number`)).toEqual(['1', '2', '3']);
    expect(texts(container, `${row} .artee-block__text`)).toEqual(['We measure first.']);
    mounted?.unmount();
    const column = await draw('root = Reply([s])\ns = Steps([{title: "One"}, {title: "Two"}])');
    expect(column.querySelector('.artee-block--steps-column')).not.toBeNull();
  });

  it('draws every bar, its width from its value and its text from display', async () => {
    const container = await draw(MORE_PROGRAM);
    const bars = [...container.querySelectorAll('.artee-block--bars [role="meter"]')];
    expect(bars.map((bar) => bar.getAttribute('aria-valuenow'))).toEqual(['60', '92']);
    expect(bars.map((bar) => bar.getAttribute('aria-valuetext'))).toEqual(['3 of 5', '92%']);
    expect(texts(container, '.artee-block__bar .artee-block__value')).toEqual(['3 of 5', '92%']);
    const fill = container.querySelector<HTMLElement>('.artee-block__bar .artee-block__fill');
    expect(fill?.style.getPropertyValue('--artee-block-level')).toBe('60%');
    expect(container.querySelector('.artee-block--bars > h4')?.textContent).toBe('Before launch');
  });

  it('opens the first Accordion row, and opens and closes a row on a click', async () => {
    const container = await draw(MORE_PROGRAM);
    const toggles = () => [...container.querySelectorAll('.artee-block__toggle')];
    const expanded = () => toggles().map((toggle) => toggle.getAttribute('aria-expanded'));
    const hidden = () =>
      [...container.querySelectorAll<HTMLElement>('.artee-block__answer')].map(
        (answer) => answer.hidden,
      );
    expect(expanded()).toEqual(['true', 'false']);
    expect(hidden()).toEqual([false, true]);
    await click(toggles()[1]);
    expect(expanded()).toEqual(['false', 'true']);
    expect(hidden()).toEqual([true, false]);
    await click(toggles()[1]);
    expect(expanded()).toEqual(['false', 'false']);
    expect(hidden()).toEqual([true, true]);
  });

  it('draws a badge with a mark as the mark beside its text, any other as a pill', async () => {
    mounted = await mount(
      <ArteeCards program={MARKED} mark={(label) => MARKS[label]} onAction={() => undefined} />,
    );
    await mounted.settle();
    const badges = [...mounted.container.querySelectorAll('.artee-block--badge')];
    expect(badges.map((badge) => badge.textContent)).toEqual([
      'SOC 2 Type II',
      'ISO 27001',
      'Audited',
    ]);
    expect(badges[0]?.classList.contains('has-mark')).toBe(true);
    expect(badges[0]?.querySelector('img.artee-block__seal')?.getAttribute('src')).toBe(
      '/marks/soc2.svg',
    );
    expect(badges[2]?.classList.contains('has-mark')).toBe(false);
    expect(badges[2]?.querySelector('img')).toBeNull();
    const rows = [...mounted.container.querySelectorAll('.artee-block__seals')];
    expect(rows).toHaveLength(1);
    expect(texts(rows[0] as HTMLElement, '.artee-block--badge')).toEqual([
      'SOC 2 Type II',
      'ISO 27001',
    ]);
  });

  it('groups only a run of marked badges, each other child on its own', () => {
    const sealed = (node: unknown) => node === 'm';
    const grouped = runs(['m', 'm', 'x', 'm', 'x'], sealed);
    expect(grouped.map((run) => [run.start, run.sealed, run.nodes.length])).toEqual([
      [0, true, 2],
      [2, false, 1],
      [3, true, 1],
      [4, false, 1],
    ]);
    expect(isSealed({ typeName: 'Badge', props: { text: 'GDPR' } }, () => undefined)).toBe(false);
    expect(isSealed({ typeName: 'Text', props: { text: 'SOC 2' } }, () => '/x.svg')).toBe(false);
    expect(isSealed({ typeName: 'Badge', props: { text: 'SOC 2' } })).toBe(false);
  });

  it('lists each of them as one card in reading order', () => {
    const element = (typeName: string, statementId: string) => ({
      type: 'element',
      typeName,
      statementId,
      props: { items: [] },
    });
    const order = readingOrder(MORE_BLOCKS.map((name) => element(name, name.toLowerCase())));
    expect(order.cards).toEqual(['hero', 'steps', 'accordion', 'proscons', 'bars']);
  });
});
