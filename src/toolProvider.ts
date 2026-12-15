import { TOOL_NAMES, type ToolName } from '@/core/tools';

export type ToolFetch = (url: string, init: RequestInit) => Promise<Response>;

export type ArteeToolProvider = Record<
  ToolName,
  (args: Record<string, unknown>) => Promise<unknown>
>;

export interface ToolContext {
  sessionId?: string | undefined;
  userId?: string | undefined;
}

/**
 * Pure: a tool's endpoint on the service.
 *
 * @param serviceUrl The service's base URL.
 * @param name       The tool's name.
 */
export function toolUrl(serviceUrl: string, name: string): string {
  const base = serviceUrl.endsWith('/') ? serviceUrl : `${serviceUrl}/`;
  return `${base}aipwc/v1/openui/tools/${encodeURIComponent(name)}`;
}

/**
 * Pure: a tool request's body: the tool's args, with the conversation's
 * session and visitor ids when the page gives them.
 *
 * @param args    The tool's args.
 * @param context The conversation, if any.
 */
export function toolBody(
  args: Record<string, unknown>,
  context: ToolContext | undefined,
): Record<string, unknown> {
  return {
    args,
    ...(context?.sessionId ? { session_id: context.sessionId } : {}),
    ...(context?.userId ? { user_id: context.userId } : {}),
  };
}

/**
 * The tool provider for OpenUI's renderer (`Renderer.toolProvider`): one
 * function per data tool, each posting `{ args, session_id, user_id }` to the
 * service and resolving with the `result` it sends back. The ids let the
 * service fill a card for this conversation. A failed request rejects, so
 * the renderer reports the query as failed and can retry it.
 *
 * @param serviceUrl The service's base URL.
 * @param context    The conversation's session and visitor ids, if any.
 * @param fetcher    The fetch to use; the global one by default.
 */
export function arteeToolProvider(
  serviceUrl: string,
  context?: ToolContext,
  fetcher: ToolFetch = globalThis.fetch,
): ArteeToolProvider {
  const call = (name: ToolName) => async (args: Record<string, unknown>) => {
    const response = await fetcher(toolUrl(serviceUrl, name), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(toolBody(args, context)),
    });
    if (!response.ok) {
      throw new Error(`The ${name} tool failed with status ${response.status}.`);
    }
    const body: unknown = await response.json();
    if (typeof body !== 'object' || body === null || !('result' in body)) {
      throw new Error(`The ${name} tool sent no result.`);
    }
    return body.result;
  };
  const entries = TOOL_NAMES.map((name) => [name, call(name)] as const);
  return Object.fromEntries(entries) as ArteeToolProvider;
}
