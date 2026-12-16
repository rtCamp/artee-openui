import {
  useDataSources,
  useIsStreaming,
  useRendererQuery,
  type DataSourceQuery,
  type DataSources,
} from '@openuidev/react-lang';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export const QUERY_TIMEOUT = 8000;

const MAX_DEPTH = 32;

const NONE: ReadonlySet<string> = new Set();

const Expired = createContext<ReadonlySet<string>>(NONE);

/**
 * Pure: whether a query still has to bring its data: it is not written yet,
 * has no tool yet, or is loading.
 *
 * @param query The query, if the program has it yet.
 */
export function queryPending(query: DataSourceQuery | undefined): boolean {
  return query === undefined || query.toolName === undefined || query.loading;
}

/**
 * Pure: the queries the program's cards still wait on, sorted. While the
 * reply streams, a query not written yet is not counted, so its wait starts
 * once it runs.
 *
 * @param sources   OpenUI's data sources.
 * @param streaming Whether the reply still streams.
 */
export function pendingQueries(sources: DataSources | null, streaming: boolean): string[] {
  const names = new Set(Object.values(sources?.components ?? {}).flatMap((card) => card.queries));
  return [...names]
    .filter((name) => {
      const query = sources?.queries[name];
      return queryPending(query) && !(streaming && query?.toolName === undefined);
    })
    .sort();
}

/**
 * Times every query the cards wait on: one still pending after `timeout`
 * milliseconds is given up on, so its card shows what it has and the cards
 * after it show. A query that settles is forgotten, so a later load is timed
 * afresh.
 *
 * @param props          The wait and the cards.
 * @param props.timeout  How long a query may hold the cards after it, in ms.
 * @param props.children The cards.
 */
export function QueryDeadlines({ timeout, children }: { timeout: number; children: ReactNode }) {
  const pending = pendingQueries(useDataSources(), useIsStreaming()).join('\n');
  const [expired, setExpired] = useState<ReadonlySet<string>>(NONE);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const names = new Set(pending === '' ? [] : pending.split('\n'));
    for (const [name, timer] of timers.current) {
      if (!names.has(name)) {
        clearTimeout(timer);
        timers.current.delete(name);
      }
    }
    for (const name of names) {
      if (!timers.current.has(name)) {
        const give = () => setExpired((before) => new Set([...before, name]));
        timers.current.set(name, setTimeout(give, timeout));
      }
    }
    setExpired((before) =>
      [...before].every((name) => names.has(name))
        ? before
        : new Set([...before].filter((name) => names.has(name))),
    );
  }, [pending, timeout]);

  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach((timer) => clearTimeout(timer));
      running.clear();
    };
  }, []);

  return <Expired.Provider value={expired}>{children}</Expired.Provider>;
}

/**
 * OpenUI's data sources, with checks on a card's queries: whether one of
 * them failed, and whether, none failing, one is pending and not given up on.
 */
function useQueryChecks(): {
  sources: DataSources | null;
  failed: (queries: readonly string[]) => boolean;
  waits: (queries: readonly string[]) => boolean;
} {
  const sources = useDataSources();
  const { errors } = useRendererQuery();
  const expired = useContext(Expired);
  const broken = new Set(errors.flatMap((error) => error.statementId ?? []));
  const failed = (queries: readonly string[]) => queries.some((name) => broken.has(name));
  const waits = (queries: readonly string[]) =>
    !failed(queries) &&
    queries.some((name) => !expired.has(name) && queryPending(sources?.queries[name]));
  return { sources, failed, waits };
}

/**
 * The state of a card's own queries: failed when any of them failed,
 * waiting while any other one is pending and not given up on.
 *
 * @param queries The card's queries.
 */
export function useQueriesState(queries: readonly string[]): {
  waiting: boolean;
  failed: boolean;
} {
  const { failed, waits } = useQueryChecks();
  return { waiting: waits(queries), failed: failed(queries) };
}

/**
 * Pure: whether a drawn value, or any card inside it, still waits for its
 * data: a card waits while one of its queries is pending, has not failed and
 * has not been given up on.
 *
 * @param value   A child of a layout: a card, a list, or plain data.
 * @param waits   Whether a card's queries still wait.
 * @param sources OpenUI's data sources.
 * @param depth   How deep the walk is.
 */
export function nodeWaits(
  value: unknown,
  waits: (queries: readonly string[]) => boolean,
  sources: DataSources | null,
  depth = 0,
): boolean {
  if (depth > MAX_DEPTH || typeof value !== 'object' || value === null) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item: unknown) => nodeWaits(item, waits, sources, depth + 1));
  }
  const node: Record<string, unknown> = { ...value };
  if (node['type'] === 'element') {
    const id = node['statementId'] ?? node['componentId'];
    const own = typeof id === 'string' ? (sources?.components[id]?.queries ?? []) : [];
    if (waits(own)) {
      return true;
    }
    return nodeWaits(node['props'], waits, sources, depth + 1);
  }
  return Object.values(node).some((item) => nodeWaits(item, waits, sources, depth + 1));
}

/**
 * A check of whether a drawn value, or any card inside it, still waits for
 * its data, against OpenUI's data sources as they are now.
 */
export function useNodeWaits(): (value: unknown) => boolean {
  const { sources, waits } = useQueryChecks();
  return (value) => nodeWaits(value, waits, sources);
}

/**
 * The children of a layout to draw, in reading order: each one up to the
 * first that still waits for its data, which shows its own loading state;
 * the ones after it wait with it and show once it is in, failed or given up
 * on. A child once shown stays, so a card that loads again (a filter
 * changed, a retry) never hides the cards after it.
 *
 * @param nodes The layout's children.
 */
export function useShown(nodes: readonly unknown[]): readonly unknown[] {
  const { sources, waits } = useQueryChecks();
  const reached = useRef(0);
  const first = nodes.findIndex((node) => nodeWaits(node, waits, sources));
  const count = Math.max(first < 0 ? nodes.length : first + 1, reached.current);
  useEffect(() => {
    reached.current = count;
  }, [count]);
  return nodes.slice(0, count);
}
