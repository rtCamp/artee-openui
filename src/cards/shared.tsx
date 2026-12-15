import { useIsQueryLoading, useIsStreaming } from '@openuidev/react-lang';
import type { MouseEvent, ReactNode } from 'react';

import { CardSkeleton } from '@/cards/Standalone';
import { useCardActions } from '@/context';

/**
 * Pure: a list that may still be streaming in, or missing, as an array.
 *
 * @param value The list, if any.
 */
export function list<T>(value: readonly T[] | null | undefined): readonly T[] {
  return Array.isArray(value) ? value : [];
}

/**
 * A link in a card. A plain click goes through OpenUI's open-URL action, so
 * the page decides how to open it; a modified click opens it as a browser
 * link does.
 *
 * @param props           The link's address, class and content.
 * @param props.href      The address.
 * @param props.className The link's classes.
 * @param props.label     The accessible name, when the content is an icon.
 * @param props.children  The content.
 */
export function Link({
  href,
  className,
  label,
  children,
}: {
  href: string;
  className: string;
  label?: string | undefined;
  children: ReactNode;
}) {
  const { open } = useCardActions();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    open(href);
  };
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      {...(label !== undefined ? { 'aria-label': label } : {})}
    >
      {children}
    </a>
  );
}

/**
 * Whether a data card with nothing to draw yet is waiting for its data: a
 * Query is loading or the reply is still streaming.
 *
 * @param empty Whether the card has nothing to draw yet.
 */
export function useWaiting(empty: boolean): boolean {
  const loading = useIsQueryLoading();
  const streaming = useIsStreaming();
  return empty && (loading || streaming);
}

/**
 * A data card's content once its data is in, its skeleton while its Query
 * loads, and nothing when the data came back empty.
 *
 * @param props          The card's kind, whether it is empty, and its content.
 * @param props.kind     The card's kind.
 * @param props.empty    Whether its data has nothing to draw.
 * @param props.children Draws the card once its data is in.
 */
export function DataCard({
  kind,
  empty,
  children,
}: {
  kind: string;
  empty: boolean;
  children: () => ReactNode;
}) {
  const waiting = useWaiting(empty);
  if (waiting) {
    return <CardSkeleton kind={kind} />;
  }
  return empty ? null : <>{children()}</>;
}
