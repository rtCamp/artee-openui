import { useIsStreaming, useTriggerAction } from '@openuidev/react-lang';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { cardActions, type CardActions } from '@/actions';
import type { CardProps } from '@/schemas';

export interface QuestionState {
  answer?: string | undefined;
  open?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface TeamInfo {
  name?: string | undefined;
  photo?: string | undefined;
  responseTime?: string | undefined;
}

export type HandoffCard = CardProps<'handoff'>;

export type RenderHandoffForm = (card: HandoffCard, state: { sent: boolean }) => ReactNode;

export interface ArteeCardsContextValue {
  questions?: Readonly<Record<string, QuestionState>> | undefined;
  mascot?: string | undefined;
  team?: TeamInfo | undefined;
  sent?: readonly string[] | undefined;
  image?: ((url: string) => string | undefined) | undefined;
  renderHandoffForm?: RenderHandoffForm | undefined;
  handoffFormCard?: boolean | undefined;
}

const ArteeCardsContext = createContext<ArteeCardsContextValue>({});

/**
 * What only the page knows, for the cards under it: each question card's
 * state, the mascot's image, the team's details, the handoffs already sent,
 * the pages' featured images, the handoff form, and whether that form draws
 * the whole open handoff card.
 *
 * @param props The page's state and the cards' tree.
 */
export function ArteeCardsProvider({
  children,
  questions,
  mascot,
  team,
  sent,
  image,
  renderHandoffForm,
  handoffFormCard,
}: ArteeCardsContextValue & { children: ReactNode }) {
  const value = useMemo(
    () => ({ questions, mascot, team, sent, image, renderHandoffForm, handoffFormCard }),
    [questions, mascot, team, sent, image, renderHandoffForm, handoffFormCard],
  );
  return <ArteeCardsContext.Provider value={value}>{children}</ArteeCardsContext.Provider>;
}

/**
 * The page's state for the cards, from the nearest `ArteeCardsProvider`.
 */
export function useArteeCards(): ArteeCardsContextValue {
  return useContext(ArteeCardsContext);
}

/**
 * A question card's state: the visitor's answer when there is one, whether
 * it still waits for one (yes unless the page says not), and whether
 * answering is off, as it is while the reply streams.
 *
 * @param id The question card's id.
 */
export function useQuestion(id: string): { answer?: string; open: boolean; disabled: boolean } {
  const state = useArteeCards().questions?.[id];
  const streaming = useIsStreaming();
  return {
    ...(state?.answer !== undefined ? { answer: state.answer } : {}),
    open: state?.open ?? true,
    disabled: (state?.disabled ?? false) || streaming,
  };
}

/**
 * The actions a card sends through the OpenUI renderer.
 */
export function useCardActions(): CardActions {
  return cardActions(useTriggerAction());
}
