import { useStateField } from '@openuidev/react-lang';
import { Fragment, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

import { list } from '@/cards/shared';
import { useCardKey } from '@/context';
import { useShown } from '@/reveal';
import { Sequence } from '@/sequence';

type Render = (value: unknown) => ReactNode;

/**
 * A layout's children in reading order, each drawn by the renderer: those
 * after one still waiting for its data wait with it, so cards show in order.
 *
 * @param props            The children and how to draw them.
 * @param props.nodes      The children, which may still be streaming in.
 * @param props.renderNode Draws one child.
 */
function Drawn({ nodes, renderNode }: { nodes: unknown; renderNode: Render }) {
  const shown = useShown(list(Array.isArray(nodes) ? (nodes as unknown[]) : null));
  return shown.map((child, index) => <Fragment key={index}>{renderNode(child)}</Fragment>);
}

/**
 * The children of a layout, drawn in reading order.
 *
 * @param children   The children, which may still be streaming in.
 * @param renderNode Draws one child.
 */
export function drawn(children: unknown, renderNode: Render): ReactNode {
  return <Drawn nodes={children} renderNode={renderNode} />;
}

/**
 * The cards of one reply, in order, inside the `.artee-cards` scope that
 * carries the design tokens, revealed one at a time when the page gives a
 * pace.
 *
 * @param props            The children and how to draw them.
 * @param props.nodes      The cards and layouts.
 * @param props.renderNode Draws one child.
 */
export function Reply({ nodes, renderNode }: { nodes: unknown; renderNode: Render }) {
  return (
    <Sequence nodes={nodes}>
      <div className="artee-cards">{drawn(nodes, renderNode)}</div>
    </Sequence>
  );
}

/**
 * Cards one under another, with a small, medium (default) or large gap.
 *
 * @param props            The children, the gap and how to draw them.
 * @param props.nodes      The cards and layouts.
 * @param props.gap        The gap: "s", "m" or "l".
 * @param props.renderNode Draws one child.
 */
export function Stack({
  nodes,
  gap,
  renderNode,
}: {
  nodes: unknown;
  gap: unknown;
  renderNode: Render;
}) {
  const size = gap === 's' || gap === 'l' ? gap : 'm';
  return <div className={`artee-stack artee-stack--${size}`}>{drawn(nodes, renderNode)}</div>;
}

/**
 * Cards that answer one part together, one under another at full width: the
 * chat's column is too narrow to set cards side by side.
 *
 * @param props            The children and how to draw them.
 * @param props.nodes      The cards and layouts.
 * @param props.renderNode Draws one child.
 */
export function Row({ nodes, renderNode }: { nodes: unknown; renderNode: Render }) {
  return <div className="artee-row">{drawn(nodes, renderNode)}</div>;
}

/**
 * A titled group of cards.
 *
 * @param props            The title, the children and how to draw them.
 * @param props.title      The group's title.
 * @param props.nodes      The cards and layouts.
 * @param props.renderNode Draws one child.
 */
export function Section({
  title,
  nodes,
  renderNode,
}: {
  title: unknown;
  nodes: unknown;
  renderNode: Render;
}) {
  return (
    <section className="artee-section">
      {typeof title === 'string' && title !== '' && (
        <h3 className="artee-section__head">{title}</h3>
      )}
      <div className="artee-section__body">{drawn(nodes, renderNode)}</div>
    </section>
  );
}

/**
 * Groups of cards behind tabs. The open tab lives in OpenUI's state, so it
 * survives a re-render and a stored reply's state.
 *
 * Follows the ARIA tabs pattern: arrow keys, Home and End move between tabs
 * and open them, and only the open tab is in the tab order.
 *
 * @param props            The tabs and how to draw them.
 * @param props.tabs       The tabs, each a label and its children.
 * @param props.renderNode Draws one child.
 */
export function Tabs({ tabs, renderNode }: { tabs: unknown; renderNode: Render }) {
  const id = useId();
  const key = useCardKey();
  const field = useStateField(`${key}.tab`, 0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const all = list(Array.isArray(tabs) ? (tabs as unknown[]) : null).flatMap((tab) =>
    typeof tab === 'object' && tab !== null && 'label' in tab
      ? [{ label: String(tab.label), children: 'children' in tab ? tab.children : null }]
      : [],
  );
  const open = typeof field.value === 'number' && field.value < all.length ? field.value : 0;
  const shown = all[open];
  const go = (index: number) => {
    field.setValue(index);
    buttons.current[index]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = all.length - 1;
    const to: Record<string, number> = {
      ArrowRight: open === last ? 0 : open + 1,
      ArrowLeft: open === 0 ? last : open - 1,
      Home: 0,
      End: last,
    };
    const index = to[event.key];
    if (index !== undefined && all.length > 0) {
      event.preventDefault();
      go(index);
    }
  };
  return (
    <div className="artee-tabs">
      <div className="artee-tabs__list" role="tablist" onKeyDown={onKeyDown}>
        {all.map((tab, index) => (
          <button
            key={index}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === open}
            aria-controls={`${id}-panel`}
            tabIndex={index === open ? 0 : -1}
            className="artee-tabs__tab"
            onClick={() => field.setValue(index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className="artee-tabs__panel"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${open}`}
        tabIndex={0}
      >
        {shown !== undefined && drawn(shown.children, renderNode)}
      </div>
    </div>
  );
}
