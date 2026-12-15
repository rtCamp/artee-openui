import { Framed } from '@/cards/Frame';
import { list } from '@/cards/shared';
import type { PropsOf } from '@/core/specs';

/**
 * Two to four parallel facts, each a short lead and one sentence.
 *
 * @param props      The card.
 * @param props.card The key points.
 */
export function KeyPoints({ card }: { card: PropsOf<'KeyPoints'> }) {
  return (
    <Framed kind="keypoints" title={card.title}>
      <dl className="artee-points">
        {list(card.points).map((point, index) => (
          <div key={index} className="artee-points__item">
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
export function Timeline({ card }: { card: PropsOf<'Timeline'> }) {
  return (
    <Framed kind="timeline" title={card.title}>
      <ol className="artee-phases">
        {list(card.phases).map((phase, index) => (
          <li key={index} className="artee-phases__item">
            <span className="artee-phases__dot" aria-hidden="true">
              {index + 1}
            </span>
            <h4>{phase.name}</h4>
            {phase.duration && <span className="artee-phases__time">{phase.duration}</span>}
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
export function Stats({ card }: { card: PropsOf<'Stats'> }) {
  return (
    <Framed kind="stats" title={card.title}>
      <dl className="artee-stats">
        {list(card.items).map((item, index) => (
          <div key={index} className="artee-stats__item">
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </Framed>
  );
}

/**
 * Options side by side against the same criteria, the recommended column
 * marked in words as well as colour. Scrolls sideways on narrow screens.
 *
 * @param props      The card.
 * @param props.card The comparison.
 */
export function Compare({ card }: { card: PropsOf<'Compare'> }) {
  const marked = (index: number) => (index === card.highlight ? 'is-recommended' : undefined);
  const columns = list(card.columns);
  return (
    <Framed kind="compare" title={card.title}>
      <div className="artee-compare">
        <table>
          {card.title && <caption className="artee-visually-hidden">{card.title}</caption>}
          <thead>
            <tr>
              <td />
              {columns.map((column, index) => (
                <th key={index} scope="col" className={marked(index)}>
                  {column}
                  {index === card.highlight && (
                    <span className="artee-compare__note">(recommended)</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list(card.rows).map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row">{row.label}</th>
                {columns.map((column, index) => (
                  <td key={`${index} ${column}`} className={marked(index)}>
                    {list(row.values)[index] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Framed>
  );
}
