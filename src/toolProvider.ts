import { TOOL_NAMES, type ToolName } from '@/core/tools';

export type ToolFetch = (url: string, init: RequestInit) => Promise<Response>;

export type ArteeToolProvider = Record<
  ToolName,
  (args: Record<string, unknown>) => Promise<unknown>
>;

export interface ToolContext {
  sessionId?: string | undefined;
  userId?: string | undefined;
  path?: string | undefined;
}

export const TOOLS_PATH = 'aipwc/v1/openui/tools/';

/**
 * Pure: a tool's endpoint: the base URL, then the tools' path (the default
 * one unless the caller names another), then the tool's name.
 *
 * @param baseUrl The service's base URL.
 * @param name    The tool's name.
 * @param path    The tools' path under the base URL.
 */
export function toolUrl(baseUrl: string, name: string, path: string = TOOLS_PATH): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const tools = path.replace(/^\/+/, '');
  const folder = tools === '' || tools.endsWith('/') ? tools : `${tools}/`;
  return `${base}${folder}${encodeURIComponent(name)}`;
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
 * function per data tool, each posting `{ args, session_id, user_id }` to
 * `{baseUrl}{path}{name}` and resolving with the `result` it sends back. The
 * ids let the service fill a card for this conversation. A call with the
 * same args reuses the answer, so a card drawn again (its reply settling,
 * say) does not fetch twice; a failed request rejects and is forgotten, so
 * the renderer reports the query as failed and a retry fetches again.
 *
 * @param baseUrl The service's base URL.
 * @param context The conversation's session and visitor ids, and the tools' path, if any.
 * @param fetcher The fetch to use; the global one by default.
 */
export function arteeToolProvider(
  baseUrl: string,
  context?: ToolContext,
  fetcher: ToolFetch = globalThis.fetch,
): ArteeToolProvider {
  const answers = new Map<string, Promise<unknown>>();
  const fetchTool = async (name: ToolName, args: Record<string, unknown>) => {
    const response = await fetcher(toolUrl(baseUrl, name, context?.path), {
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
  const call = (name: ToolName) => (args: Record<string, unknown>) => {
    const key = `${name} ${JSON.stringify(args)}`;
    const known = answers.get(key);
    if (known !== undefined) {
      return known;
    }
    const answer = fetchTool(name, args);
    answers.set(key, answer);
    answer.catch(() => answers.delete(key));
    return answer;
  };
  const entries = TOOL_NAMES.map((name) => [name, call(name)] as const);
  return Object.fromEntries(entries) as ArteeToolProvider;
}
