import type { ReactNode } from 'react';

import { useInPanel } from '@/cards/inPanel';
import { useStage } from '@/context';

/**
 * A show card's frame: the card, its heading when it has one, and its body;
 * it rises in with its reply unless it was already on screen. Inside a
 * Panel it is bare: no surface and no heading of its own, as the Panel draws
 * both, and it shows with the Panel rather than rising on its own.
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
  const inPanel = useInPanel();
  const fit = inPanel ? 'artee-show--bare' : stage;
  return (
    <section className={`artee-show artee-show--${kind} ${fit}`.trim()}>
      {title && !inPanel && <h3 className="artee-show__head">{title}</h3>}
      {children}
    </section>
  );
}

/**
 * A show card that draws its own frame: case studies, a meme, service tiles.
 * Inside a Panel it shows with the Panel rather than rising on its own.
 *
 * @param props          The card.
 * @param props.children The card's markup.
 */
export function Bare({ children }: { children: ReactNode }) {
  const stage = useStage();
  const inPanel = useInPanel();
  return stage === '' || inPanel ? <div>{children}</div> : <div className={stage}>{children}</div>;
}
