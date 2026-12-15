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
 * the title), title, its metrics or else its summary, and the link.
 *
 * @param props          The case study and its image.
 * @param props.item     The case study.
 * @param props.image    The featured image's address, '' for none.
 * @param props.onBroken The image did not load.
 */
function CaseCard({
  item,
  image,
  onBroken,
}: {
  item: CaseStudy;
  image: string;
  onBroken: () => void;
}) {
  const metrics = list(item.metrics);
  return (
    <li className="aipwc-show aipwc-case">
      <div className={`aipwc-case__face${image !== '' ? ' has-image' : ''}`}>
        {image !== '' ? (
          <img className="aipwc-case__image" src={image} alt="" loading="lazy" onError={onBroken} />
        ) : (
          <span className="aipwc-case__initials" aria-hidden="true">
            {initials(item.client ?? '')}
          </span>
        )}
        {item.industry && <span className="aipwc-case__industry">{item.industry}</span>}
      </div>
      <div className="aipwc-case__body">
        {item.match && <span className="aipwc-case__match">{item.match}</span>}
        {item.client !== item.title && <span className="aipwc-case__client">{item.client}</span>}
        <h4 className="aipwc-case__title">{item.title}</h4>
        {metrics.length === 0 && item.summary && (
          <p className="aipwc-case__summary">{item.summary}</p>
        )}
        {metrics.length > 0 && (
          <dl className="aipwc-case__metrics">
            {metrics.map((metric, index) => (
              <div key={index}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {item.url && (
          <Link className="aipwc-case__link" href={item.url}>
            Read the case study
            <ArrowRight className="aipwc-icon aipwc-icon--xs" aria-hidden="true" />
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
            className={`aipwc-cases${one ? ' aipwc-cases--one' : ''}`}
            aria-label="Case studies"
          >
            {items.map((item, index) => (
              <CaseCard
                key={item.url ?? index}
                item={item}
                image={broken.includes(item.url) ? '' : (image?.(item.url) ?? '')}
                onBroken={() => setBroken((urls) => [...urls, item.url])}
              />
            ))}
          </ul>
          {!one && (
            <div className="aipwc-cases__nav">
              <button type="button" aria-label="Previous case study" onClick={() => scroll(-1)}>
                <ChevronLeft className="aipwc-icon aipwc-icon--sm" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next case study" onClick={() => scroll(1)}>
                <ChevronRight className="aipwc-icon aipwc-icon--sm" aria-hidden="true" />
              </button>
            </div>
          )}
        </Bare>
      )}
    </DataCard>
  );
}
