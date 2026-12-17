import { useStateField } from '@openuidev/react-lang';
import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

import { pick, useBlockClass } from '@/cards/blocks/Containers';
import { list } from '@/cards/shared';
import { useCardKey } from '@/context';
import type { BlockPropsOf } from '@/core/blockSpecs';

const ORIENTATIONS = ['column', 'row'] as const;

/**
 * Numbered steps, each its title and its text, down the card or, as a row,
 * across it on wider screens.
 *
 * @param props      The block.
 * @param props.card The steps.
 */
export function Steps({ card }: { card: BlockPropsOf<'Steps'> }) {
  const className = useBlockClass('steps', pick(card.orientation, ORIENTATIONS) ?? 'column');
  return (
    <ol className={className}>
      {list(card.items).map((item, index) => (
        <li key={index} className="artee-block__step">
          <span className="artee-block__number" aria-hidden="true">
            {index + 1}
          </span>
          <div className="artee-block__copy">
            <h4 className="artee-block__heading">{item.title}</h4>
            {item.text && <p className="artee-block__text">{item.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Rows a visitor opens one at a time, the first open to begin with. The open
 * row lives in OpenUI's state, so it survives a re-render and a stored
 * reply's state; opening the open row closes it.
 *
 * @param props      The block.
 * @param props.card The rows.
 */
export function Accordion({ card }: { card: BlockPropsOf<'Accordion'> }) {
  const className = useBlockClass('accordion');
  const id = useId();
  const key = useCardKey();
  const field = useStateField(`${key}.open`, 0);
  const open = typeof field.value === 'number' ? field.value : 0;
  return (
    <div className={className}>
      {list(card.items).map((item, index) => {
        const shown = index === open;
        return (
          <div key={index} className={`artee-block__fold${shown ? ' is-open' : ''}`}>
            <h4 className="artee-block__heading">
              <button
                type="button"
                id={`${id}-head-${index}`}
                className="artee-block__toggle"
                aria-expanded={shown}
                aria-controls={`${id}-body-${index}`}
                onClick={() => field.setValue(shown ? -1 : index)}
              >
                <span>{item.title}</span>
                <ChevronDown className="artee-block__chevron" aria-hidden="true" />
              </button>
            </h4>
            <div
              id={`${id}-body-${index}`}
              className="artee-block__answer"
              role="region"
              aria-labelledby={`${id}-head-${index}`}
              hidden={!shown}
            >
              <p className="artee-block__text">{item.text}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
