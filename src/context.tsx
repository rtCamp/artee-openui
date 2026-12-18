import { useIsStreaming, useTriggerAction } from '@openuidev/react-lang';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { cardActions, type CardActions } from '@/actions';
import type { PropsOf } from '@/core/specs';

export interface QuestionState {
  answer?: string | undefined;
  open?: boolean | undefined;
  disabled?: boolean | undefined;
  anchor?: string | undefined;
}

export interface TeamInfo {
  name?: string | undefined;
  company?: string | undefined;
  photo?: string | undefined;
  responseTime?: string | undefined;
}

export interface ContactInfo {
  name?: string | undefined;
  email?: string | undefined;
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

export interface NextState {
  show?: boolean | undefined;
}

export type MemePose = NonNullable<PropsOf<'Meme'>['pose']>;

export interface ArteeCardsContextValue {
  questions?: Readonly<Record<string, QuestionState>> | undefined;
  handoffs?: Readonly<Record<string, HandoffState>> | undefined;
  follow?: FollowState | undefined;
  next?: NextState | undefined;
  still?: boolean | undefined;
  readOnly?: boolean | undefined;
  mascot?: string | undefined;
  renderMascot?: ((pose: MemePose) => ReactNode) | undefined;
  team?: TeamInfo | undefined;
  image?: ((url: string) => string | undefined) | undefined;
  logo?: ((name: string) => string | undefined) | undefined;
  mark?: ((label: string) => string | undefined) | undefined;
  contact?: ContactInfo | undefined;
  renderBooking?: ((id: string) => ReactNode) | undefined;
}

const ArteeCardsContext = createContext<ArteeCardsContextValue>({});

const CardKey = createContext('card');

const FirstDrawn = createContext<{ readonly current: boolean }>({ current: false });

const STAGE = 'artee-stage artee-stage--1';

/**
 * What only the page knows, for the cards under it: each question card's
 * state, each handoff form's sending, error and sent state, whether the
 * follow-up questions and what comes next show, whether the cards were
 * already on screen (so they don't rise in again), whether the chat is
 * read-only (a shared chat, where nothing a card does can send), the
 * mascot's image or the page's own drawing of it in a pose, the team's
 * details, pages' featured images, clients' logos, the marks of the
 * certifications and partnerships a badge names, the visitor's own name and
 * email to prefill a handoff form with, and the booking calendar shown once a
 * handoff is sent.
 *
 * @param props The page's state and the cards' tree.
 */
export function ArteeCardsProvider({
  children,
  questions,
  handoffs,
  follow,
  next,
  still,
  readOnly,
  mascot,
  renderMascot,
  team,
  image,
  logo,
  mark,
  contact,
  renderBooking,
}: ArteeCardsContextValue & { children: ReactNode }) {
  const value = useMemo(
    () => ({
      questions,
      handoffs,
      follow,
      next,
      still,
      readOnly,
      mascot,
      renderMascot,
      team,
      image,
      logo,
      mark,
      contact,
      renderBooking,
    }),
    [
      questions,
      handoffs,
      follow,
      next,
      still,
      readOnly,
      mascot,
      renderMascot,
      team,
      image,
      logo,
      mark,
      contact,
      renderBooking,
    ],
  );
  const drawn = useRef(false);
  useEffect(() => {
    drawn.current = true;
  }, []);
  return (
    <FirstDrawn.Provider value={drawn}>
      <ArteeCardsContext.Provider value={value}>{children}</ArteeCardsContext.Provider>
    </FirstDrawn.Provider>
  );
}

/**
 * The page's state for the cards, from the nearest `ArteeCardsProvider`.
 */
export function useArteeCards(): ArteeCardsContextValue {
  return useContext(ArteeCardsContext);
}

/**
 * Gives the card under it its key in the program: its statement, or its
 * component id when it is written inside another one.
 *
 * @param props          The key and the card.
 * @param props.id       The card's key.
 * @param props.children The card.
 */
export function CardScope({ id, children }: { id: string; children: ReactNode }) {
  return <CardKey.Provider value={id}>{children}</CardKey.Provider>;
}

/**
 * The key of the card being drawn, for its OpenUI state and its queries.
 */
export function useCardKey(): string {
  return useContext(CardKey);
}

/**
 * The classes that rise a card in as it mounts, fixed for the card's life so
 * it rises once: none for a card in the reply's first draw when the page
 * says the cards were already on screen, while a card that mounts later (its
 * data came in, or the cards before it did) still rises.
 */
export function useStage(): string {
  const still = useArteeCards().still === true;
  const drawn = useContext(FirstDrawn);
  const [stage] = useState(() => (still && !drawn.current ? '' : STAGE));
  return stage;
}

/**
 * A question card's state: the visitor's answer when there is one, whether
 * it still waits for one (yes unless the page says not, or hides what comes
 * next), whether answering is off (as it is while the reply streams and
 * in a read-only chat), and the id its answered state takes.
 *
 * @param id The question card's id.
 */
export function useQuestion(id: string): {
  answer?: string;
  anchor?: string;
  open: boolean;
  disabled: boolean;
} {
  const { questions, next, readOnly } = useArteeCards();
  const state = questions?.[id];
  const streaming = useIsStreaming();
  return {
    ...(state?.answer !== undefined ? { answer: state.answer } : {}),
    ...(state?.anchor !== undefined ? { anchor: state.anchor } : {}),
    open: (state?.open ?? true) && next?.show !== false,
    disabled: (state?.disabled ?? false) || streaming || readOnly === true,
  };
}

/**
 * Whether the chat is read-only, so a card's buttons that send are off.
 */
export function useReadOnly(): boolean {
  return useArteeCards().readOnly === true;
}

/**
 * The actions a card sends through the OpenUI renderer.
 */
export function useCardActions(): CardActions {
  return cardActions(useTriggerAction());
}
