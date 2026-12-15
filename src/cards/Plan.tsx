import { ArrowRight } from 'lucide-react';
import { Fragment } from 'react';

import type { CardProps } from '../schemas.js';
import { Framed } from './Frame.js';

const LEVELS = { high: 'High', medium: 'Medium', low: 'Low' } as const;

/**
 * Risks of the visitor's plan, each with its level in words and colour, and
 * how we handle it.
 *
 * @param props      The card.
 * @param props.card The risks.
 */
export function Risks({ card }: { card: CardProps<'risks'> }) {
  return (
    <Framed kind="risks" title={card.title}>
      <ul className="aipwc-risks">
        {card.items.map((item) => (
          <li key={item.risk} className="aipwc-risk">
            <span className={`aipwc-risk__level aipwc-risk__level--${item.level}`}>
              <i aria-hidden="true" />
              {LEVELS[item.level]}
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
export function Flow({ card }: { card: CardProps<'flow'> }) {
  return (
    <Framed kind="flow" title={card.title}>
      <ol className="aipwc-flow">
        {card.nodes.map((node, index) => (
          <Fragment key={node.name}>
            {index > 0 && (
              <li className="aipwc-flow__arrow" aria-hidden="true">
                <ArrowRight className="aipwc-icon aipwc-icon--sm" />
              </li>
            )}
            <li className={`aipwc-flow__node${index === card.key ? ' is-key' : ''}`}>
              <b>{node.name}</b>
              {node.detail && <span>{node.detail}</span>}
            </li>
          </Fragment>
        ))}
      </ol>
    </Framed>
  );
}
