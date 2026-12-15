import { useStateField } from '@openuidev/react-lang';

import { READY_ANSWERS, readyBand, readyMessage, readyPicks, scoreIn } from '@/cards/readiness';
import { DataCard, list } from '@/cards/shared';
import { useArteeCards, useCardActions, useQuestion } from '@/context';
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

/**
 * A readiness check's questions, each answered Yes, Partly or No, then sent
 * at once as a score. The picks live in OpenUI's state; the visitor can skip.
 *
 * @param props          The check and whether answering is off.
 * @param props.card     The readiness check.
 * @param props.disabled Whether answering is off.
 */
function ReadyQuestions({ card, disabled }: { card: ReadyCheck; disabled: boolean }) {
  const { answer, skip } = useCardActions();
  const questions = list(card.questions);
  const field = useStateField<unknown>(`ready.${card.id}`);
  const picks = readyPicks(field.value, questions.length);
  const answered = picks.filter((pick) => pick !== null).length;
  const pick = (index: number, choice: number) =>
    field.setValue(picks.map((value, at) => (at === index ? choice : value)));

  return (
    <section className="artee-ready artee-stage artee-stage--1" data-ask={card.id}>
      <div className="artee-ready__head">
        <h3 className="artee-ready__title">{card.question}</h3>
        <span className="artee-ready__count">{`${answered} of ${questions.length} answered`}</span>
      </div>
      <ol className="artee-ready__list">
        {questions.map((question, index) => (
          <li key={index} className="artee-ready__row">
            <span>{question.text}</span>
            <span className="artee-segm" role="group" aria-label={question.text}>
              {READY_ANSWERS.map((word, choice) => (
                <button
                  key={word}
                  type="button"
                  aria-pressed={picks[index] === choice}
                  disabled={disabled}
                  onClick={() => pick(index, choice)}
                >
                  {word}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ol>
      <div className="artee-ready__foot">
        <button
          type="button"
          className="artee-button artee-button--primary artee-button--sm"
          disabled={disabled || answered < questions.length}
          onClick={() => answer(card.id, readyMessage(card, picks))}
        >
          See my score
        </button>
        <button
          type="button"
          className="artee-link-button"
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
 * A readiness check from its Query: its questions while it is open, its
 * score once answered, nothing once closed or while the page hides what
 * comes next, and a skeleton while it loads.
 *
 * @param props      The card.
 * @param props.card The readiness check, from its Query.
 */
export function Ready({ card }: { card: PropsOf<'Ready'> }) {
  const check = card.data;
  const state = useQuestion(check?.id ?? '');
  const { next } = useArteeCards();
  if (next?.show === false) {
    return null;
  }
  return (
    <DataCard kind="ready" empty={!check?.id || list(check.questions).length === 0}>
      {() => {
        if (!check) {
          return null;
        }
        if (state.answer !== undefined) {
          return <ReadyResult card={check} answer={state.answer} anchor={state.anchor} />;
        }
        return state.open ? <ReadyQuestions card={check} disabled={state.disabled} /> : null;
      }}
    </DataCard>
  );
}
