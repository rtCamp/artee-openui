import type { ReactNode } from 'react';

const STAGE = 'aipwc-stage aipwc-stage--1';

/**
 * A show card's frame: the card, its heading when it has one, and its body.
 *
 * @param props          The card's kind, heading and body.
 * @param props.kind     The kind, as the frame's modifier class.
 * @param props.title    The heading, if any.
 * @param props.children The body.
 */
export function Framed({
  kind,
  title,
  children,
}: {
  kind: string;
  title?: string | undefined;
  children: ReactNode;
}) {
  return (
    <section className={`aipwc-show aipwc-show--${kind} ${STAGE}`}>
      {title && <h3 className="aipwc-show__head">{title}</h3>}
      {children}
    </section>
  );
}

/**
 * A show card that draws its own frame: case studies, a meme, service tiles.
 *
 * @param props          The card.
 * @param props.children The card's markup.
 */
export function Bare({ children }: { children: ReactNode }) {
  return <div className={STAGE}>{children}</div>;
}
