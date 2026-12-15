import { readyBand, scoreIn } from '@/cards/readiness';
import type { PropsOf } from '@/core/specs';

type ReadyCheck = NonNullable<PropsOf<'Ready'>['data']>;

const ARC = 'M15 80a60 60 0 0 1 120 0';
const ARC_LENGTH = Math.PI * 60;

/**
 * A readiness check once answered: the score on a gauge, its band and what
 * the band means, with the id the page's outline jumps to when it gives one.
 *
 * @param props        The check, the visitor's answer and its anchor.
 * @param props.card   The readiness check.
 * @param props.answer The visitor's answer, which states the score.
 * @param props.anchor The element id the page links to, if any.
 */
export function ReadyResult({
  card,
  answer,
  anchor,
}: {
  card: ReadyCheck;
  answer: string;
  anchor?: string | undefined;
}) {
  const score = scoreIn(answer) ?? 0;
  const band = readyBand(card, score);
  const gradient = `artee-gauge-${card.id}`;
  return (
    <section
      className="artee-ready artee-ready--done"
      data-answered={card.id}
      {...(anchor !== undefined ? { id: anchor } : {})}
    >
      <div className="artee-ready__head">
        <h3 className="artee-ready__title">{card.question}</h3>
      </div>
      <div className="artee-gauge">
        <svg viewBox="0 0 150 88" role="img" aria-label={`Score ${score} out of 100`}>
          <defs>
            <linearGradient id={gradient} x1="0" x2="1">
              <stop offset="0" className="artee-gauge__from" />
              <stop offset="1" className="artee-gauge__to" />
            </linearGradient>
          </defs>
          <path className="artee-gauge__track" d={ARC} />
          <path
            className="artee-gauge__value"
            d={ARC}
            stroke={`url(#${gradient})`}
            strokeDasharray={`${((score / 100) * ARC_LENGTH).toFixed(1)} 999`}
          />
          <text x="75" y="76" textAnchor="middle" className="artee-gauge__score">
            {score}
          </text>
        </svg>
        {band && (
          <div>
            <p className="artee-gauge__band">{band.label}</p>
            <p className="artee-gauge__meaning">{band.meaning}</p>
          </div>
        )}
      </div>
    </section>
  );
}
