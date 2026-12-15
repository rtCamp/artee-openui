import { useIsStreaming, useTriggerAction } from '@openuidev/react-lang';
import { ArrowUpRight } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';

import { list } from '@/cards/shared';
import { useReadOnly, useStage } from '@/context';
import type { PropsOf } from '@/core/specs';
import { modelPlan, planSends } from '@/plan';

/**
 * A row of buttons the model wrote, each drawn by the renderer.
 *
 * @param props            The buttons and how to draw them.
 * @param props.nodes      The buttons, which may still be streaming in.
 * @param props.renderNode Draws one button.
 */
export function Actions({
  nodes,
  renderNode,
}: {
  nodes: unknown;
  renderNode: (value: unknown) => ReactNode;
}) {
  const stage = useStage();
  const buttons = list(Array.isArray(nodes) ? (nodes as unknown[]) : null);
  if (buttons.length === 0) {
    return null;
  }
  return (
    <div className={`artee-actions ${stage}`.trim()} role="group" aria-label="Actions">
      {buttons.map((button, index) => (
        <Fragment key={index}>{renderNode(button)}</Fragment>
      ))}
    </div>
  );
}

/**
 * A button the model wrote, running its OpenUI action plan through the
 * renderer: `@ToAssistant` reaches the page as a sent message, `@OpenUrl` as
 * a link to open, `@Set` and `@Reset` change the `$variables` the cards
 * read. Only the steps a model may write run (see `modelPlan`); a button
 * that sends is off while the reply streams and in a read-only chat, and one
 * left with nothing to run is off.
 *
 * @param props      The button.
 * @param props.card The button's label, action and style.
 */
export function Button({ card }: { card: PropsOf<'Button'> }) {
  const trigger = useTriggerAction();
  const streaming = useIsStreaming();
  const readOnly = useReadOnly();
  const label = typeof card.label === 'string' ? card.label.trim() : '';
  if (label === '') {
    return null;
  }
  const plan = modelPlan(card.action, label);
  const disabled = plan.steps.length === 0 || (planSends(plan) && (streaming || readOnly));
  const opens = plan.steps[0]?.type === 'open_url';
  const style = card.style === 'primary' ? 'artee-button--primary' : '';
  return (
    <button
      type="button"
      className={`artee-button artee-button--sm ${style}`.trim()}
      disabled={disabled}
      onClick={() => void trigger(label, undefined, plan)}
    >
      {label}
      {opens && <ArrowUpRight className="artee-icon artee-icon--xs" aria-hidden="true" />}
    </button>
  );
}
