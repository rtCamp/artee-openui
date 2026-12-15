export const ACTIONS = {
  send: 'artee.send',
  answer: 'artee.answer',
  skip: 'artee.skip',
  book: 'artee.book',
} as const;

export interface CardActions {
  send: (message: string) => void;
  answer: (id: string, message: string) => void;
  skip: (id: string) => void;
  book: (message: string) => void;
}

export type ArteeAction =
  | { type: 'send'; message: string }
  | { type: 'answer'; id: string; message: string }
  | { type: 'skip'; id: string }
  | { type: 'book'; message: string };

type Trigger = (
  userMessage: string,
  formName?: string,
  action?: { type?: string; params?: Record<string, unknown> },
) => void | Promise<void>;

/**
 * Pure: a card's actions, each sent through the renderer's trigger as an
 * OpenUI action of its own type.
 *
 * @param trigger The trigger from `useTriggerAction()`.
 */
export function cardActions(trigger: Trigger): CardActions {
  return {
    send: (message) => void trigger(message, undefined, { type: ACTIONS.send, params: {} }),
    answer: (id, message) =>
      void trigger(message, undefined, { type: ACTIONS.answer, params: { id } }),
    skip: (id) => void trigger('', undefined, { type: ACTIONS.skip, params: { id } }),
    book: (message) => void trigger(message, undefined, { type: ACTIONS.book, params: {} }),
  };
}

/**
 * Pure: the page's action for an OpenUI action event, or null for one an
 * ArTee card did not send.
 *
 * @param event The event from the renderer's `onAction`.
 */
export function readAction(event: {
  type: string;
  params: Record<string, unknown>;
  humanFriendlyMessage: string;
}): ArteeAction | null {
  const id = typeof event.params['id'] === 'string' ? event.params['id'] : '';
  if (event.type === ACTIONS.send) {
    return { type: 'send', message: event.humanFriendlyMessage };
  }
  if (event.type === ACTIONS.book) {
    return { type: 'book', message: event.humanFriendlyMessage };
  }
  if (event.type === ACTIONS.answer && id !== '') {
    return { type: 'answer', id, message: event.humanFriendlyMessage };
  }
  if (event.type === ACTIONS.skip && id !== '') {
    return { type: 'skip', id };
  }
  return null;
}
