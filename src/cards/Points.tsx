import type { CardProps } from '../schemas.js';
import { Framed } from './Frame.js';

/**
 * Two to four parallel facts, each a short lead and one sentence.
 *
 * @param props      The card.
 * @param props.card The key points.
 */
export function KeyPoints({ card }: { card: CardProps<'keypoints'> }) {
  return (
    <Framed kind="keypoints" title={card.title}>
      <dl className="aipwc-points">
        {card.points.map((point) => (
          <div key={point.lead} className="aipwc-points__item">
            <dt>{point.lead}</dt>
            <dd>{point.detail}</dd>
          </div>
        ))}
      </dl>
    </Framed>
  );
}

/**
 * An ordered process: each phase numbered, with its duration when it has one.
 * The phases run across on wide screens and down on narrow ones.
 *
 * @param props      The card.
 * @param props.card The phases.
 */
export function Timeline({ card }: { card: CardProps<'timeline'> }) {
  return (
    <Framed kind="timeline" title={card.title}>
      <ol className="aipwc-phases">
        {card.phases.map((phase, index) => (
          <li key={phase.name} className="aipwc-phases__item">
            <span className="aipwc-phases__dot" aria-hidden="true">
              {index + 1}
            </span>
            <h4>{phase.name}</h4>
            {phase.duration && <span className="aipwc-phases__time">{phase.duration}</span>}
            <p>{phase.detail}</p>
          </li>
        ))}
      </ol>
    </Framed>
  );
}

/**
 * Two to four numbers that prove a claim, each with its short label.
 *
 * @param props      The card.
 * @param props.card The stat row.
 */
export function Stats({ card }: { card: CardProps<'stats'> }) {
  return (
    <Framed kind="stats" title={card.title}>
      <dl className="aipwc-stats">
        {card.items.map((item) => (
          <div key={`${item.value} ${item.label}`} className="aipwc-stats__item">
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </Framed>
  );
}
