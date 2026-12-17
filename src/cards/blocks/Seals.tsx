import { Fragment, type ReactNode } from 'react';

import { list } from '@/cards/shared';
import { useArteeCards } from '@/context';
import { useShown } from '@/reveal';

type Render = (value: unknown) => ReactNode;

export interface Run {
  start: number;
  sealed: boolean;
  nodes: unknown[];
}

/**
 * Pure: whether a child is a `Badge` the page has a mark for.
 *
 * @param child The child, as parsed.
 * @param mark  The page's marks, by a badge's text.
 */
export function isSealed(child: unknown, mark?: (label: string) => string | undefined): boolean {
  if (mark === undefined || typeof child !== 'object' || child === null) {
    return false;
  }
  const props: unknown = Reflect.get(child, 'props');
  const text = typeof props === 'object' && props !== null ? Reflect.get(props, 'text') : null;
  if (Reflect.get(child, 'typeName') !== 'Badge' || typeof text !== 'string') {
    return false;
  }
  return mark(text) !== undefined;
}

/**
 * Pure: children in runs: each stretch of marked badges in one run, so they
 * sit side by side, and every other child in a run of its own. A run is
 * keyed by its first child's place, so it keeps its key as it grows.
 *
 * @param nodes  The children.
 * @param sealed Whether a child is a marked badge.
 */
export function runs(nodes: readonly unknown[], sealed: (node: unknown) => boolean): Run[] {
  const out: Run[] = [];
  nodes.forEach((node, index) => {
    const marked = sealed(node);
    const last = out.at(-1);
    if (marked && last?.sealed === true) {
      last.nodes.push(node);
      return;
    }
    out.push({ start: index, sealed: marked, nodes: [node] });
  });
  return out;
}

/**
 * A panel's children in reading order, its marked badges side by side in a
 * row that wraps, every other child on its own line.
 *
 * @param props            The children and how to draw them.
 * @param props.nodes      The children, which may still be streaming in.
 * @param props.renderNode Draws one child.
 */
export function PanelBody({ nodes, renderNode }: { nodes: unknown; renderNode: Render }) {
  const { mark } = useArteeCards();
  const shown = useShown(list(Array.isArray(nodes) ? (nodes as unknown[]) : null));
  return runs(shown, (node) => isSealed(node, mark)).map((run) =>
    run.sealed ? (
      <div key={run.start} className="artee-block__seals">
        {run.nodes.map((node, index) => (
          <Fragment key={index}>{renderNode(node)}</Fragment>
        ))}
      </div>
    ) : (
      <Fragment key={run.start}>{renderNode(run.nodes[0])}</Fragment>
    ),
  );
}
