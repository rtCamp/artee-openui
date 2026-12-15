import { Check } from 'lucide-react';

import { useStage } from '@/context';

/**
 * A question the visitor has answered, collapsed: the question and one chip
 * per answer they gave.
 *
 * @param props          The question and the answers.
 * @param props.question The question.
 * @param props.picks    The answers.
 * @param props.anchor   The element id, when the page links to it.
 * @param props.askId    The question card it collapses from, when there was one.
 */
export function AnsweredCard({
  question,
  picks,
  anchor,
  askId,
}: {
  question: string;
  picks: readonly string[];
  anchor?: string | undefined;
  askId?: string | undefined;
}) {
  return (
    <section
      className="aipwc-answered"
      aria-label={question}
      {...(anchor !== undefined ? { id: anchor } : {})}
      {...(askId !== undefined ? { 'data-answered': askId } : {})}
    >
      <p className="aipwc-answered__question">{question}</p>
      <ul className="aipwc-answered__picks">
        {picks.map((pick) => (
          <li key={pick} className="aipwc-answered__pick">
            <Check className="aipwc-icon aipwc-icon--xs" aria-hidden="true" />
            {pick}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The place a show card will fill, while the reply is still writing it or
 * its data is on its way. It rises in as a card does, and not again where
 * the page says the cards were already on screen.
 *
 * @param props      The card on its way.
 * @param props.kind Its kind.
 */
export function CardSkeleton({ kind }: { kind: string }) {
  const stage = useStage();
  return (
    <div
      className={`aipwc-show aipwc-skeleton ${stage}`.trim()}
      data-kind={kind}
      role="status"
      aria-label="Preparing a card"
    >
      <span className="aipwc-skeleton__line aipwc-skeleton__line--head" />
      <span className="aipwc-skeleton__line" />
      <span className="aipwc-skeleton__line" />
      <span className="aipwc-skeleton__line aipwc-skeleton__line--short" />
    </div>
  );
}
