import { ArrowRight, Check, X, type LucideIcon } from 'lucide-react';

import { pick, useBlockClass } from '@/cards/blocks/Containers';
import { list } from '@/cards/shared';
import { useArteeCards } from '@/context';
import type { BlockPropsOf } from '@/core/blockSpecs';

const HEADING_SIZES = ['m', 'l'] as const;

const TEXT_TONES = ['body', 'muted', 'lead'] as const;

const BADGE_TONES = ['neutral', 'accent', 'success', 'warning'] as const;

const HERO_TONES = ['plain', 'accent', 'dark'] as const;

const MARKERS = ['bullet', 'check', 'cross', 'number', 'arrow'] as const;

const MARKS: Partial<Record<(typeof MARKERS)[number], LucideIcon>> = {
  check: Check,
  cross: X,
  arrow: ArrowRight,
};

const SAID: Partial<Record<(typeof MARKERS)[number], string>> = {
  check: 'Yes: ',
  cross: 'No: ',
};

/**
 * A heading, with its eyebrow above it when it has one.
 *
 * @param props      The block.
 * @param props.card The heading.
 */
export function Heading({ card }: { card: BlockPropsOf<'Heading'> }) {
  const size = pick(card.size, HEADING_SIZES) ?? 'm';
  const className = useBlockClass('heading', size);
  const Title = size === 'l' ? 'h3' : 'h4';
  return (
    <div className={className}>
      {card.eyebrow && <p className="artee-block__eyebrow">{card.eyebrow}</p>}
      <Title className="artee-block__heading">{card.text}</Title>
    </div>
  );
}

/**
 * A paragraph of plain text, as body copy, muted or as a lead.
 *
 * @param props      The block.
 * @param props.card The text.
 */
export function Text({ card }: { card: BlockPropsOf<'Text'> }) {
  const className = useBlockClass('text', pick(card.tone, TEXT_TONES) ?? 'body');
  return <p className={className}>{card.text}</p>;
}

/**
 * A short label in a pill, or, when the page has a mark for what it names (a
 * certification or a partnership, `mark`), the mark beside the label on a
 * light tile, so the mark reads on any panel.
 *
 * @param props      The block.
 * @param props.card The badge.
 */
export function Badge({ card }: { card: BlockPropsOf<'Badge'> }) {
  const { mark } = useArteeCards();
  const src = mark?.(card.text);
  const className = useBlockClass('badge', pick(card.tone, BADGE_TONES) ?? 'neutral');
  if (src === undefined) {
    return <span className={className}>{card.text}</span>;
  }
  return (
    <span className={`${className} has-mark`}>
      <img className="artee-block__seal" src={src} alt="" />
      {card.text}
    </span>
  );
}

/**
 * Short items in a list, each behind its marker: a dot, a tick, a cross, an
 * arrow or its number. A tick and a cross say yes or no to a screen reader.
 *
 * @param props      The block.
 * @param props.card The list.
 */
export function List({ card }: { card: BlockPropsOf<'List'> }) {
  const marker = pick(card.marker, MARKERS) ?? 'bullet';
  const className = useBlockClass('list', marker);
  const Mark = MARKS[marker];
  const said = SAID[marker];
  const items = list(card.items).map((item, index) => (
    <li key={index} className="artee-block__item">
      {Mark !== undefined && <Mark className="artee-block__mark" aria-hidden="true" />}
      {marker === 'bullet' && <span className="artee-block__dot" aria-hidden="true" />}
      {marker === 'number' && (
        <span className="artee-block__number" aria-hidden="true">
          {index + 1}
        </span>
      )}
      <span>
        {said !== undefined && <span className="artee-visually-hidden">{said}</span>}
        {item}
      </span>
    </li>
  ));
  return marker === 'number' ? (
    <ol className={className}>{items}</ol>
  ) : (
    <ul className={className}>{items}</ul>
  );
}

/**
 * A thin line between blocks.
 */
export function Divider() {
  return <hr className={useBlockClass('divider')} />;
}

/**
 * A large lead statement for the top of a screen: its eyebrow, its title and
 * its text, plain, on the accent wash or on dark.
 *
 * @param props      The block.
 * @param props.card The hero.
 */
export function Hero({ card }: { card: BlockPropsOf<'Hero'> }) {
  const className = useBlockClass('hero', pick(card.tone, HERO_TONES) ?? 'plain');
  return (
    <section className={className}>
      {card.eyebrow && <p className="artee-block__eyebrow">{card.eyebrow}</p>}
      <h3 className="artee-block__heading">{card.title}</h3>
      {card.text && <p className="artee-block__text">{card.text}</p>}
    </section>
  );
}

/**
 * Two short lists side by side, stacked on narrow screens: the pros behind
 * ticks and the cons behind crosses, each under its label.
 *
 * @param props      The block.
 * @param props.card The pros and cons.
 */
export function ProsCons({ card }: { card: BlockPropsOf<'ProsCons'> }) {
  const className = useBlockClass('proscons');
  const sides = [
    { side: 'pros', label: card.prosLabel || 'Pros', items: list(card.pros), Mark: Check },
    { side: 'cons', label: card.consLabel || 'Cons', items: list(card.cons), Mark: X },
  ];
  return (
    <div className={className}>
      {sides.map(({ side, label, items, Mark }) => (
        <div key={side} className={`artee-block__side artee-block__side--${side}`}>
          <h4 className="artee-block__heading">{label}</h4>
          <ul className="artee-block__items" aria-label={label}>
            {items.map((item, index) => (
              <li key={index} className="artee-block__item">
                <Mark className="artee-block__mark" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
