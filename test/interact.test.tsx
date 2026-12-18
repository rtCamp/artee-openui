import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { click, mount, type } from './mount';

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
  const container = mounted.container;
  const button = (text: string) =>
    [...container.querySelectorAll('button')].find((node) => node.textContent?.includes(text));
  return { actions, container, button };
}

describe('a card the visitor uses', () => {
  it('sends an Ask answer with its id, and a follow-up as a message', async () => {
    const program = [
      'root = Reply([q, f])',
      'q = Ask("Which platform?", "one", null, ["WordPress", "Other"], "q1")',
      'f = Follow(["How long does it take?"])',
    ].join('\n');
    const { actions, button } = await draw({ program });
    await click(button('WordPress'));
    await click(button('How long does it take?'));
    await click(button('Skip'));
    expect(actions).toEqual([
      { type: 'answer', id: 'q1', message: 'WordPress' },
      { type: 'send', message: 'How long does it take?' },
      { type: 'skip', id: 'q1' },
    ]);
  });

  it("opens a card's link through the open-URL action", async () => {
    const program =
      'root = Reply([r])\nr = Redirect({name: "Docs", url: "https://docs.example/", reason: "They live there."})';
    const { actions, container } = await draw({ program });
    await click(container.querySelector('a[href="https://docs.example/"]'));
    expect(actions).toEqual([{ type: 'open', url: 'https://docs.example/' }]);
  });

  it('switches between tabs of cards, the open tab kept in OpenUI state', async () => {
    const program = [
      'root = Reply([t])',
      't = Tabs([{label: "Plan", children: [p]}, {label: "Risks", children: [r, s]}, {label: "Steps", children: [f]}])',
      'p = KeyPoints(null, [{lead: "Plan", detail: "First."}])',
      'r = Risks(null, [{level: "high", risk: "Downtime", fix: "A staged cutover."}])',
      's = Stats(null, [{value: "40", label: "sites"}])',
      'f = Flow(null, [{name: "Audit"}, {name: "Move"}])',
    ].join('\n');
    const { container, button } = await draw({ program });
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(3);
    expect(container.querySelector('.artee-points')).not.toBeNull();
    await click(button('Risks'));
    expect(container.querySelector('.artee-points')).toBeNull();
    expect(container.querySelector('.artee-risks')).not.toBeNull();
    expect(container.querySelector('.artee-stats')).not.toBeNull();
    expect(button('Risks')?.getAttribute('aria-selected')).toBe('true');
  });

  it('keeps the clients filter in OpenUI state', async () => {
    const items = ['Media', 'Media', 'Retail', 'Retail', 'Media', 'Retail'].map(
      (industry, index) => ({ name: `Client ${index}`, industry }),
    );
    const program = `root = Reply([w])\nw = Clients(${JSON.stringify({ items })})`;
    const { container, button } = await draw({ program });
    expect(container.querySelectorAll('.artee-clients__item')).toHaveLength(6);
    await click(button('Retail'));
    expect(container.querySelectorAll('.artee-clients__item')).toHaveLength(3);
    expect(button('Retail')?.getAttribute('aria-pressed')).toBe('true');
  });

  it("draws a client as the page's logo for it, linked to its case study, else as its name", async () => {
    const items = [
      { name: 'Grist', url: 'https://example.com/case-studies/grist/' },
      { name: 'Nobody', url: 'https://example.com/case-studies/nobody/' },
    ];
    const program = `root = Reply([w])\nw = Clients(${JSON.stringify({ items })})`;
    const logos: Record<string, string> = { Grist: '/logos/grist.svg' };
    const { container } = await draw({ program, logo: (name) => logos[name] });
    const links = [...container.querySelectorAll('a.artee-client')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(items.map((item) => item.url));
    const image = links[0]?.querySelector('img.artee-client__logo');
    expect(image?.getAttribute('src')).toBe('/logos/grist.svg');
    expect(image?.getAttribute('alt')).toBe('Grist');
    expect(links[1]?.querySelector('img')).toBeNull();
    expect(links[1]?.textContent).toBe('Nobody');
  });

  it('scores a readiness check from OpenUI state and sends the answer', async () => {
    const ready = {
      id: 'r1',
      question: 'How ready are you?',
      questions: [
        { text: 'Is there a launch date?', weight: 1 },
        { text: 'Is there an owner?', weight: 1 },
      ],
      bands: [
        { min: 70, label: 'Ready', meaning: 'Start planning.' },
        { min: 0, label: 'Early', meaning: 'Start with an audit.' },
      ],
    };
    const program = `root = Reply([r])\nr = Ready(${JSON.stringify(ready)})`;
    const { actions, container, button } = await draw({ program });
    const answers = container.querySelectorAll('.artee-segm button');
    await click(answers[0]);
    await click(answers[5]);
    expect(container.textContent).toContain('2 of 2 answered');
    await click(button('See my score'));
    expect(actions[0]).toMatchObject({ type: 'answer', id: 'r1' });
    expect(actions[0]?.type === 'answer' && actions[0].message).toContain('50 of 100, Early');
  });
});

describe('the handoff form', () => {
  const program = 'root = Reply([h])\nh = Handoff([{label: "Project", value: "A move"}], "h1")';

  it('checks its fields with OpenUI validators before sending', async () => {
    const { actions, container, button } = await draw({ program });
    await click(button('Send message'));
    expect(actions).toEqual([]);
    expect(container.querySelectorAll('.artee-field__error')).toHaveLength(2);
    expect(container.textContent).toContain('This field is required');
  });

  it("submits the form's state as the artee.handoff action", async () => {
    const { actions, container, button } = await draw({ program });
    await type(container.querySelector('input[name="name"]'), 'Sam Lee');
    await type(container.querySelector('input[name="email"]'), 'not an email');
    await click(button('Send message'));
    expect(container.textContent).toContain('Please enter a valid email');
    await type(container.querySelector('input[name="email"]'), 'sam@example.com');
    await type(container.querySelector('textarea[name="notes"]'), 'Soon, please.');
    await click(container.querySelector('button[aria-label="Edit Project"]'));
    await type(container.querySelector('.artee-brief__row input'), 'A move to WordPress');
    await click(button('Send message'));
    expect(actions).toEqual([
      {
        type: 'handoff',
        id: 'h1',
        details: {
          name: 'Sam Lee',
          email: 'sam@example.com',
          notes: 'Soon, please.',
          website: '',
          rows: [{ label: 'Project', value: 'A move to WordPress' }],
        },
      },
    ]);
  });

  it("fills its name and email from the page's contact, and sends them", async () => {
    const { actions, container, button } = await draw({
      program,
      contact: { name: 'Sam Lee', email: 'sam@example.com' },
    });
    const value = (selector: string) =>
      container.querySelector<HTMLInputElement>(selector)?.value ?? '';
    expect(value('input[name="name"]')).toBe('Sam Lee');
    expect(value('input[name="email"]')).toBe('sam@example.com');
    await click(button('Send message'));
    expect(actions[0]).toMatchObject({
      type: 'handoff',
      details: { name: 'Sam Lee', email: 'sam@example.com' },
    });
  });

  it('shows the page sending state and error', async () => {
    const { container, button } = await draw({
      program,
      handoffs: { h1: { sending: true, error: 'We could not send it.' } },
    });
    expect(button('Sending…')?.hasAttribute('disabled')).toBe(true);
    expect(container.textContent).toContain('We could not send it.');
  });

  it('opens from its invitation when the reply only offers it', async () => {
    const invited =
      'root = Reply([h])\nh = Handoff([{label: "Project", value: "A move"}], "h1", true)';
    const { container, button } = await draw({ program: invited, team: { name: 'Sam' } });
    expect(container.textContent).toContain('Sam can take it from here.');
    expect(container.querySelector('.artee-handoff--invite')).not.toBeNull();
    expect(container.querySelector('form')).toBeNull();
    await click(button('Talk to the team'));
    expect(container.querySelector('form')).not.toBeNull();
    expect(container.textContent).toContain('Sam reads every message.');
  });
});
