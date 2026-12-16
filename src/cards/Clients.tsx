import { useStateField } from '@openuidev/react-lang';
import { useEffect, useMemo } from 'react';

import { Framed } from '@/cards/Frame';
import { DataCard, Link, list } from '@/cards/shared';
import { useArteeCards, useCardKey } from '@/context';
import type { PropsOf } from '@/core/specs';

type ClientItem = NonNullable<PropsOf<'Clients'>['data']>['items'][number];

const SHOWN = 12;
const FILTER_MIN = 6;
const FILTERS = 4;

/**
 * Pure: the industries worth a filter: those with two or more clients on the
 * wall, the biggest first, at most four.
 *
 * @param items The clients on the wall.
 */
export function industryFilters(items: readonly ClientItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.industry) {
      counts.set(item.industry, (counts.get(item.industry) ?? 0) + 1);
    }
  }
  return [...counts]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, FILTERS)
    .map(([industry]) => industry);
}

const FILLER = new Set(['and', 'the', 'for', 'of']);

/**
 * Pure: the words of an industry name worth matching on, lower case.
 *
 * @param name The industry's name.
 */
function industryWords(name: string): string[] {
  return name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !FILLER.has(word));
}

/**
 * Pure: the clients of the industry picked: those named exactly, else those
 * whose industry shares a word with it ("media and publishing" finds
 * "Publication and Media"), else every client, as the wall's data was
 * already chosen for that industry.
 *
 * @param items  The wall's clients.
 * @param picked The industry picked, '' for none.
 */
export function byIndustry(items: readonly ClientItem[], picked: string): ClientItem[] {
  if (picked === '') {
    return [...items];
  }
  const exact = items.filter((item) => item.industry === picked);
  if (exact.length > 0) {
    return exact;
  }
  const wanted = new Set(industryWords(picked));
  const loose = items.filter((item) =>
    industryWords(item.industry ?? '').some((word) => wanted.has(word)),
  );
  return loose.length > 0 ? loose : [...items];
}

/**
 * Pure: the industries and size of a whole wall as the card's state keeps
 * them, or null when it keeps none.
 *
 * @param value The stored value.
 */
export function storedWall(value: unknown): { industries: string[]; total: number } | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const industries = 'industries' in value ? value.industries : null;
  const total = 'total' in value ? value.total : null;
  return Array.isArray(industries) && typeof total === 'number'
    ? { industries: industries.map(String), total }
    : null;
}

/**
 * The clients we have worked with, each a link to its case study, drawn as
 * its logo when the page has one (`logo`, by the client's name; the logo
 * carries the name for screen readers) and as its name otherwise, with an
 * industry filter once the wall is long enough to need one. The filter and
 * "show all" live in OpenUI's state: a `$binding` the program passes as the
 * industry (a Query reading it then fetches only that industry), or the
 * card's own field. The filter's industries come from the whole wall, kept
 * in the card's state, so picking one still offers "All" and the others.
 *
 * @param props      The card.
 * @param props.card The client wall, from its Query.
 */
export function Clients({ card }: { card: PropsOf<'Clients'> }) {
  const key = useCardKey();
  const { logo } = useArteeCards();
  const industry = useStateField(`${key}.industry`, card.industry);
  const all = useStateField(`${key}.all`, false);
  const wall = useStateField<unknown>(`${key}.wall`);
  const items = list(card.data?.items);
  const picked = typeof industry.value === 'string' ? industry.value : '';
  const kept = storedWall(wall.value);
  const whole = useMemo(
    () =>
      picked === '' && items.length > 0
        ? { industries: industryFilters(items), total: items.length }
        : null,
    [picked, items],
  );
  const shown = whole ?? kept ?? { industries: industryFilters(items), total: items.length };
  useEffect(() => {
    if (whole !== null && JSON.stringify(whole) !== JSON.stringify(storedWall(wall.value))) {
      wall.setValue(whole);
    }
  }, [whole, wall]);
  const industries = shown.industries;
  const filtering = shown.total >= FILTER_MIN && industries.length > 1;
  const matching = byIndustry(items, picked);
  const visible = all.value === true || picked !== '' ? matching : matching.slice(0, SHOWN);

  return (
    <DataCard kind="clients" empty={items.length === 0}>
      {() => (
        <Framed kind="clients" title={card.data?.title ?? 'Some of our clients'}>
          {filtering && (
            <div className="artee-clients__filter" role="group" aria-label="Filter by industry">
              {['', ...industries].map((name) => (
                <button
                  key={name === '' ? 'all' : name}
                  type="button"
                  className="artee-choice-chip artee-choice-chip--sm"
                  aria-pressed={picked === name}
                  onClick={() => industry.setValue(name)}
                >
                  {name === '' ? 'All' : name}
                </button>
              ))}
            </div>
          )}
          <ul className="artee-clients">
            {visible.map((item, index) => {
              const src = logo?.(item.name);
              const face =
                src !== undefined && src !== '' ? (
                  <img
                    className="artee-client__logo"
                    src={src}
                    alt={item.name}
                    title={item.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  item.name
                );
              return (
                <li key={index} className="artee-clients__item">
                  {item.url ? (
                    <Link className="artee-client" href={item.url}>
                      {face}
                    </Link>
                  ) : (
                    <span className="artee-client">{face}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {visible.length < matching.length && (
            <button
              type="button"
              className="artee-clients__more"
              onClick={() => all.setValue(true)}
            >
              {`Show all ${matching.length}`}
            </button>
          )}
        </Framed>
      )}
    </DataCard>
  );
}
