import { Renderer, useRendererQuery, type OpenUIError } from '@openuidev/react-lang';
import { useMemo, useRef, type CSSProperties, type MouseEvent } from 'react';

import { readAction, type ArteeAction } from '@/actions';
import { ArteeCardsProvider, type ArteeCardsContextValue } from '@/context';
import { cardsToOpenUI, type WireCard } from '@/core/serialize';
import { arteeLibrary } from '@/library';
import { QUERY_TIMEOUT, QueryDeadlines } from '@/reveal';
import { RevealProvider, type RevealOptions } from '@/sequence';
import { ActionSourceProvider } from '@/source';

export interface ArteeCardsProps extends ArteeCardsContextValue, RevealOptions {
  program?: string | null | undefined;
  cards?: readonly WireCard[] | undefined;
  streaming?: boolean | undefined;
  onAction: (action: ArteeAction, source: HTMLElement | null) => void;
  toolProvider?: Record<string, (args: Record<string, unknown>) => Promise<unknown>> | undefined;
  onError?: ((errors: OpenUIError[]) => void) | undefined;
  onStateUpdate?: ((state: Record<string, unknown>) => void) | undefined;
  initialState?: Record<string, unknown> | undefined;
  queryTimeout?: number | undefined;
}

const SHOWN: CSSProperties = { opacity: 1 };

/**
 * The reply's content in OpenUI's content slot, never dimmed while queries
 * load: each data card shows its own loading state instead, and the cards
 * after one still loading wait with it. OpenUI's loading status is kept for
 * screen readers. The content slot hides the reply while a query has failed,
 * so then the default content draws it, where the failed card offers its
 * retry beside the others.
 *
 * @param props         How long a query may hold the cards after it.
 * @param props.timeout The wait, in milliseconds.
 */
function ReplyContent({ timeout }: { timeout: number }) {
  const { errors } = useRendererQuery();
  return (
    <QueryDeadlines timeout={timeout}>
      <Renderer.QueryLoading />
      {errors.length > 0 ? <Renderer.DefaultContent /> : <Renderer.Content style={SHOWN} />}
    </QueryDeadlines>
  );
}

/**
 * A reply drawn by OpenUI's renderer: its OpenUI Lang program as the model
 * writes it (streaming or final), or, for a reply stored before programs, its
 * render-shape cards turned into one. Data cards load through the tool
 * provider; each shows its own query's loading and failure from OpenUI's data
 * sources, with OpenUI's retry, while the rest of the reply stays in full
 * view. Cards show in reading order: those after a card still loading show
 * once its data is in, it failed, or `queryTimeout` passed; with a `pace`,
 * one at a time that many milliseconds apart, `onShown` hearing once the
 * last is on screen, and with `shown`, all at once and none rising. Everything
 * renders inside the `.artee-cards` scope that carries the tokens. What a
 * card does comes back as an ArTee action (only links in a read-only chat)
 * with the element it left from (the button pressed, or the card picked from
 * with a number key), and what only the page knows reaches the cards through
 * context.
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
  queryTimeout = QUERY_TIMEOUT,
  pace,
  shown,
  onShown,
  ...page
}: ArteeCardsProps) {
  const source = useRef<HTMLElement | null>(null);
  const response = useMemo(() => {
    if (typeof program === 'string' && program.trim() !== '') {
      return program;
    }
    return cards !== undefined && cards.length > 0 ? cardsToOpenUI(cards) : null;
  }, [program, cards]);
  if (response === null) {
    return null;
  }
  const root = `artee-cards artee-cards--root${shown === true ? ' artee-cards--shown' : ''}`;
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    source.current = target instanceof Element ? target.closest<HTMLElement>('button, a') : null;
  };
  return (
    <ArteeCardsProvider {...page}>
      <RevealProvider options={{ pace, shown, onShown }} streaming={streaming}>
        <ActionSourceProvider source={source}>
          <div className={root} onClickCapture={onClickCapture}>
            <Renderer.Root
              response={response}
              library={arteeLibrary}
              isStreaming={streaming}
              toolProvider={toolProvider ?? null}
              publishObservability={false}
              queryLoader={
                <span className="artee-visually-hidden" role="status">
                  Loading cards
                </span>
              }
              onAction={(event) => {
                const action = readAction(event);
                const from = source.current;
                source.current = null;
                if (action !== null && (page.readOnly !== true || action.type === 'open')) {
                  onAction(action, from);
                }
              }}
              {...(onError !== undefined ? { onError } : {})}
              {...(onStateUpdate !== undefined ? { onStateUpdate } : {})}
              {...(initialState !== undefined ? { initialState } : {})}
            >
              <ReplyContent timeout={queryTimeout} />
            </Renderer.Root>
          </div>
        </ActionSourceProvider>
      </RevealProvider>
    </ArteeCardsProvider>
  );
}
