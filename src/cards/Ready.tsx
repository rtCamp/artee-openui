import { useFormName, useGetFieldValue, useStateField } from '@openuidev/react-lang';

import { READY_ANSWERS, readyDone, readyMessage, readyPicks } from '@/cards/readiness';
import { ReadyResult } from '@/cards/ReadyResult';
import { DataCard, list } from '@/cards/shared';
import { useArteeCards, useCardActions, useQuestion } from '@/context';
import type { PropsOf } from '@/core/specs';

type ReadyCheck = NonNullable<PropsOf<'Ready'>['data']>;

type Closed = { answer: string } | { skipped: true };

/**
 * A readiness check's questions, each answered Yes, Partly or No, then sent
 * at once as a score. The picks live in OpenUI's state, and each pick builds
 * on the stored picks, so quick picks before a render all stay; the visitor
 * can skip. Sending or skipping closes the card at once, so it is never sent
 * twice.
 *
 * @param props          The check, whether answering is off, and how it closes.
 * @param props.card     The readiness check.
 * @param props.disabled Whether answering is off.
 * @param props.onClose  Keeps how the visitor closed it.
 */
function ReadyQuestions({
  card,
  disabled,
  onClose,
}: {
  card: ReadyCheck;
  disabled: boolean;
  onClose: (closed: Closed) => void;
}) {
  const { answer, skip } = useCardActions();
  const questions = list(card.questions);
  const name = `ready.${card.id}`;
  const field = useStateField<unknown>(name);
  const formName = useFormName();
  const stored = useGetFieldValue();
  const picks = readyPicks(field.value, questions.length);
  const answered = picks.filter((pick) => pick !== null).length;
  const pick = (index: number, choice: number) => {
    const latest = readyPicks(stored(formName, name), questions.length);
    field.setValue(latest.map((value, at) => (at === index ? choice : value)));
  };
  const send = () => {
    const message = readyMessage(card, picks);
    answer(card.id, message);
    onClose({ answer: message });
  };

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
          onClick={send}
        >
          See my score
        </button>
        <button
          type="button"
          className="artee-link-button"
          disabled={disabled}
          onClick={() => {
            skip(card.id);
            onClose({ skipped: true });
          }}
        >
          Skip
        </button>
      </div>
    </section>
  );
}

/**
 * A readiness check from its Query: its questions while it is open; its
 * score on a gauge once answered, from the page's answer or, until that
 * arrives, from the one this card sent; nothing once skipped or closed, or
 * while the page hides what comes next; a skeleton while it loads. How the
 * card was closed lives in OpenUI's state, so a restored reply keeps it.
 *
 * @param props      The card.
 * @param props.card The readiness check, from its Query.
 */
export function Ready({ card }: { card: PropsOf<'Ready'> }) {
  const check = card.data;
  const id = check?.id ?? '';
  const state = useQuestion(id);
  const closed = useStateField<unknown>(`ready.${id}.done`);
  const { next } = useArteeCards();
  if (next?.show === false) {
    return null;
  }
  const done = readyDone(closed.value);
  const answer = state.answer ?? (done !== null && 'answer' in done ? done.answer : undefined);
  return (
    <DataCard kind="ready" empty={!check?.id || list(check.questions).length === 0}>
      {() => {
        if (!check) {
          return null;
        }
        if (answer !== undefined) {
          return <ReadyResult card={check} answer={answer} anchor={state.anchor} />;
        }
        if (done !== null || !state.open) {
          return null;
        }
        return (
          <ReadyQuestions
            card={check}
            disabled={state.disabled}
            onClose={(value) => closed.setValue(value)}
          />
        );
      }}
    </DataCard>
  );
}
