import { readyBand, scoreIn } from '@/cards/readiness';
import { list } from '@/cards/shared';
import type { PropsOf } from '@/core/specs';

type ReadyCheck = NonNullable<PropsOf<'Ready'>['data']>;

const CENTER_X = 75;
const CENTER_Y = 80;
const RADIUS = 60;
const TICK_IN = 51;
const TICK_OUT = 69;
const ARC = `M${CENTER_X - RADIUS} ${CENTER_Y}a${RADIUS} ${RADIUS} 0 0 1 ${2 * RADIUS} 0`;
const ARC_LENGTH = Math.PI * RADIUS;

/**
 * Pure: a point on the gauge's arc for a score out of 100, at a distance
 * from its centre: 0 on the left end, 100 on the right.
 *
 * @param score  The score.
 * @param radius The distance from the centre.
 */
export function gaugePoint(score: number, radius: number): { x: number; y: number } {
  const angle = Math.PI * (1 - Math.min(100, Math.max(0, score)) / 100);
  return {
    x: Number((CENTER_X + radius * Math.cos(angle)).toFixed(2)),
    y: Number((CENTER_Y - radius * Math.sin(angle)).toFixed(2)),
  };
}

/**
 * Pure: where the gauge marks the start of each band above the lowest, as
 * scores between 0 and 100, in order.
 *
 * @param card The readiness check.
 */
export function bandStarts(card: ReadyCheck): number[] {
  return [...new Set(list(card.bands).map((band) => band.min))]
    .filter((min) => min > 0 && min < 100)
    .sort((a, b) => a - b);
}

/**
 * The score as a speedometer: a half-circle track split at each band's
 * start, filled up to the score with a marker on its end, and the number
 * in the middle.
 *
 * @param props       The check and its score.
 * @param props.card  The readiness check.
 * @param props.score The score, out of 100.
 */
function Gauge({ card, score }: { card: ReadyCheck; score: number }) {
  const gradient = `artee-gauge-${card.id}`;
  const end = gaugePoint(score, RADIUS);
  return (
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
      {bandStarts(card).map((min) => {
        const from = gaugePoint(min, TICK_IN);
        const to = gaugePoint(min, TICK_OUT);
        return (
          <line
            key={min}
            className="artee-gauge__tick"
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
          />
        );
      })}
      <circle className="artee-gauge__marker" cx={end.x} cy={end.y} r="7" />
      <text x={CENTER_X} y="76" textAnchor="middle" className="artee-gauge__score">
        {score}
      </text>
    </svg>
  );
}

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
  return (
    <section
      className="artee-ready artee-ready--done"
      data-answered={card.id}
      {...(anchor !== undefined ? { id: anchor } : {})}
    >
      <div className="artee-ready__head">
        <h3 className="artee-ready__title">{card.question}</h3>
        <span className="artee-ready__count">Your score</span>
      </div>
      <div className="artee-gauge">
        <Gauge card={card} score={score} />
        {band && (
          <div className="artee-gauge__result">
            <p className="artee-gauge__band">{band.label}</p>
            <p className="artee-gauge__meaning">{band.meaning}</p>
          </div>
        )}
      </div>
    </section>
  );
}
