import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { placeOf, readingOrder, sameOrder, type ReadingOrder } from '@/order';
import { useNodeWaits } from '@/reveal';

export interface RevealOptions {
  pace?: number | undefined;
  shown?: boolean | undefined;
  onShown?: (() => void) | undefined;
}

interface Report {
  order: ReadingOrder;
  holding: boolean;
}

interface Clock {
  paced: boolean;
  order: ReadingOrder | null;
  count: number;
  report: (next: Report) => void;
}

const Reveal = createContext<Clock | null>(null);

/**
 * Keeps the reveal's clock for the cards under it, above OpenUI's renderer so
 * it outlives any redraw of the reply: with a `pace`, the first card shows at
 * once and each next one `pace` milliseconds after the one before, never
 * while the one before still waits for its data; with no pace, or when the
 * cards were `shown` already, every card shows at once. Once the page has
 * stopped streaming the reply and its last card has been on screen for the
 * pace, `onShown` is called, once.
 *
 * @param props           The options, the stream and the cards.
 * @param props.options   The options.
 * @param props.streaming Whether the page still streams the reply.
 * @param props.children  The cards.
 */
export function RevealProvider({
  options,
  streaming,
  children,
}: {
  options: RevealOptions;
  streaming: boolean;
  children: ReactNode;
}) {
  const { pace = 0, shown, onShown } = options;
  const paced = pace > 0 && shown !== true;
  const [state, setState] = useState<Report | null>(null);
  const [count, setCount] = useState(0);
  const holding = useRef(false);
  const told = useRef(false);
  const total = state?.order.cards.length ?? 0;

  useEffect(() => {
    holding.current = state?.holding ?? false;
  }, [state]);

  useEffect(() => {
    if (!paced || count >= total) {
      return undefined;
    }
    if (count === 0) {
      setCount(1);
      return undefined;
    }
    const timer = setInterval(() => {
      if (!holding.current) {
        setCount((before) => before + 1);
      }
    }, pace);
    return () => clearInterval(timer);
  }, [paced, pace, count, total]);

  const done = state !== null && !streaming && (!paced || count >= total) && !state.holding;
  useEffect(() => {
    if (!done || told.current || onShown === undefined) {
      return undefined;
    }
    const timer = setTimeout(
      () => {
        told.current = true;
        onShown();
      },
      paced && total > 0 ? pace : 0,
    );
    return () => clearTimeout(timer);
  }, [done, paced, pace, total, onShown]);

  const report = useCallback((next: Report) => {
    setState((before) =>
      before !== null && before.holding === next.holding && sameOrder(before.order, next.order)
        ? before
        : next,
    );
  }, []);
  const value = useMemo(
    () => ({
      paced,
      order: state?.order ?? null,
      count: paced ? count : Number.POSITIVE_INFINITY,
      report,
    }),
    [paced, state, count, report],
  );
  return <Reveal.Provider value={value}>{children}</Reveal.Provider>;
}

/**
 * Tells the reveal's clock a reply's cards in reading order, cards streamed
 * in later joining it, and whether the last card shown still waits for its
 * data.
 *
 * @param props          The reply's children and the cards' tree.
 * @param props.nodes    The reply's children.
 * @param props.children The cards' tree.
 */
export function Sequence({ nodes, children }: { nodes: unknown; children: ReactNode }) {
  const clock = useContext(Reveal);
  const waits = useNodeWaits();
  const order = useMemo(() => readingOrder(nodes), [nodes]);
  const shown = Math.min(clock?.count ?? Number.POSITIVE_INFINITY, order.cards.length);
  const last = order.cards[shown - 1];
  const holding = last !== undefined && waits(order.nodes.get(last));
  const report = clock?.report;
  useEffect(() => {
    report?.({ order, holding });
  }, [report, order, holding]);
  return <>{children}</>;
}

/**
 * Whether the card or layout under this key shows yet: a card once its turn
 * in the reading order has come, a layout with its first card, nothing of a
 * paced reply before its order is known. A key the order does not know (a
 * closed tab's card, a button in a row) shows.
 *
 * @param key The card's key.
 */
export function useRevealed(key: string): boolean {
  const clock = useContext(Reveal);
  if (clock === null || !clock.paced) {
    return true;
  }
  if (clock.order === null) {
    return false;
  }
  const at = placeOf(clock.order, key);
  return at === undefined || at < clock.count;
}
