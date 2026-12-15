import { Renderer } from '@openuidev/react-lang';
import { useMemo } from 'react';

import { readAction, type ArteeAction } from './actions.js';
import { ArteeCardsProvider, type ArteeCardsContextValue } from './context.js';
import { arteeLibrary } from './library.js';
import type { WireCard } from './schemas.js';
import { cardsToOpenUI } from './serialize.js';

export interface ArteeCardsProps extends ArteeCardsContextValue {
  cards: readonly WireCard[];
  onAction: (action: ArteeAction) => void;
  streaming?: boolean | undefined;
}

/**
 * A reply's cards drawn by the OpenUI renderer: the cards become an OpenUI
 * Lang program, the renderer draws each with its ArTee component, and what a
 * card sends comes back as an ArTee action. What only the page knows (each
 * question's state, the mascot, the team, the handoff form) reaches the cards
 * through context.
 *
 * @param props The cards, the action handler, whether the reply streams, and the page's state.
 */
export function ArteeCards({ cards, onAction, streaming = false, ...page }: ArteeCardsProps) {
  const response = useMemo(() => (cards.length > 0 ? cardsToOpenUI(cards) : null), [cards]);
  if (response === null) {
    return null;
  }
  return (
    <ArteeCardsProvider {...page}>
      <Renderer
        response={response}
        library={arteeLibrary}
        isStreaming={streaming}
        onAction={(event) => {
          const action = readAction(event);
          if (action !== null) {
            onAction(action);
          }
        }}
      />
    </ArteeCardsProvider>
  );
}
