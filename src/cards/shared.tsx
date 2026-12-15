import { Renderer, useDataSources, useRendererQuery } from '@openuidev/react-lang';
import type { MouseEvent, ReactNode } from 'react';

import { safeUrl } from '@/actions';
import { CardSkeleton } from '@/cards/Standalone';
import { useCardActions, useCardKey } from '@/context';

/**
 * Pure: a list that may still be streaming in, or missing, as an array.
 *
 * @param value The list, if any.
 */
export function list<T>(value: readonly T[] | null | undefined): readonly T[] {
  return Array.isArray(value) ? value : [];
}

/**
 * A link in a card, to a web address only. A plain click goes through
 * OpenUI's open-URL action, so the page decides how to open it; a modified
 * click opens it as a browser link does. Any other address shows as text.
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
  const url = safeUrl(href);
  if (url === null) {
    return <span className={className}>{children}</span>;
  }
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    open(url);
  };
  return (
    <a
      className={className}
      href={url}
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
 * The state of the card being drawn's own queries, from OpenUI's data
 * sources: waiting while any of them has not run yet or is loading (the
 * reply still streaming included), failed when any of them failed. A card
 * written with its data in the program has no queries and never waits.
 */
export function useCardData(): { waiting: boolean; failed: boolean } {
  const key = useCardKey();
  const sources = useDataSources();
  const { errors } = useRendererQuery();
  const queries = sources?.components[key]?.queries ?? [];
  if (queries.length === 0) {
    return { waiting: false, failed: false };
  }
  const failed = errors.some(
    (error) => error.statementId !== undefined && queries.includes(error.statementId),
  );
  const waiting =
    !failed &&
    queries.some((name) => {
      const query = sources?.queries[name];
      return query === undefined || query.toolName === undefined || query.loading;
    });
  return { waiting, failed };
}

/**
 * A data card's content once its own query is in; its skeleton while that
 * query has not run or is loading; a notice with OpenUI's retry when it
 * failed; nothing when its data came back empty.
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
  const { waiting, failed } = useCardData();
  if (failed) {
    return (
      <div className="aipwc-error artee-query-error" role="alert" data-kind={kind}>
        <span>This card did not load.</span>
        <Renderer.Retry className="aipwc-link-button">Try again</Renderer.Retry>
      </div>
    );
  }
  if (waiting) {
    return <CardSkeleton kind={kind} />;
  }
  return empty ? null : <>{children()}</>;
}
