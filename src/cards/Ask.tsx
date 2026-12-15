import { useIsStreaming } from '@openuidev/react-lang';
import { useId } from 'react';

import { ChoiceCard } from '@/cards/ChoiceCard';
import { useCardActions, useQuestion } from '@/context';
import type { CardProps } from '@/schemas';

/**
 * A question the assistant asked, while it waits for an answer: its options
 * as rows to press, short ones two to a row on a wide screen. Nothing once
 * the visitor has answered or the page has closed it; the answer shows as the
 * visitor's own message.
 *
 * @param props      The card.
 * @param props.card The question.
 */
export function Ask({ card }: { card: CardProps<'ask'> }) {
  const { answer, skip } = useCardActions();
  const state = useQuestion(card.id);
  if (state.answer !== undefined || !state.open) {
    return null;
  }
  return (
    <ChoiceCard
      id={card.id}
      title={card.question}
      label={card.question}
      options={card.options.map((option) => option.label)}
      multi={card.style === 'multi'}
      columns
      onPick={(labels) => answer(card.id, labels.join(', '))}
      onSkip={() => skip(card.id)}
      dataAsk={card.id}
      disabled={state.disabled}
    />
  );
}

/**
 * The follow-up questions a reply suggests: one to a row, each sent with a
 * tap or its number key as the visitor's message; off while the reply
 * streams.
 *
 * @param props      The card.
 * @param props.card The suggestions.
 */
export function Suggestions({ card }: { card: CardProps<'suggestions'> }) {
  const { send } = useCardActions();
  const id = useId();
  const disabled = useIsStreaming();
  if (card.items.length === 0) {
    return null;
  }
  return (
    <ChoiceCard
      id={id}
      label="Suggested questions"
      options={card.items.map((item) => item.label)}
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
