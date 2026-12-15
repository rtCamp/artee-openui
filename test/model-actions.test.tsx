import { createParser } from '@openuidev/lang-core';
import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { arteeCoreLibrary, arteeCorePrompt, arteeModelLibrary } from '@/core/library';
import { modelPlan, planSends } from '@/plan';
import { click, mount } from './mount';

type Mounted = Awaited<ReturnType<typeof mount>>;

let mounted: Mounted | undefined;

afterEach(() => {
  mounted?.unmount();
  mounted = undefined;
});

/**
 * Renders a reply, collecting the actions its cards send with the element
 * each left from.
 *
 * @param props The reply's props, without the action handler.
 */
async function draw(props: Omit<ArteeCardsProps, 'onAction'>) {
  const actions: ArteeAction[] = [];
  const sources: (HTMLElement | null)[] = [];
  mounted = await mount(
    <ArteeCards
      {...props}
      onAction={(action, source) => {
        actions.push(action);
        sources.push(source);
      }}
    />,
  );
  await mounted.settle();
  const container = mounted.container;
  const button = (text: string) =>
    [...container.querySelectorAll('button')].find((node) => node.textContent === text);
  return { actions, sources, container, button };
}

const BUTTONS = [
  'root = Reply([acts])',
  'acts = Actions([ask, open, plain])',
  'ask = Button("Ask about pricing", @ToAssistant("How is a project priced?"))',
  'open = Button("Open the case study", @OpenUrl("https://example.com/work/news/"), "primary")',
  'plain = Button("What about support?")',
].join('\n');

describe('model-written actions', () => {
  it('are taught by the prompt with OpenUI action syntax', () => {
    const prompt = arteeCorePrompt();
    for (const step of ['@ToAssistant', '@OpenUrl', '@Set', '@Reset']) {
      expect(prompt).toContain(step);
    }
    expect(prompt).not.toContain('ArteeSkip');
    const model = arteeModelLibrary.toSpec().components;
    expect(model['Button']?.signature).toMatch(
      /^Button\(label: string, action\?: ActionExpression, style\?: "primary" \| "secondary"\)/,
    );
    expect(model['Actions']?.signature).toMatch(/^Actions\(buttons: /);
  });

  it('parse with the core library', () => {
    const parsed = createParser(arteeCoreLibrary.toJSONSchema(), 'Reply').parse(BUTTONS);
    expect(parsed.meta.errors).toEqual([]);
  });

  it('send a message, open a link and send a label through onAction', async () => {
    const { actions, sources, button } = await draw({ program: BUTTONS });
    await click(button('Ask about pricing'));
    await click(button('Open the case study'));
    await click(button('What about support?'));
    expect(actions).toEqual([
      { type: 'send', message: 'How is a project priced?' },
      { type: 'open', url: 'https://example.com/work/news/' },
      { type: 'send', message: 'What about support?' },
    ]);
    expect(sources[0]?.textContent).toBe('Ask about pricing');
    expect(button('Open the case study')?.className).toContain('artee-button--primary');
  });

  it('never answer a question card, book a call or run the page’s own steps', async () => {
    const program = [
      'root = Reply([Actions([a, b, c])])',
      'a = Button("Pick", @ToAssistant("WordPress", {answer_to: "q1", action: "book_call"}))',
      'b = Button("Skip it", @ArteeSkip("q1"))',
      'c = Button("Run it", @OpenUrl("javascript:alert(1)"))',
    ].join('\n');
    const { actions, button } = await draw({ program });
    await click(button('Pick'));
    expect(actions).toEqual([{ type: 'send', message: 'WordPress' }]);
    expect(button('Skip it')?.disabled).toBe(true);
    expect(button('Run it')?.disabled).toBe(true);
  });

  it('only open links in a read-only chat, and send nothing while streaming', async () => {
    const shared = await draw({ program: BUTTONS, readOnly: true });
    expect(shared.button('Ask about pricing')?.disabled).toBe(true);
    expect(shared.button('What about support?')?.disabled).toBe(true);
    await click(shared.button('Open the case study'));
    expect(shared.actions).toEqual([{ type: 'open', url: 'https://example.com/work/news/' }]);
    mounted?.unmount();
    const streaming = await draw({ program: BUTTONS, streaming: true });
    expect(streaming.button('Ask about pricing')?.disabled).toBe(true);
    expect(streaming.button('Open the case study')?.disabled).toBe(false);
  });
});

describe('a model-set $binding', () => {
  const people = ['Media', 'Media', 'Retail', 'Retail', 'Retail', 'Travel', 'Travel'].map(
    (industry, index) => ({ name: `Client ${index}`, industry }),
  );

  it('filters the clients wall from a button, and resets it', async () => {
    const program = [
      'root = Reply([w, acts])',
      '$industry = ""',
      'wall = Query("clients", {industry: $industry}, {items: []})',
      'w = Clients(wall, $industry)',
      'acts = Actions([Button("Retail clients", @Set($industry, "Retail")), Button("Every client", @Reset($industry))])',
    ].join('\n');
    const asked: unknown[] = [];
    const clients = async (args: Record<string, unknown>) => {
      asked.push(args['industry']);
      const pick = args['industry'];
      return {
        items:
          typeof pick === 'string' && pick !== ''
            ? people.filter((p) => p.industry === pick)
            : people,
      };
    };
    const { actions, container, button } = await draw({ program, toolProvider: { clients } });
    expect(container.querySelectorAll('.artee-clients__item')).toHaveLength(7);
    await click(button('Retail clients'));
    await mounted?.settle();
    expect(asked).toContain('Retail');
    expect(container.querySelectorAll('.artee-clients__item')).toHaveLength(3);
    expect(button('Retail')?.getAttribute('aria-pressed')).toBe('true');
    await click(button('Every client'));
    await mounted?.settle();
    expect(container.querySelectorAll('.artee-clients__item')).toHaveLength(7);
    expect(button('All')?.getAttribute('aria-pressed')).toBe('true');
    expect(actions).toEqual([]);
  });
});

describe('a model plan', () => {
  it('sends the label without an action, and keeps only the steps a model may run', () => {
    expect(modelPlan(undefined, 'Tell me more')).toEqual({
      steps: [{ type: 'continue_conversation', message: 'Tell me more' }],
    });
    expect(modelPlan({ type: 'open_url', url: 'https://example.com/' }, 'Go')).toEqual({
      steps: [{ type: 'open_url', url: 'https://example.com/' }],
    });
    const plan = modelPlan(
      {
        steps: [
          { type: 'run', statementId: 'save', refType: 'mutation' },
          { type: 'run', statementId: 'wall', refType: 'query' },
          { type: 'custom_action', name: 'ArteeHandoff', params: { id: 'h1' } },
          { type: 'continue_conversation', message: 'More', context: { answer_to: 'q1' } },
        ],
      },
      'More',
    );
    expect(plan.steps).toEqual([
      { type: 'run', statementId: 'wall', refType: 'query' },
      { type: 'continue_conversation', message: 'More' },
    ]);
    expect(planSends(plan)).toBe(true);
    expect(planSends(modelPlan('nonsense', 'x'))).toBe(false);
  });
});
