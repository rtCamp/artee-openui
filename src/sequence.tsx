import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useNodeWaits } from '@/reveal';

export interface RevealOptions {
  pace?: number | undefined;
  shown?: boolean | undefined;
  onShown?: (() => void) | undefined;
}

export interface ReadingOrder {
  cards: string[];
  nodes: Map<string, unknown>;
  starts: Map<string, number>;
}

const LAYOUTS = new Set(['Reply', 'Stack', 'Row', 'Section', 'Tabs']);

const MAX_DEPTH = 32;

const Options = createContext<RevealOptions & { streaming: boolean }>({ streaming: false });

const Count = createContext<{ order: ReadingOrder; count: number } | null>(null);

/**
 * Pure: an element node's key in the program, the one its card is drawn
 * under: its statement, else its component id.
 *
 * @param node The element node.
 */
function nodeKey(node: Record<string, unknown>): string | null {
  const id = node['statementId'] ?? node['componentId'];
  return typeof id === 'string' ? id : null;
}

/**
 * Walks a drawn value in reading order, collecting its cards and where each
 * layout's first card is.
 *
 * @param value The value: a card, a layout, a list or plain data.
 * @param order What is collected so far.
 * @param depth How deep the walk is.
 */
function walk(value: unknown, order: ReadingOrder, depth: number): void {
  if (depth > MAX_DEPTH || typeof value !== 'object' || value === null) {
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item: unknown) => walk(item, order, depth + 1));
    return;
  }
  const node: Record<string, unknown> = { ...value };
  if (node['type'] !== 'element') {
    Object.values(node).forEach((item) => walk(item, order, depth + 1));
    return;
  }
  const key = nodeKey(node);
  const props: unknown = node['props'];
  if (!LAYOUTS.has(String(node['typeName']))) {
    if (key !== null && !order.nodes.has(key)) {
      order.cards.push(key);
      order.nodes.set(key, node);
    }
    return;
  }
  if (key !== null) {
    order.starts.set(key, order.cards.length);
  }
  if (node['typeName'] === 'Tabs' && typeof props === 'object' && props !== null) {
    const tabs: unknown = 'tabs' in props ? props.tabs : null;
    walk(Array.isArray(tabs) ? tabs[0] : null, order, depth + 1);
    return;
  }
  walk(props, order, depth + 1);
}

/**
 * Pure: a reply's cards in reading order, by key, with each card's node and
 * the place of each layout's first card. Layouts are not cards: they show
 * with their first card. Of a set of tabs, only the first tab's cards are
 * in the order; the others show when opened.
 *
 * @param nodes The reply's children.
 */
export function readingOrder(nodes: unknown): ReadingOrder {
  const order: ReadingOrder = { cards: [], nodes: new Map(), starts: new Map() };
  walk(nodes, order, 0);
  return order;
}

/**
 * Gives the cards under it how the page wants them revealed: one at a time
 * `pace` milliseconds apart, all at once and still when they were `shown`
 * already, and who to tell once the last one is on screen, with whether the
 * page still streams the reply.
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
  const { pace, shown, onShown } = options;
  const value = useMemo(
    () => ({ pace, shown, onShown, streaming }),
    [pace, shown, onShown, streaming],
  );
  return <Options.Provider value={value}>{children}</Options.Provider>;
}

/**
 * Reveals a reply's cards one at a time in reading order, when the page
 * gives a pace: the first at once, each next one `pace` milliseconds after
 * the one before, and never while the one before still waits for its data.
 * Cards streamed in later join the order; a card once shown stays. Without
 * a pace, or when the cards were shown already, every card shows at once.
 * Once the reply has stopped streaming and its last card has been on screen
 * for the pace, the page hears of it, once.
 *
 * @param props          The reply's children and the cards' tree.
 * @param props.nodes    The reply's children.
 * @param props.children The cards' tree.
 */
export function Sequence({ nodes, children }: { nodes: unknown; children: ReactNode }) {
  const { pace = 0, shown, onShown, streaming } = useContext(Options);
  const waits = useNodeWaits();
  const order = useMemo(() => readingOrder(nodes), [nodes]);
  const paced = pace > 0 && shown !== true;
  const [count, setCount] = useState(0);
  const told = useRef(false);
  const total = order.cards.length;
  const last = order.cards[count - 1];
  const holding = last !== undefined && waits(order.nodes.get(last));

  useEffect(() => {
    if (!paced || count >= total || holding) {
      return undefined;
    }
    const timer = setTimeout(() => setCount((before) => before + 1), count === 0 ? 0 : pace);
    return () => clearTimeout(timer);
  }, [paced, pace, count, total, holding]);

  const done = !streaming && (!paced || count >= total) && !holding;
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

  const value = useMemo(
    () => ({ order, count: paced ? count : Number.POSITIVE_INFINITY }),
    [order, paced, count],
  );
  return <Count.Provider value={value}>{children}</Count.Provider>;
}

/**
 * Whether the card or layout under this key shows yet: a card once its turn
 * in the reading order has come, a layout with its first card. A key the
 * order does not know (a closed tab's card, a button in a row) shows.
 *
 * @param key The card's key.
 */
export function useRevealed(key: string): boolean {
  const sequence = useContext(Count);
  if (sequence === null) {
    return true;
  }
  const { order, count } = sequence;
  const at = order.nodes.has(key) ? order.cards.indexOf(key) : order.starts.get(key);
  return at === undefined || at < count;
}
