import { afterEach, describe, expect, it } from 'vitest';

import type { ArteeAction } from '@/actions';
import { ArteeCards, type ArteeCardsProps } from '@/ArteeCards';
import { click, mount, press } from './mount';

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

const tabsOf = (container: HTMLElement) => [...container.querySelectorAll('[role="tab"]')];

describe('tabs', () => {
  const program = [
    'root = Reply([t])',
    't = Tabs([{label: "Plan", children: [p]}, {label: "Risks", children: [r]}, {label: "Steps", children: [f]}])',
    'p = KeyPoints(null, [{lead: "Plan", detail: "First."}])',
    'r = Risks(null, [{level: "low", risk: "Downtime", fix: "A staged cutover."}])',
    'f = Flow(null, [{name: "Audit"}, {name: "Move"}])',
  ].join('\n');

  it('move with the arrow keys, Home and End, only the open tab in the tab order', async () => {
    const { container } = await draw({ program });
    const tabs = tabsOf(container);
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
    await press(tabs[0], 'ArrowRight');
    expect(tabsOf(container)[1]?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tabsOf(container)[1]);
    await press(tabsOf(container)[1], 'End');
    expect(tabsOf(container)[2]?.getAttribute('aria-selected')).toBe('true');
    await press(tabsOf(container)[2], 'ArrowRight');
    expect(tabsOf(container)[0]?.getAttribute('aria-selected')).toBe('true');
    await press(tabsOf(container)[0], 'ArrowLeft');
    expect(tabsOf(container)[2]?.getAttribute('aria-selected')).toBe('true');
    expect(container.querySelector('[role="tabpanel"]')?.getAttribute('aria-labelledby')).toBe(
      tabsOf(container)[2]?.id,
    );
  });

  it('keep their own state when written inline, side by side', async () => {
    const inline = [
      'root = Reply([Tabs([{label: "A", children: []}, {label: "B", children: []}]), Tabs([{label: "C", children: []}, {label: "D", children: []}])])',
    ].join('\n');
    const { container, button } = await draw({ program: inline });
    await click(button('B'));
    const selected = tabsOf(container).filter(
      (tab) => tab.getAttribute('aria-selected') === 'true',
    );
    expect(selected.map((tab) => tab.textContent)).toEqual(['B', 'C']);
  });
});

describe('the clients filter', () => {
  const people = ['Media', 'Media', 'Media', 'Retail', 'Retail', 'Retail', 'Travel'].map(
    (industry, index) => ({ name: `Client ${index}`, industry }),
  );

  it('keeps "All" and the other industries once the query is filtered', async () => {
    const program = [
      'root = Reply([w])',
      '$industry = ""',
      'wall = Query("clients", {industry: $industry}, {items: []})',
      'w = Clients(wall, $industry)',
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
    const { container, button } = await draw({ program, toolProvider: { clients } });
    await click(button('Retail'));
    await mounted?.settle();
    expect(asked).toContain('Retail');
    expect(container.querySelectorAll('.artee-clients__item')).toHaveLength(3);
    const chips = [...container.querySelectorAll('.artee-clients__filter button')];
    expect(chips.map((chip) => chip.textContent)).toEqual(['All', 'Media', 'Retail']);
    expect(button('Retail')?.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('the handoff form', () => {
  it('moves focus to the first field in error, and names the team', async () => {
    const program = 'root = Reply([h])\nh = Handoff(null, "h1")';
    const { container, button } = await draw({ program, team: { company: 'Example' } });
    expect(container.querySelector('form')?.getAttribute('aria-label')).toBe(
      'Talk to the Example team',
    );
    await click(button('Send message'));
    expect(document.activeElement?.getAttribute('name')).toBe('name');
  });
});
