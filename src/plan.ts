import type { ActionPlan, ActionStep } from '@openuidev/react-lang';

import { safeUrl } from '@/actions';

/**
 * Pure: a step a model wrote, as a button may run it, or null for one it may
 * not: `@ToAssistant` keeps its message and drops any context (so a model's
 * button can never answer a question card or book a call), `@OpenUrl` opens
 * web addresses only, `@Run` re-fetches a Query but never fires a Mutation,
 * `@Set` and `@Reset` change `$variables`, and the page's own custom steps
 * are left out.
 *
 * @param step The evaluated step.
 */
function allowed(step: ActionStep): ActionStep | null {
  switch (step.type) {
    case 'continue_conversation':
      return step.message.trim() === '' ? null : { type: step.type, message: step.message };
    case 'open_url': {
      const url = safeUrl(step.url);
      return url === null ? null : { type: step.type, url };
    }
    case 'run':
      return step.refType === 'query' ? step : null;
    case 'set':
    case 'reset':
      return step;
    default:
      return null;
  }
}

/**
 * Pure: a single action in OpenUI's older JSON shape (`{ type, url }`), as a
 * plan of one step: a link opens its address, anything else sends the label.
 *
 * @param value The action.
 * @param label The button's label.
 */
function legacyStep(value: object, label: string): ActionStep {
  const url = 'url' in value ? value.url : null;
  if ('type' in value && value.type === 'open_url' && typeof url === 'string') {
    return { type: 'open_url', url };
  }
  return { type: 'continue_conversation', message: label };
}

/**
 * Pure: what a model-written button runs, as an OpenUI action plan: its
 * action's allowed steps, in order; its label sent to the assistant when it
 * has no action, as OpenUI's own buttons do. Empty when nothing it asked for
 * may run.
 *
 * @param value The button's evaluated `action` prop, if any.
 * @param label The button's label.
 */
export function modelPlan(value: unknown, label: string): ActionPlan {
  if (value === undefined || value === null) {
    return { steps: [{ type: 'continue_conversation', message: label }] };
  }
  if (typeof value !== 'object') {
    return { steps: [] };
  }
  const steps: ActionStep[] =
    'steps' in value && Array.isArray(value.steps)
      ? (value.steps as ActionStep[])
      : [legacyStep(value, label)];
  return {
    steps: steps.flatMap((step) => {
      const kept = allowed(step);
      return kept === null ? [] : [kept];
    }),
  };
}

/**
 * Pure: whether a plan sends something to the assistant, so its button is
 * off while the reply streams and in a read-only chat.
 *
 * @param plan The plan.
 */
export function planSends(plan: ActionPlan): boolean {
  return plan.steps.some((step) => step.type === 'continue_conversation');
}
