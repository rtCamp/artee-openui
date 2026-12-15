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
import { initials, readingMeta } from '@/cards/text';
import type { CardProps } from '@/schemas';

const READING_ICONS: Record<string, LucideIcon> = {
  Handbook: BookOpen,
  Article: Newspaper,
  Newsletter: Mail,
  'Case study': Briefcase,
};

/**
 * A client's own words, with their name, role or company, and the way to
 * their case study when there is one.
 *
 * @param props      The card.
 * @param props.card The quote.
 */
export function Quote({ card }: { card: CardProps<'quote'> }) {
  return (
    <Framed kind="quote">
      <figure className="aipwc-quote">
        <blockquote>{card.text}</blockquote>
        <figcaption className="aipwc-quote__who">
          <span className="aipwc-quote__face" aria-hidden="true">
            {initials(card.name)}
          </span>
          <span>
            <b>{card.name}</b>
            {card.role}
          </span>
          {card.url !== '' && (
            <a
              className="aipwc-case__link aipwc-quote__link"
              href={card.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Read the case study
              <ArrowRight className="aipwc-icon aipwc-icon--xs" aria-hidden="true" />
            </a>
          )}
        </figcaption>
      </figure>
    </Framed>
  );
}

/**
 * Two to four pages to read next, each with its type and reading time,
 * opening in a new tab.
 *
 * @param props      The card.
 * @param props.card The reading list.
 */
export function Reading({ card }: { card: CardProps<'reading'> }) {
  return (
    <Framed kind="reading" title={card.title}>
      <ul className="aipwc-reads" aria-label={card.title ?? 'Read next'}>
        {card.items.map((item) => {
          const Icon = READING_ICONS[item.type] ?? FileText;
          return (
            <li key={item.url}>
              <a className="aipwc-read" href={item.url} target="_blank" rel="noopener noreferrer">
                <span className="aipwc-read__icon" aria-hidden="true">
                  <Icon className="aipwc-icon aipwc-icon--md" />
                </span>
                <span className="aipwc-read__text">
                  <b>{item.title}</b>
                  <span className="aipwc-read__meta">{readingMeta(item)}</span>
                </span>
                <ChevronRight className="aipwc-read__go" aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </Framed>
  );
}
