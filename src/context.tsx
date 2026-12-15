import { useIsStreaming, useTriggerAction } from '@openuidev/react-lang';
import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { cardActions, type CardActions } from '@/actions';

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

export interface HandoffState {
  sending?: boolean | undefined;
  error?: string | undefined;
  sent?: boolean | undefined;
}

export interface FollowState {
  show?: boolean | undefined;
  disabled?: boolean | undefined;
}

export interface ArteeCardsContextValue {
  questions?: Readonly<Record<string, QuestionState>> | undefined;
  handoffs?: Readonly<Record<string, HandoffState>> | undefined;
  follow?: FollowState | undefined;
  mascot?: string | undefined;
  team?: TeamInfo | undefined;
  image?: ((url: string) => string | undefined) | undefined;
  renderBooking?: ((id: string) => ReactNode) | undefined;
}

const ArteeCardsContext = createContext<ArteeCardsContextValue>({});

/**
 * What only the page knows, for the cards under it: each question card's
 * state, each handoff form's sending, error and sent state, whether the
 * follow-up questions show and take a pick, the mascot's image, the team's
 * details, pages' featured images, and the booking calendar shown once a
 * handoff is sent.
 *
 * @param props The page's state and the cards' tree.
 */
export function ArteeCardsProvider({
  children,
  questions,
  handoffs,
  follow,
  mascot,
  team,
  image,
  renderBooking,
}: ArteeCardsContextValue & { children: ReactNode }) {
  const value = useMemo(
    () => ({ questions, handoffs, follow, mascot, team, image, renderBooking }),
    [questions, handoffs, follow, mascot, team, image, renderBooking],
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
