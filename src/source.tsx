import { createContext, useCallback, useContext, type ReactNode } from 'react';

type SourceRef = { current: HTMLElement | null };

const Source = createContext<SourceRef>({ current: null });

/**
 * Holds the element the next card action leaves from, for the cards under it.
 *
 * @param props          The holder and the cards.
 * @param props.source   Where the element is kept.
 * @param props.children The cards.
 */
export function ActionSourceProvider({
  source,
  children,
}: {
  source: SourceRef;
  children: ReactNode;
}) {
  return <Source.Provider value={source}>{children}</Source.Provider>;
}

/**
 * Marks the element the next card action leaves from: the option tapped, or
 * the card itself when the visitor picked with a key.
 */
export function useMarkSource(): (element: HTMLElement | null) => void {
  const source = useContext(Source);
  return useCallback(
    (element: HTMLElement | null) => {
      source.current = element;
    },
    [source],
  );
}
