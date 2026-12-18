import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';

import { Bare } from '@/cards/Frame';
import { DataCard, Link, list } from '@/cards/shared';
import { initials, prefersReducedMotion } from '@/cards/text';
import { useArteeCards } from '@/context';
import type { PropsOf } from '@/core/specs';

type CaseStudy = NonNullable<PropsOf<'Cases'>['data']>['items'][number];

const PAGE = 0.9;

/**
 * One case study: its featured image, or the client's initials when it has
 * none or the image does not load, then the client (unless it only repeats
 * the title), title, its metrics or else its summary, and the link. Its
 * metrics show only when every card beside it has metrics too, so the cards
 * read alike; otherwise its summary shows, and its metrics only when it has
 * no summary.
 *
 * @param props          The case study and its image.
 * @param props.item     The case study.
 * @param props.image    The featured image's address, '' for none.
 * @param props.figures  Whether every case study shown has metrics.
 * @param props.onBroken The image did not load.
 */
function CaseCard({
  item,
  image,
  figures,
  onBroken,
}: {
  item: CaseStudy;
  image: string;
  figures: boolean;
  onBroken: () => void;
}) {
  const own = list(item.metrics);
  const metrics = figures || !item.summary ? own : [];
  return (
    <li className="artee-show artee-case">
      <div className={`artee-case__face${image !== '' ? ' has-image' : ''}`}>
        {image !== '' ? (
          <img className="artee-case__image" src={image} alt="" loading="lazy" onError={onBroken} />
        ) : (
          <span className="artee-case__initials" aria-hidden="true">
            {initials(item.client ?? '')}
          </span>
        )}
        {item.industry && <span className="artee-case__industry">{item.industry}</span>}
      </div>
      <div className="artee-case__body">
        {item.match && <span className="artee-case__match">{item.match}</span>}
        {item.client !== item.title && <span className="artee-case__client">{item.client}</span>}
        <h4 className="artee-case__title">{item.title}</h4>
        {metrics.length === 0 && item.summary && (
          <p className="artee-case__summary">{item.summary}</p>
        )}
        {metrics.length > 0 && (
          <dl className="artee-case__metrics">
            {metrics.map((metric, index) => (
              <div key={index}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {item.url && (
          <Link className="artee-case__link" href={item.url}>
            Read the case study
            <ArrowRight className="artee-icon artee-icon--xs" aria-hidden="true" />
          </Link>
        )}
      </div>
    </li>
  );
}

/**
 * Case studies as proof: one card per project, side by side and scrolled
 * with the arrows when there is more than one; a skeleton while its Query
 * loads.
 *
 * @param props      The card.
 * @param props.card The case studies, from their Query.
 */
export function Cases({ card }: { card: PropsOf<'Cases'> }) {
  const scroller = useRef<HTMLUListElement>(null);
  const { image } = useArteeCards();
  const [broken, setBroken] = useState<string[]>([]);
  const items = list(card.data?.items);
  const one = items.length === 1;
  const figures = items.every((item) => list(item.metrics).length > 0);
  const scroll = (direction: 1 | -1) => {
    const element = scroller.current;
    element?.scrollBy({
      left: direction * element.clientWidth * PAGE,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <DataCard kind="cases" empty={items.length === 0}>
      {() => (
        <Bare>
          <ul
            ref={scroller}
            className={`artee-cases${one ? ' artee-cases--one' : ''}`}
            aria-label="Case studies"
          >
            {items.map((item, index) => (
              <CaseCard
                key={item.url ?? index}
                item={item}
                image={broken.includes(item.url) ? '' : (image?.(item.url) ?? '')}
                figures={figures}
                onBroken={() => setBroken((urls) => [...urls, item.url])}
              />
            ))}
          </ul>
          {!one && (
            <div className="artee-cases__nav">
              <button type="button" aria-label="Previous case study" onClick={() => scroll(-1)}>
                <ChevronLeft className="artee-icon artee-icon--sm" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next case study" onClick={() => scroll(1)}>
                <ChevronRight className="artee-icon artee-icon--sm" aria-hidden="true" />
              </button>
            </div>
          )}
        </Bare>
      )}
    </DataCard>
  );
}
