import { BuiltinActionType } from '@openuidev/react-lang';

export const ACTIONS = {
  skip: 'artee.skip',
  handoff: 'artee.handoff',
} as const;

export interface CardActions {
  send: (message: string) => void;
  answer: (id: string, message: string) => void;
  book: (message: string) => void;
  open: (url: string) => void;
  skip: (id: string) => void;
  handoff: (id: string, formName: string) => void;
}

export interface HandoffDetails {
  name: string;
  email: string;
  notes: string;
  website: string;
  rows: { label: string; value: string }[];
}

export type ArteeAction =
  | { type: 'send'; message: string }
  | { type: 'answer'; id: string; message: string }
  | { type: 'book'; message: string }
  | { type: 'open'; url: string }
  | { type: 'skip'; id: string }
  | { type: 'handoff'; id: string; details: HandoffDetails };

type Trigger = (
  userMessage: string,
  formName?: string,
  action?: { type?: string; params?: Record<string, unknown> },
) => void | Promise<void>;

/**
 * Pure: a card's actions through the renderer's trigger. Sending, answering
 * and booking are OpenUI's continue-conversation action (an answer carries
 * its card's id as `answer_to`, a demo request `action: 'book_call'`); a link
 * is OpenUI's open-URL action; skipping and the handoff form are ArTee's own.
 *
 * @param trigger The trigger from `useTriggerAction()`.
 */
export function cardActions(trigger: Trigger): CardActions {
  const run = (message: string, type: string, params: Record<string, unknown>, form?: string) =>
    void trigger(message, form, { type, params });
  const talk = BuiltinActionType.ContinueConversation;
  return {
    send: (message) => run(message, talk, {}),
    answer: (id, message) => run(message, talk, { answer_to: id }),
    book: (message) => run(message, talk, { action: 'book_call' }),
    open: (url) => run('', BuiltinActionType.OpenUrl, { url }),
    skip: (id) => run('', ACTIONS.skip, { id }),
    handoff: (id, formName) => run('', ACTIONS.handoff, { id }, formName),
  };
}

/**
 * Pure: a form field's value as the renderer stores it (`{ value }`), as text.
 *
 * @param field The stored field.
 */
function text(field: unknown): string {
  const value =
    typeof field === 'object' && field !== null && 'value' in field ? field.value : field;
  return typeof value === 'string' ? value : '';
}

/**
 * Pure: the brief rows a handoff form holds, as label and value pairs.
 *
 * @param field The stored rows field.
 */
function rows(field: unknown): HandoffDetails['rows'] {
  const value =
    typeof field === 'object' && field !== null && 'value' in field ? field.value : field;
  return Array.isArray(value)
    ? value.flatMap((row: unknown) =>
        typeof row === 'object' && row !== null && 'label' in row && 'value' in row
          ? [{ label: String(row.label), value: String(row.value) }]
          : [],
      )
    : [];
}

/**
 * Pure: the visitor's details from a handoff form's state, as the renderer
 * sends it with the action (`{ [formName]: { field: { value } } }`).
 *
 * @param formState The form state from the action event.
 * @param formName  The form's name.
 */
export function handoffDetails(
  formState: Record<string, unknown> | undefined,
  formName: string | undefined,
): HandoffDetails {
  const form = formName === undefined ? undefined : formState?.[formName];
  const fields: Record<string, unknown> =
    typeof form === 'object' && form !== null ? { ...form } : {};
  return {
    name: text(fields['name']),
    email: text(fields['email']),
    notes: text(fields['notes']),
    website: text(fields['website']),
    rows: rows(fields['rows']),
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
  formState?: Record<string, unknown> | undefined;
  formName?: string | undefined;
}): ArteeAction | null {
  const { params, humanFriendlyMessage: message } = event;
  const id = typeof params['id'] === 'string' ? params['id'] : '';
  switch (event.type) {
    case BuiltinActionType.ContinueConversation: {
      const answerTo = params['answer_to'];
      if (typeof answerTo === 'string' && answerTo !== '') {
        return { type: 'answer', id: answerTo, message };
      }
      return params['action'] === 'book_call'
        ? { type: 'book', message }
        : { type: 'send', message };
    }
    case BuiltinActionType.OpenUrl:
      return typeof params['url'] === 'string' ? { type: 'open', url: params['url'] } : null;
    case ACTIONS.skip:
      return id === '' ? null : { type: 'skip', id };
    case ACTIONS.handoff:
      return id === ''
        ? null
        : { type: 'handoff', id, details: handoffDetails(event.formState, event.formName) };
    default:
      return null;
  }
}
