import { useState } from 'react';

import { useCardActions, useQuestion } from '../context.js';
import type { CardProps } from '../schemas.js';
import { READY_ANSWERS, readyBand, readyMessage, scoreIn } from './readiness.js';

type ReadyCheck = CardProps<'ready'>;

const ARC = 'M15 80a60 60 0 0 1 120 0';
const ARC_LENGTH = Math.PI * 60;

/**
 * A readiness check once answered: the score on a gauge, its band and what
 * the band means.
 *
 * @param props        The check and the visitor's answer.
 * @param props.card   The readiness check.
 * @param props.answer The visitor's answer, which states the score.
 */
export function ReadyResult({ card, answer }: { card: ReadyCheck; answer: string }) {
  const score = scoreIn(answer) ?? 0;
  const band = readyBand(card, score);
  const gradient = `aipwc-gauge-${card.id}`;
  return (
    <section className="aipwc-ready aipwc-ready--done" data-answered={card.id}>
      <div className="aipwc-ready__head">
        <h3 className="aipwc-ready__title">{card.question}</h3>
      </div>
      <div className="aipwc-gauge">
        <svg viewBox="0 0 150 88" role="img" aria-label={`Score ${score} out of 100`}>
          <defs>
            <linearGradient id={gradient} x1="0" x2="1">
              <stop offset="0" className="aipwc-gauge__from" />
              <stop offset="1" className="aipwc-gauge__to" />
            </linearGradient>
          </defs>
          <path className="aipwc-gauge__track" d={ARC} />
          <path
            className="aipwc-gauge__value"
            d={ARC}
            stroke={`url(#${gradient})`}
            strokeDasharray={`${((score / 100) * ARC_LENGTH).toFixed(1)} 999`}
          />
          <text x="75" y="76" textAnchor="middle" className="aipwc-gauge__score">
            {score}
          </text>
        </svg>
        {band && (
          <div>
            <p className="aipwc-gauge__band">{band.label}</p>
            <p className="aipwc-gauge__meaning">{band.meaning}</p>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * A readiness check: every question answered Yes, Partly or No on the card,
 * then sent at once as a score. The visitor can skip it.
 *
 * @param props          The check and whether answering is off.
 * @param props.card     The readiness check.
 * @param props.disabled Whether answering is off.
 */
function ReadyQuestions({ card, disabled }: { card: ReadyCheck; disabled: boolean }) {
  const { answer, skip } = useCardActions();
  const [picks, setPicks] = useState<(number | undefined)[]>(() =>
    card.questions.map(() => undefined),
  );
  const answered = picks.filter((pick) => pick !== undefined).length;
  const total = card.questions.length;

  return (
    <section className="aipwc-ready aipwc-stage aipwc-stage--3" data-ask={card.id}>
      <div className="aipwc-ready__head">
        <h3 className="aipwc-ready__title">{card.question}</h3>
        <span className="aipwc-ready__count">{`${answered} of ${total} answered`}</span>
      </div>
      <ol className="aipwc-ready__list">
        {card.questions.map((question, index) => (
          <li key={question.text} className="aipwc-ready__row">
            <span>{question.text}</span>
            <span className="aipwc-segm" role="group" aria-label={question.text}>
              {READY_ANSWERS.map((word, choice) => (
                <button
                  key={word}
                  type="button"
                  aria-pressed={picks[index] === choice}
                  onClick={() => setPicks(picks.map((pick, at) => (at === index ? choice : pick)))}
                >
                  {word}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <div className="aipwc-ready__foot">
        <button
          type="button"
          className="aipwc-button aipwc-button--primary aipwc-button--sm"
          disabled={disabled || answered < total}
          onClick={() => answer(card.id, readyMessage(card, picks))}
        >
          See my score
        </button>
        <button
          type="button"
          className="aipwc-link-button"
          disabled={disabled}
          onClick={() => skip(card.id)}
        >
          Skip
        </button>
      </div>
    </section>
  );
}

/**
 * A readiness check in its place in a reply: its questions while it is open,
 * its score once answered, nothing otherwise.
 *
 * @param props      The card.
 * @param props.card The readiness check.
 */
export function Ready({ card }: { card: ReadyCheck }) {
  const state = useQuestion(card.id);
  if (state.answer !== undefined) {
    return <ReadyResult card={card} answer={state.answer} />;
  }
  return state.open ? <ReadyQuestions card={card} disabled={state.disabled} /> : null;
}
