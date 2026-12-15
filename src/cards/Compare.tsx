import type { CardProps } from '../schemas.js';
import { Framed } from './Frame.js';

/**
 * Options side by side against the same criteria, the recommended column
 * marked in words as well as colour. Scrolls sideways on narrow screens.
 *
 * @param props      The card.
 * @param props.card The comparison.
 */
export function Compare({ card }: { card: CardProps<'compare'> }) {
  const marked = (index: number) => (index === card.highlight ? 'is-recommended' : undefined);
  return (
    <Framed kind="compare" title={card.title}>
      <div className="aipwc-compare">
        <table>
          {card.title && <caption className="aipwc-visually-hidden">{card.title}</caption>}
          <thead>
            <tr>
              <td />
              {card.columns.map((column, index) => (
                <th key={column} scope="col" className={marked(index)}>
                  {column}
                  {index === card.highlight && (
                    <span className="aipwc-compare__note">(recommended)</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {card.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {card.columns.map((column, index) => (
                  <td key={column} className={marked(index)}>
                    {row.values[index] ?? ''}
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
