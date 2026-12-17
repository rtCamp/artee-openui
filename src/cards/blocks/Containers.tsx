import type { ReactNode } from 'react';

import { PanelBody } from '@/cards/blocks/Seals';
import { InPanel, useInPanel } from '@/cards/inPanel';
import { drawn } from '@/cards/Layout';
import { useStage } from '@/context';

type Render = (value: unknown) => ReactNode;

const PANEL_TONES = ['plain', 'soft', 'accent', 'dark'] as const;

/**
 * Pure: a value when it is one of the allowed ones, else undefined, as a
 * prop may still be streaming in or hold a value the schema does not.
 *
 * @param value   The value.
 * @param allowed The allowed values.
 */
export function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return allowed.find((option) => option === value);
}

/**
 * Pure: a value when it is a string, else an empty string.
 *
 * @param value The value.
 */
export function words(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/**
 * A block's classes: the block, its kind, its kind's variant when it has
 * one, and the rise a card makes as it mounts, unless the block stands in a
 * Panel, which rises for it.
 *
 * @param name    The block's kind.
 * @param variant Its tone, size or marker, if any.
 */
export function useBlockClass(name: string, variant?: string): string {
  const stage = useStage();
  const inPanel = useInPanel();
  return [
    'artee-block',
    `artee-block--${name}`,
    variant === undefined ? '' : `artee-block--${name}-${variant}`,
    inPanel ? '' : stage,
  ]
    .filter((part) => part !== '')
    .join(' ');
}

/**
 * A card made of blocks: a surface with an optional eyebrow and title,
 * holding blocks or cards that show with it, a run of marked badges side by
 * side.
 *
 * @param props            The panel's props and how to draw its children.
 * @param props.props      The title, eyebrow, tone and children.
 * @param props.renderNode Draws one child.
 */
export function Panel({
  props,
  renderNode,
}: {
  props: Record<string, unknown>;
  renderNode: Render;
}) {
  const className = useBlockClass('panel', pick(props['tone'], PANEL_TONES) ?? 'plain');
  const title = words(props['title']);
  const eyebrow = words(props['eyebrow']);
  return (
    <section className={className}>
      {(title !== '' || eyebrow !== '') && (
        <header className="artee-block__head">
          {eyebrow !== '' && <p className="artee-block__eyebrow">{eyebrow}</p>}
          {title !== '' && <h3 className="artee-block__heading">{title}</h3>}
        </header>
      )}
      <InPanel.Provider value={true}>
        <div className="artee-block__body">
          <PanelBody nodes={props['children']} renderNode={renderNode} />
        </div>
      </InPanel.Provider>
    </section>
  );
}

/**
 * Panels or blocks side by side in two, three or four columns, one column on
 * narrow screens; each child shows in its turn.
 *
 * @param props            The grid's props and how to draw its children.
 * @param props.props      The columns and children.
 * @param props.renderNode Draws one child.
 */
export function Grid({
  props,
  renderNode,
}: {
  props: Record<string, unknown>;
  renderNode: Render;
}) {
  const columns = props['columns'] === 3 || props['columns'] === 4 ? props['columns'] : 2;
  return (
    <div className={`artee-block artee-block--grid artee-block--grid-${columns}`}>
      {drawn(props['children'], renderNode)}
    </div>
  );
}
