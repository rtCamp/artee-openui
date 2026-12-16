import { Bare } from '@/cards/Frame';
import { useArteeCards, type MemePose } from '@/context';
import type { PropsOf } from '@/core/specs';

/**
 * A slice of pizza, drawn in the card's colours.
 */
function Pizza() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path className="artee-prop__crust" d="M8 14 Q32 2 56 14 L32 60 Z" />
      <path className="artee-prop__edge" d="M8 14 Q32 2 56 14" />
      <circle className="artee-prop__topping" cx="25" cy="23" r="4.2" />
      <circle className="artee-prop__topping" cx="39" cy="25" r="4.2" />
      <circle className="artee-prop__topping" cx="32" cy="38" r="3.6" />
    </svg>
  );
}

/**
 * A spreadsheet, drawn in the card's colours.
 */
function Sheet() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect className="artee-prop__paper" x="10" y="5" width="44" height="54" rx="5" />
      <path className="artee-prop__rows" d="M18 18h10m8 0h10M18 30h10m8 0h10M18 42h10m8 0h10" />
      <path className="artee-prop__arrows" d="M30.5 15l4 3-4 3M30.5 27l4 3-4 3M30.5 39l4 3-4 3" />
    </svg>
  );
}

/**
 * The meme's mascot in its pose: the page's own drawing of it when the page
 * gives one, else its image, else nothing.
 *
 * @param props      The pose.
 * @param props.pose The pose the meme asks for.
 */
function MemeMascot({ pose }: { pose: MemePose }) {
  const { mascot, renderMascot } = useArteeCards();
  if (renderMascot !== undefined) {
    return <>{renderMascot(pose)}</>;
  }
  if (mascot === undefined || mascot === '') {
    return null;
  }
  return (
    <span className="artee-mascot artee-mascot--lg" data-pose={pose}>
      <img className="artee-mascot__image" src={mascot} alt="" />
    </span>
  );
}

/**
 * A joke at the assistant's own expense for a question it cannot help with:
 * a caption above and below the mascot holding a prop, a pizza unless the
 * card names the spreadsheet. The mascot shows as the page draws it in the
 * meme's pose, or as its image.
 *
 * @param props      The card.
 * @param props.card The meme.
 */
export function Meme({ card }: { card: PropsOf<'Meme'> }) {
  const top = card.top ?? '';
  const bottom = card.bottom ?? '';
  return (
    <Bare>
      <figure className="artee-meme" role="img" aria-label={`${top}. ${bottom}`}>
        <p className="artee-meme__cap">{top}</p>
        <div className="artee-meme__art">
          <MemeMascot pose={card.pose ?? 'needs'} />
          <span className="artee-meme__prop">{card.prop === 'sheet' ? <Sheet /> : <Pizza />}</span>
        </div>
        <p className="artee-meme__cap">{bottom}</p>
      </figure>
    </Bare>
  );
}
