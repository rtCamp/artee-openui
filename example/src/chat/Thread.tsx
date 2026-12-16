import {
  ArteeCards,
  type ArteeAction,
  type ArteeToolProvider,
  type HandoffState,
  type QuestionState,
} from '@rtcamp/artee-openui';

import type { ReplyTurn, Turn } from '@/chat/useConversation';

const TEAM = {
  company: 'rtCamp',
  responseTime: 'The team replies within one business day.',
};

interface ThreadProps {
  turns: Turn[];
  questions: Record<string, QuestionState>;
  handoffs: Record<string, HandoffState>;
  tools: ArteeToolProvider;
  readOnly: boolean;
  onAction: (action: ArteeAction) => void;
}

/**
 * A reply: its text as paragraphs, a status line while it is written, and
 * its cards drawn by `ArteeCards` from the program as it streams in. The
 * same `ArteeCards` stays mounted from the first token to the final
 * program, so the cards already drawn stay in place.
 *
 * @param props        The reply and the page's state for its cards.
 * @param props.turn   The reply.
 * @param props.latest Whether it is the newest reply.
 * @param props.page   The page's state and handlers.
 */
function Reply({
  turn,
  latest,
  page,
}: {
  turn: ReplyTurn;
  latest: boolean;
  page: Omit<ThreadProps, 'turns'>;
}) {
  const paragraphs = turn.text.split(/\n{2,}/).filter((part) => part.trim() !== '');
  return (
    <article className="demo-turn demo-turn--reply" aria-busy={turn.streaming}>
      <div className="demo-reply">
        {paragraphs.map((part, index) => (
          <p key={index}>{part}</p>
        ))}
      </div>
      {turn.streaming && (
        <p className="demo-status" role="status">
          {turn.status}
        </p>
      )}
      <ArteeCards
        program={turn.program}
        streaming={turn.streaming}
        toolProvider={page.tools}
        questions={page.questions}
        handoffs={page.handoffs}
        follow={{ show: latest }}
        readOnly={page.readOnly}
        team={TEAM}
        renderBooking={() => (
          <p className="demo-note">This demo sends nothing; on the live page the team replies.</p>
        )}
        onAction={(action) => page.onAction(action)}
      />
    </article>
  );
}

/**
 * The conversation: the visitor's messages as bubbles, each reply under its
 * question.
 *
 * @param props The turns and the page's state for the cards.
 */
export function Thread({ turns, ...page }: ThreadProps) {
  const last = turns.findLast((turn) => turn.role === 'reply')?.id;
  return (
    <div className="demo-thread">
      {turns.map((turn) =>
        turn.role === 'visitor' ? (
          <div key={turn.id} className="demo-turn demo-turn--visitor">
            <p className="demo-bubble">{turn.text}</p>
          </div>
        ) : (
          <Reply key={turn.id} turn={turn} latest={turn.id === last} page={page} />
        ),
      )}
    </div>
  );
}
