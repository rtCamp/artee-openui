import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { readyDone } from '@/cards/readiness';
import { bandStarts, gaugePoint } from '@/cards/ReadyResult';
import { click, mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

const READY = {
  id: 'r1',
  question: 'How ready are you?',
  questions: [
    { text: 'Is there a launch date?', weight: 1 },
    { text: 'Is there an owner?', weight: 1 },
  ],
  bands: [
    { min: 70, label: 'Ready', meaning: 'Start planning.' },
    { min: 40, label: 'Ready with prep work', meaning: 'Close the gaps first.' },
    { min: 0, label: 'Early', meaning: 'Start with an audit.' },
  ],
};

const PROGRAM = `root = Reply([r])\nr = Ready(${JSON.stringify(READY)})`;

/**
 * Renders a readiness check, collecting the actions it sends and the state
 * it keeps.
 *
 * @param props The reply's props, without the program and the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction' | 'program'> = {}) {
  const actions: ArteeAction[] = [];
  const states: Record<string, unknown>[] = [];
  mounted = await mount(
    <ArteeCards
      program={PROGRAM}
      onStateUpdate={(state) => states.push(state)}
      {...props}
      onAction={(action) => actions.push(action)}
    />,
  );
  await mounted.settle();
  const container = mounted.container;
  const button = (text: string) =>
    [...container.querySelectorAll('button')].find((node) => node.textContent?.includes(text));
  return { actions, states, container, button };
}

describe('the readiness check', () => {
  it('turns into its score once sent, so it cannot be sent twice', async () => {
    const { actions, container, button } = await draw();
    const answers = container.querySelectorAll('.artee-segm button');
    await click(answers[0]);
    await click(answers[4]);
    await click(button('See my score'));
    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({ type: 'answer', id: 'r1' });
    expect(button('See my score')).toBeUndefined();
    expect(button('Skip')).toBeUndefined();
    const done = container.querySelector('.artee-ready--done');
    expect(done?.getAttribute('data-answered')).toBe('r1');
    expect(container.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe(
      'Score 75 out of 100',
    );
    expect(container.querySelector('.artee-gauge__band')?.textContent).toBe('Ready');
    expect(container.querySelector('.artee-gauge__meaning')?.textContent).toBe('Start planning.');
  });

  it('draws the score on a half-circle with a tick at each band start', async () => {
    const { container } = await draw({
      questions: { r1: { answer: 'Readiness score: 50 of 100, Ready with prep work.' } },
    });
    expect(container.querySelectorAll('.artee-gauge__tick')).toHaveLength(2);
    const marker = container.querySelector('.artee-gauge__marker');
    expect(marker?.getAttribute('cx')).toBe('75');
    expect(marker?.getAttribute('cy')).toBe('20');
    expect(container.querySelector('.artee-gauge__score')?.textContent).toBe('50');
    expect(container.querySelector('.artee-gauge__band')?.textContent).toBe('Ready with prep work');
  });

  it("prefers the page's answer and anchor over its own", async () => {
    const { container } = await draw({
      questions: { r1: { answer: 'Readiness score: 20 of 100, Early.', anchor: 'turn-9' } },
    });
    expect(container.querySelector('#turn-9')?.className).toContain('artee-ready--done');
    expect(container.querySelector('.artee-gauge__band')?.textContent).toBe('Early');
  });

  it('keeps every pick when two land before a render', async () => {
    const { container } = await draw();
    const answers = container.querySelectorAll('.artee-segm button');
    await act(async () => {
      for (const at of [0, 4]) {
        answers[at]?.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
      }
    });
    expect(container.textContent).toContain('2 of 2 answered');
    expect(answers[0]?.getAttribute('aria-pressed')).toBe('true');
    expect(answers[4]?.getAttribute('aria-pressed')).toBe('true');
  });

  it('hides itself once skipped, and sends the skip once', async () => {
    const { actions, container, button } = await draw();
    await click(button('Skip'));
    expect(actions).toEqual([{ type: 'skip', id: 'r1' }]);
    expect(container.querySelector('.artee-ready')).toBeNull();
  });

  it('keeps its done state in OpenUI state, so a restored reply shows the score', async () => {
    const first = await draw();
    const answers = first.container.querySelectorAll('.artee-segm button');
    await click(answers[2]);
    await click(answers[5]);
    await click(first.button('See my score'));
    const saved = first.states[first.states.length - 1];
    mounted?.unmount();
    const restored = await draw(saved !== undefined ? { initialState: saved } : {});
    expect(restored.container.querySelector('.artee-ready--done')).not.toBeNull();
    expect(restored.container.querySelector('.artee-gauge__score')?.textContent).toBe('0');
    expect(restored.button('See my score')).toBeUndefined();
  });

  it('stays off in a read-only chat', async () => {
    const { container } = await draw({ readOnly: true });
    const buttons = [...container.querySelectorAll('.artee-ready button')];
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons.every((node) => node instanceof HTMLButtonElement && node.disabled)).toBe(true);
  });
});

describe('the gauge geometry', () => {
  it('runs from the left end at 0 over the top at 50 to the right end at 100', () => {
    expect(gaugePoint(0, 60)).toEqual({ x: 15, y: 80 });
    expect(gaugePoint(50, 60)).toEqual({ x: 75, y: 20 });
    expect(gaugePoint(100, 60)).toEqual({ x: 135, y: 80 });
    expect(gaugePoint(140, 60)).toEqual(gaugePoint(100, 60));
  });

  it('marks each band start above the lowest, once, in order', () => {
    expect(bandStarts(READY)).toEqual([40, 70]);
    expect(bandStarts({ ...READY, bands: [{ min: 0, label: 'Any', meaning: '' }] })).toEqual([]);
  });

  it('reads how a check was closed from its state', () => {
    expect(readyDone({ answer: 'Readiness score: 5 of 100, Early.' })).toEqual({
      answer: 'Readiness score: 5 of 100, Early.',
    });
    expect(readyDone({ skipped: true })).toEqual({ skipped: true });
    expect(readyDone({ answer: '' })).toBeNull();
    expect(readyDone('done')).toBeNull();
    expect(readyDone(undefined)).toBeNull();
  });
});
