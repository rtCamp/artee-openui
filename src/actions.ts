import { BuiltinActionType, defineAction, type ActionPlan } from '@openuidev/react-lang';
import { z } from 'zod';

export const skipAction = defineAction({
  name: 'ArteeSkip',
  description: 'Skip a question card, by its id.',
  params: z.object({ id: z.string() }),
});

export const handoffAction = defineAction({
  name: 'ArteeHandoff',
  description: "Send a handoff card's form, by the card's id, with the form's state.",
  params: z.object({ id: z.string() }),
});

export const ACTIONS = {
  skip: skipAction.name,
  handoff: handoffAction.name,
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

type Trigger = (userMessage: string, formName?: string, action?: ActionPlan) => unknown;

/**
 * Pure: a link's address when it is a web address (`http:` or `https:`),
 * else null, so a card never opens a script, a file or another scheme.
 *
 * @param url The address.
 */
export function safeUrl(url: unknown): string | null {
  if (typeof url !== 'string') {
    return null;
  }
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/**
 * Pure: a card's actions as OpenUI action plans run by the renderer's
 * trigger. Sending, answering and booking are the `ToAssistant` step (an
 * answer's context carries its card's id as `answer_to`, a demo request's
 * `action: 'book_call'`); a link is the `OpenUrl` step, for web addresses
 * only; skipping and the handoff form are ArTee's own custom steps.
 *
 * @param trigger The trigger from `useTriggerAction()`.
 */
export function cardActions(trigger: Trigger): CardActions {
  const talk = (message: string, context?: Record<string, string>) =>
    void trigger(message, undefined, {
      steps: [
        {
          type: 'continue_conversation',
          message,
          ...(context !== undefined ? { context } : {}),
        },
      ],
    });
  const custom = (name: string, id: string, formName?: string) =>
    void trigger('', formName, { steps: [{ type: 'custom_action', name, params: { id } }] });
  return {
    send: (message) => talk(message),
    answer: (id, message) => talk(message, { answer_to: id }),
    book: (message) => talk(message, { action: 'book_call' }),
    open: (url) => {
      const safe = safeUrl(url);
      if (safe !== null) {
        void trigger('', undefined, { steps: [{ type: 'open_url', url: safe }] });
      }
    },
    skip: (id) => custom(ACTIONS.skip, id),
    handoff: (id, formName) => custom(ACTIONS.handoff, id, formName),
  };
}

/**
 * Pure: a form field's value as the renderer stores it (`{ value }`).
 *
 * @param field The stored field.
 */
function unwrap(field: unknown): unknown {
  return typeof field === 'object' && field !== null && 'value' in field ? field.value : field;
}

/**
 * Pure: the brief rows a handoff form holds, as label and value pairs.
 *
 * @param field The stored rows field.
 */
function rows(field: unknown): HandoffDetails['rows'] {
  const value = unwrap(field);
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
  const text = (name: string) => {
    const value = unwrap(fields[name]);
    return typeof value === 'string' ? value : '';
  };
  return {
    name: text('name'),
    email: text('email'),
    notes: text('notes'),
    website: text('website'),
    rows: rows(fields['rows']),
  };
}

/**
 * Pure: the page's action for an OpenUI action event, or null for one an
 * ArTee card did not send (or a link that is not a web address).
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
      const context = params['context'];
      const said: Record<string, unknown> =
        typeof context === 'object' && context !== null ? { ...context } : {};
      const answerTo = said['answer_to'];
      if (typeof answerTo === 'string' && answerTo !== '') {
        return { type: 'answer', id: answerTo, message };
      }
      return said['action'] === 'book_call' ? { type: 'book', message } : { type: 'send', message };
    }
    case BuiltinActionType.OpenUrl: {
      const url = safeUrl(params['url']);
      return url === null ? null : { type: 'open', url };
    }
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
