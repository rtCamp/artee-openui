import { Bare } from '@/cards/Frame';
import { useArteeCards } from '@/context';
import type { PropsOf } from '@/core/specs';

/**
 * A slice of pizza, drawn in the card's colours.
 */
function Pizza() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path className="aipwc-prop__crust" d="M8 14 Q32 2 56 14 L32 60 Z" />
      <path className="aipwc-prop__edge" d="M8 14 Q32 2 56 14" />
      <circle className="aipwc-prop__topping" cx="25" cy="23" r="4.2" />
      <circle className="aipwc-prop__topping" cx="39" cy="25" r="4.2" />
      <circle className="aipwc-prop__topping" cx="32" cy="38" r="3.6" />
    </svg>
  );
}

/**
 * A spreadsheet, drawn in the card's colours.
 */
function Sheet() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect className="aipwc-prop__paper" x="10" y="5" width="44" height="54" rx="5" />
      <path className="aipwc-prop__rows" d="M18 18h10m8 0h10M18 30h10m8 0h10M18 42h10m8 0h10" />
      <path className="aipwc-prop__arrows" d="M30.5 15l4 3-4 3M30.5 27l4 3-4 3M30.5 39l4 3-4 3" />
    </svg>
  );
}

/**
 * A joke at the assistant's own expense for a question it cannot help with:
 * a caption above and below the mascot holding a prop, a pizza unless the
 * card names the spreadsheet. The mascot shows when the page gives its image.
 *
 * @param props      The card.
 * @param props.card The meme.
 */
export function Meme({ card }: { card: PropsOf<'Meme'> }) {
  const { mascot } = useArteeCards();
  const top = card.top ?? '';
  const bottom = card.bottom ?? '';
  return (
    <Bare>
      <figure className="aipwc-meme" role="img" aria-label={`${top}. ${bottom}`}>
        <p className="aipwc-meme__cap">{top}</p>
        <div className="aipwc-meme__art">
          {mascot !== undefined && mascot !== '' && (
            <span className="aipwc-mascot aipwc-mascot--lg" data-pose={card.pose ?? 'needs'}>
              <img className="aipwc-mascot__image" src={mascot} alt="" />
            </span>
          )}
          <span className="aipwc-meme__prop">{card.prop === 'sheet' ? <Sheet /> : <Pizza />}</span>
        </div>
        <p className="aipwc-meme__cap">{bottom}</p>
      </figure>
    </Bare>
  );
}
