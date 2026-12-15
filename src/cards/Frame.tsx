import type { ReactNode } from 'react';

import { useStage } from '@/context';

/**
 * A show card's frame: the card, its heading when it has one, and its body;
 * it rises in with its reply unless it was already on screen.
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
  const stage = useStage();
  return (
    <section className={`aipwc-show aipwc-show--${kind} ${stage}`.trim()}>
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
  const stage = useStage();
  return stage === '' ? <div>{children}</div> : <div className={stage}>{children}</div>;
}
