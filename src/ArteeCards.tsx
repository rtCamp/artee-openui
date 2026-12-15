import { Renderer } from '@openuidev/react-lang';
import { useMemo } from 'react';

import { readAction, type ArteeAction } from './actions.js';
import type { ArteeLibrary } from './library.js';
import type { WireCard } from './schemas.js';
import { cardsToOpenUI } from './serialize.js';

export interface ArteeCardsProps {
  /** The reply's cards, in order, as the service sent them. */
  cards: readonly WireCard[];
  /** The library from `createArteeLibrary()`, made once at module scope. */
  library: ArteeLibrary;
  /** What the page does when a card sends, answers or skips. */
  onAction: (action: ArteeAction) => void;
  /** Whether the reply is still streaming. */
  streaming?: boolean;
}

/**
 * A reply's cards drawn by the OpenUI renderer: the cards become an OpenUI
 * Lang program, the renderer draws each with its ArTee component, and what a
 * card sends comes back as an ArTee action.
 *
 * @param props The cards, the library, the action handler and whether the reply streams.
 */
export function ArteeCards({ cards, library, onAction, streaming = false }: ArteeCardsProps) {
  const response = useMemo(
    () => (cards.length > 0 ? cardsToOpenUI(cards, library) : null),
    [cards, library],
  );
  if (response === null) {
    return null;
  }
  return (
    <Renderer
      response={response}
      library={library}
      isStreaming={streaming}
      onAction={(event) => {
        const action = readAction(event);
        if (action !== null) {
          onAction(action);
        }
      }}
    />
  );
}
