import { useIsStreaming } from '@openuidev/react-lang';
import { useId } from 'react';

import { ChoiceCard } from '@/cards/ChoiceCard';
import { list } from '@/cards/shared';
import { useArteeCards, useCardActions, useQuestion } from '@/context';
import type { PropsOf } from '@/core/specs';

/**
 * Pure: the id an Ask answers to: its own id when it has one, else the
 * statement that holds it, else what it asks about, else the question.
 *
 * @param card        The question.
 * @param statementId The statement that holds it, if any.
 */
export function askId(card: PropsOf<'Ask'>, statementId: string | undefined): string {
  return card.id ?? statementId ?? card.about ?? card.q ?? '';
}

/**
 * A question the assistant asked, while it waits for an answer: its options
 * as rows to press, short ones two to a row on a wide screen. A pick goes
 * through OpenUI's continue-conversation action with the card's id. Nothing
 * once the visitor has answered or the page has closed it.
 *
 * @param props      The question and its id.
 * @param props.card The question.
 * @param props.id   The id its answer carries.
 */
export function Ask({ card, id }: { card: PropsOf<'Ask'>; id: string }) {
  const { answer, skip } = useCardActions();
  const state = useQuestion(id);
  if (state.answer !== undefined || !state.open) {
    return null;
  }
  return (
    <ChoiceCard
      id={id}
      title={card.q}
      label={card.q ?? ''}
      options={[...list(card.options)]}
      multi={card.style === 'multi'}
      columns
      onPick={(labels) => answer(id, labels.join(', '))}
      onSkip={() => skip(id)}
      dataAsk={id}
      disabled={state.disabled}
    />
  );
}

/**
 * The follow-up questions a reply suggests: one to a row, each sent with a
 * tap or its number key through OpenUI's continue-conversation action. The
 * page can hide them (on an older reply, or while a question is open) and
 * turn them off (another tab sends); they are also off while the reply
 * streams and in a read-only chat.
 *
 * @param props      The card.
 * @param props.card The follow-up questions.
 */
export function Follow({ card }: { card: PropsOf<'Follow'> }) {
  const { send } = useCardActions();
  const { follow, next, readOnly } = useArteeCards();
  const id = useId();
  const streaming = useIsStreaming();
  const items = list(card.items);
  if (items.length === 0 || follow?.show === false || next?.show === false) {
    return null;
  }
  const disabled = streaming || follow?.disabled === true || readOnly === true;
  return (
    <ChoiceCard
      id={id}
      label="Suggested questions"
      options={[...items]}
      multi={false}
      onPick={([label]) => {
        if (label !== undefined) {
          send(label);
        }
      }}
      disabled={disabled}
    />
  );
}

/**
 * A slider question: never drawn; the visitor answers it in their own words.
 */
export function Range() {
  return null;
}
