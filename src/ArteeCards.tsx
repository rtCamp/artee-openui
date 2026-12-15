import { Renderer, type OpenUIError } from '@openuidev/react-lang';
import { useMemo } from 'react';

import { readAction, type ArteeAction } from '@/actions';
import { ArteeCardsProvider, type ArteeCardsContextValue } from '@/context';
import { cardsToOpenUI, type WireCard } from '@/core/serialize';
import { arteeLibrary } from '@/library';

export interface ArteeCardsProps extends ArteeCardsContextValue {
  program?: string | null | undefined;
  cards?: readonly WireCard[] | undefined;
  streaming?: boolean | undefined;
  onAction: (action: ArteeAction) => void;
  toolProvider?: Record<string, (args: Record<string, unknown>) => Promise<unknown>> | undefined;
  onError?: ((errors: OpenUIError[]) => void) | undefined;
  onStateUpdate?: ((state: Record<string, unknown>) => void) | undefined;
  initialState?: Record<string, unknown> | undefined;
}

/**
 * A reply drawn by OpenUI's renderer: its OpenUI Lang program as the model
 * writes it (streaming or final), or, for a reply stored before programs, its
 * render-shape cards turned into one. Data cards load through the tool
 * provider; each shows its own query's loading and failure from OpenUI's data
 * sources, with OpenUI's retry. Everything renders inside the `.artee-cards`
 * scope that carries the tokens. What a card does comes back as an ArTee
 * action (only links in a read-only chat), and what only the page knows
 * reaches the cards through context.
 *
 * @param props The program or cards, the renderer's options and the page's state.
 */
export function ArteeCards({
  program,
  cards,
  streaming = false,
  onAction,
  toolProvider,
  onError,
  onStateUpdate,
  initialState,
  ...page
}: ArteeCardsProps) {
  const response = useMemo(() => {
    if (typeof program === 'string' && program.trim() !== '') {
      return program;
    }
    return cards !== undefined && cards.length > 0 ? cardsToOpenUI(cards) : null;
  }, [program, cards]);
  if (response === null) {
    return null;
  }
  return (
    <ArteeCardsProvider {...page}>
      <div className="artee-cards artee-cards--root">
        <Renderer.Root
          response={response}
          library={arteeLibrary}
          isStreaming={streaming}
          toolProvider={toolProvider ?? null}
          publishObservability={false}
          queryLoader={
            <span className="aipwc-visually-hidden" role="status">
              Loading cards
            </span>
          }
          onAction={(event) => {
            const action = readAction(event);
            if (action !== null && (page.readOnly !== true || action.type === 'open')) {
              onAction(action);
            }
          }}
          {...(onError !== undefined ? { onError } : {})}
          {...(onStateUpdate !== undefined ? { onStateUpdate } : {})}
          {...(initialState !== undefined ? { initialState } : {})}
        >
          <Renderer.DefaultContent />
        </Renderer.Root>
      </div>
    </ArteeCardsProvider>
  );
}
