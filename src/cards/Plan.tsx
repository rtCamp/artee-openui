import { ArrowRight } from 'lucide-react';
import { Fragment } from 'react';

import { Framed } from '@/cards/Frame';
import { list } from '@/cards/shared';
import type { PropsOf } from '@/core/specs';

const LEVELS: Record<string, string> = { high: 'High', medium: 'Medium', low: 'Low' };

/**
 * Risks of the visitor's plan, each with its level in words and colour, and
 * how we handle it.
 *
 * @param props      The card.
 * @param props.card The risks.
 */
export function Risks({ card }: { card: PropsOf<'Risks'> }) {
  return (
    <Framed kind="risks" title={card.title}>
      <ul className="artee-risks">
        {list(card.items).map((item, index) => (
          <li key={index} className="artee-risk">
            <span className={`artee-risk__level artee-risk__level--${item.level}`}>
              <i aria-hidden="true" />
              {LEVELS[item.level] ?? ''}
            </span>
            <b>{item.risk}</b>
            <p>{item.fix}</p>
          </li>
        ))}
      </ul>
    </Framed>
  );
}

/**
 * Two to five connected parts in order, the central one outlined; across on
 * wide screens and down on narrow ones.
 *
 * @param props      The card.
 * @param props.card The flow.
 */
export function Flow({ card }: { card: PropsOf<'Flow'> }) {
  return (
    <Framed kind="flow" title={card.title}>
      <ol className="artee-flow">
        {list(card.nodes).map((node, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <li className="artee-flow__arrow" aria-hidden="true">
                <ArrowRight className="artee-icon artee-icon--sm" />
              </li>
            )}
            <li className={`artee-flow__node${index === card.key ? ' is-key' : ''}`}>
              <b>{node.name}</b>
              {node.detail && <span>{node.detail}</span>}
            </li>
          </Fragment>
        ))}
      </ol>
    </Framed>
  );
}
