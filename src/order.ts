export interface ReadingOrder {
  cards: string[];
  nodes: Map<string, unknown>;
  starts: Map<string, number>;
}

const LAYOUTS = new Set(['Reply', 'Stack', 'Row', 'Section', 'Tabs', 'Grid']);

const MAX_DEPTH = 32;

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
 * Pure: whether two reading orders list the same cards and layouts in the
 * same places.
 *
 * @param a One order.
 * @param b The other.
 */
export function sameOrder(a: ReadingOrder, b: ReadingOrder): boolean {
  const places = (order: ReadingOrder) =>
    `${order.cards.join('\n')}|${[...order.starts].map(([key, at]) => `${key}:${at}`).join('\n')}`;
  return places(a) === places(b);
}

/**
 * Pure: where a card or layout stands in the order: a card at its own place,
 * a layout at its first card's; undefined for a key the order does not know.
 *
 * @param order The order.
 * @param key   The key.
 */
export function placeOf(order: ReadingOrder, key: string): number | undefined {
  return order.nodes.has(key) ? order.cards.indexOf(key) : order.starts.get(key);
}
