import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { click, mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

const PAGE_URL = 'https://example.com/pulse/';

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

/**
 * Renders a reply, collecting the actions its cards send.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>) {
  const actions: ArteeAction[] = [];
  mounted = await mount(<ArteeCards {...props} onAction={(action) => actions.push(action)} />);
  await mounted.settle();
  return { actions, container: mounted.container };
}

describe('the meme card', () => {
  const working = 'root = Reply([m])\nm = Meme("Top", "Bottom", "sheet", "working")';

  it("draws the page's mascot in the meme's pose when the page gives one", async () => {
    const poses: string[] = [];
    const { container } = await draw({
      program: working,
      mascot: '/images/mascot.webp',
      renderMascot: (pose) => {
        poses.push(pose);
        return <span className="page-rig" data-pose={pose} />;
      },
    });
    expect(container.querySelector('.artee-meme__art .page-rig')).not.toBeNull();
    expect(container.querySelector('.artee-mascot__image')).toBeNull();
    expect(poses).toContain('working');
  });

  it('asks for the needs pose when the meme names none', async () => {
    const { container } = await draw({
      program: 'root = Reply([m])\nm = Meme("Top", "Bottom")',
      renderMascot: (pose) => <span className="page-rig" data-pose={pose} />,
    });
    expect(container.querySelector('.page-rig')?.getAttribute('data-pose')).toBe('needs');
  });

  it("falls back to the mascot's image, and to none", async () => {
    const image = await draw({ program: working, mascot: '/images/mascot.webp' });
    expect(image.container.querySelector('.artee-mascot__image')?.getAttribute('src')).toBe(
      '/images/mascot.webp',
    );
    mounted?.unmount();
    const none = await draw({ program: working });
    expect(none.container.querySelector('.artee-mascot')).toBeNull();
    expect(none.container.querySelector('.artee-meme__prop')).not.toBeNull();
  });
});

describe('a read-only chat', () => {
  const product = { name: 'Pulse', promise: 'Reads the room.', features: [], url: PAGE_URL };
  const program = [
    'root = Reply([s, p, ps, f, a, h])',
    's = Services({items: [{name: "Migrations", line: "Move sites."}]})',
    `p = Product(${JSON.stringify(product)})`,
    `ps = Products({items: [${JSON.stringify(product)}]})`,
    'f = Follow(["How long does it take?"])',
    'a = Ask("Which one?", "one", null, ["A", "B"], "q1")',
    'h = Handoff(null, "h1")',
  ].join('\n');

  it('turns off every button that sends, as the shared view does', async () => {
    const { container } = await draw({ program, readOnly: true });
    const off = (selector: string) =>
      [...container.querySelectorAll(selector)].map((node) => node.hasAttribute('disabled'));
    expect(off('.artee-service')).toEqual([true]);
    expect(off('.artee-products__pick')).toEqual([true]);
    expect(off('.artee-next__option')).toEqual([true, true, true]);
    expect(off('.artee-next__skip')).toEqual([true]);
    expect(off('.artee-handoff button[type="submit"]')).toEqual([true]);
    expect(container.textContent).not.toContain('Book a demo');
    expect(container.querySelector('.artee-products__link')?.getAttribute('href')).toBe(PAGE_URL);
  });

  it('sends nothing but the links it opens', async () => {
    const { actions, container } = await draw({ program, readOnly: true });
    await click(container.querySelector('.artee-service'));
    await click(container.querySelector('.artee-products__pick'));
    await click(container.querySelector('.artee-products__link'));
    expect(actions).toEqual([{ type: 'open', url: PAGE_URL }]);
  });

  it("draws a product tile under the page's image for it, and plain without one", async () => {
    const tiles = `root = Reply([ps])\nps = Products({items: [${JSON.stringify(product)}]})`;
    const images: Record<string, string> = { [PAGE_URL]: '/images/pulse.webp' };
    const withImage = await draw({ program: tiles, image: (url) => images[url] });
    const tile = withImage.container.querySelector('.artee-products__item');
    expect(tile?.classList.contains('has-image')).toBe(true);
    expect(tile?.querySelector('img.artee-products__image')?.getAttribute('src')).toBe(
      '/images/pulse.webp',
    );
    mounted?.unmount();
    const plain = await draw({ program: tiles });
    expect(plain.container.querySelector('.artee-products__image')).toBeNull();
  });

  it('keeps every button live in a chat that sends', async () => {
    const { actions, container } = await draw({ program });
    expect(container.textContent).toContain('Book a demo');
    await click(container.querySelector('.artee-service'));
    expect(actions).toEqual([{ type: 'send', message: 'Migrations' }]);
  });
});

describe('the invitation in a read-only chat', () => {
  it('does not open the handoff form', async () => {
    const program = 'root = Reply([h])\nh = Handoff(null, "h1", true)';
    const { container } = await draw({ program, readOnly: true });
    const invite = container.querySelector('.artee-handoff--invite button');
    expect(invite?.hasAttribute('disabled')).toBe(true);
    await click(invite);
    expect(container.querySelector('form')).toBeNull();
  });
});
