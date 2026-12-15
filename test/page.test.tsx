import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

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
    expect(container.querySelector('.aipwc-meme__art .page-rig')).not.toBeNull();
    expect(container.querySelector('.aipwc-mascot__image')).toBeNull();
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
    expect(image.container.querySelector('.aipwc-mascot__image')?.getAttribute('src')).toBe(
      '/images/mascot.webp',
    );
    mounted?.unmount();
    const none = await draw({ program: working });
    expect(none.container.querySelector('.aipwc-mascot')).toBeNull();
    expect(none.container.querySelector('.aipwc-meme__prop')).not.toBeNull();
  });
});
