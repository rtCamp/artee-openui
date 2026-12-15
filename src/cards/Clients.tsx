import { useStateField } from '@openuidev/react-lang';

import { Framed } from '@/cards/Frame';
import { DataCard, Link, list } from '@/cards/shared';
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

/**
 * The clients we have worked with, each a link to its case study, with an
 * industry filter once the wall is long enough to need one. The filter and
 * "show all" live in OpenUI's state: a `$binding` the program passes as the
 * industry, or the card's own field.
 *
 * @param props      The card and where its state lives.
 * @param props.card The client wall, from its Query.
 * @param props.at   The statement that holds the card, naming its state.
 */
export function Clients({ card, at }: { card: PropsOf<'Clients'>; at: string }) {
  const industry = useStateField(`${at}.industry`, card.industry);
  const all = useStateField(`${at}.all`, false);
  const items = list(card.data?.items);
  const picked = typeof industry.value === 'string' ? industry.value : '';
  const industries = industryFilters(items);
  const filtering = items.length >= FILTER_MIN && industries.length > 1;
  const matching = picked === '' ? items : items.filter((item) => item.industry === picked);
  const visible = all.value === true || picked !== '' ? matching : matching.slice(0, SHOWN);

  return (
    <DataCard kind="clients" empty={items.length === 0}>
      {() => (
        <Framed kind="clients" title={card.data?.title ?? 'Some of our clients'}>
          {filtering && (
            <div className="aipwc-clients__filter" role="group" aria-label="Filter by industry">
              {['', ...industries].map((name) => (
                <button
                  key={name === '' ? 'all' : name}
                  type="button"
                  className="aipwc-choice-chip aipwc-choice-chip--sm"
                  aria-pressed={picked === name}
                  onClick={() => industry.setValue(name)}
                >
                  {name === '' ? 'All' : name}
                </button>
              ))}
            </div>
          )}
          <ul className="aipwc-clients">
            {visible.map((item, index) => (
              <li key={index} className="aipwc-clients__item">
                {item.url ? (
                  <Link className="aipwc-client" href={item.url}>
                    {item.name}
                  </Link>
                ) : (
                  <span className="aipwc-client">{item.name}</span>
                )}
              </li>
            ))}
          </ul>
          {visible.length < matching.length && (
            <button
              type="button"
              className="aipwc-clients__more"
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
