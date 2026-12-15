import { useState } from 'react';

import type { CardProps } from '../schemas.js';
import { Framed } from './Frame.js';

const SHOWN = 12;
const FILTER_MIN = 6;
const FILTERS = 4;

/**
 * Pure: the industries worth a filter: those with two or more clients on the
 * wall, the biggest first, at most four.
 *
 * @param card The client wall.
 */
export function industryFilters(card: CardProps<'clients'>): string[] {
  const counts = new Map<string, number>();
  for (const item of card.items) {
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
 * industry filter once the wall is long enough to need one.
 *
 * @param props      The card.
 * @param props.card The client wall.
 */
export function Clients({ card }: { card: CardProps<'clients'> }) {
  const [industry, setIndustry] = useState('');
  const [all, setAll] = useState(false);
  const industries = industryFilters(card);
  const filtering = card.items.length >= FILTER_MIN && industries.length > 1;
  const matching =
    industry === '' ? card.items : card.items.filter((item) => item.industry === industry);
  const visible = all || industry !== '' ? matching : matching.slice(0, SHOWN);

  return (
    <Framed kind="clients" title={card.title ?? 'Some of our clients'}>
      {filtering && (
        <div className="aipwc-clients__filter" role="group" aria-label="Filter by industry">
          {['', ...industries].map((name) => (
            <button
              key={name === '' ? 'all' : name}
              type="button"
              className="aipwc-choice-chip aipwc-choice-chip--sm"
              aria-pressed={industry === name}
              onClick={() => setIndustry(name)}
            >
              {name === '' ? 'All' : name}
            </button>
          ))}
        </div>
      )}
      <ul className="aipwc-clients">
        {visible.map((item) => (
          <li key={item.name} className="aipwc-clients__item">
            {item.url ? (
              <a className="aipwc-client" href={item.url} target="_blank" rel="noopener noreferrer">
                {item.name}
              </a>
            ) : (
              <span className="aipwc-client">{item.name}</span>
            )}
          </li>
        ))}
      </ul>
      {visible.length < matching.length && (
        <button type="button" className="aipwc-clients__more" onClick={() => setAll(true)}>
          {`Show all ${matching.length}`}
        </button>
      )}
    </Framed>
  );
}
