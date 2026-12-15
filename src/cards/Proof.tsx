import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronRight,
  FileText,
  Mail,
  Newspaper,
  type LucideIcon,
} from 'lucide-react';

import { Framed } from '@/cards/Frame';
import { DataCard, Link, list } from '@/cards/shared';
import { initials, readingMeta } from '@/cards/text';
import type { PropsOf } from '@/core/specs';

const READING_ICONS: Record<string, LucideIcon> = {
  Handbook: BookOpen,
  Article: Newspaper,
  Newsletter: Mail,
  'Case study': Briefcase,
};

/**
 * A client's own words, with their name, role or company, and the way to
 * their case study when there is one; a skeleton while its Query loads.
 *
 * @param props      The card.
 * @param props.card The quote, from its Query.
 */
export function Quote({ card }: { card: PropsOf<'Quote'> }) {
  const quote = card.data;
  return (
    <DataCard kind="quote" empty={!quote?.text}>
      {() =>
        quote && (
          <Framed kind="quote">
            <figure className="artee-quote">
              <blockquote>{quote.text}</blockquote>
              <figcaption className="artee-quote__who">
                <span className="artee-quote__face" aria-hidden="true">
                  {initials(quote.name ?? '')}
                </span>
                <span>
                  <b>{quote.name}</b>
                  {quote.role}
                </span>
                {quote.url && (
                  <Link className="artee-case__link artee-quote__link" href={quote.url}>
                    Read the case study
                    <ArrowRight className="artee-icon artee-icon--xs" aria-hidden="true" />
                  </Link>
                )}
              </figcaption>
            </figure>
          </Framed>
        )
      }
    </DataCard>
  );
}

/**
 * Two to four pages to read next, each with its type and reading time; a
 * skeleton while its Query loads.
 *
 * @param props      The card.
 * @param props.card The reading list, from its Query.
 */
export function Reading({ card }: { card: PropsOf<'Reading'> }) {
  const items = list(card.data?.items);
  const title = card.data?.title;
  return (
    <DataCard kind="reading" empty={items.length === 0}>
      {() => (
        <Framed kind="reading" title={title}>
          <ul className="artee-reads" aria-label={title ?? 'Read next'}>
            {items.map((item, index) => {
              const Icon = READING_ICONS[item.type] ?? FileText;
              return (
                <li key={index}>
                  <Link className="artee-read" href={item.url}>
                    <span className="artee-read__icon" aria-hidden="true">
                      <Icon className="artee-icon artee-icon--md" />
                    </span>
                    <span className="artee-read__text">
                      <b>{item.title}</b>
                      <span className="artee-read__meta">{readingMeta(item)}</span>
                    </span>
                    <ChevronRight className="artee-read__go" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Framed>
      )}
    </DataCard>
  );
}
