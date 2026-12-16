import {
  finalProgram,
  type ArteeAction,
  type HandoffState,
  type QuestionState,
} from '@rtcamp/artee-openui';
import { useCallback, useEffect, useRef, useState } from 'react';

import { replay, type Frame } from '@/chat/stream';
import { fallbackFrames, scenarioFor, type Scenario } from '@/scenarios';

export interface VisitorTurn {
  id: number;
  role: 'visitor';
  text: string;
}

export interface ReplyTurn {
  id: number;
  role: 'reply';
  text: string;
  program: string;
  streaming: boolean;
  status: string;
}

export type Turn = VisitorTurn | ReplyTurn;

const SENT_AFTER = 900;

let nextId = 0;

/**
 * Pure: a status frame as the line the page shows under a reply while it is
 * written.
 *
 * @param phase The phase.
 * @param card  The card being drawn, if any.
 */
function statusLine(phase: string, card: string | undefined): string {
  return phase === 'drawing' && card !== undefined ? `Drawing the ${card} card` : 'Thinking';
}

/**
 * The demo's conversation: the visitor's messages and the replies played
 * back from recordings, each question card's state, each handoff's state,
 * and what a card's action does here.
 */
export function useConversation() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [questions, setQuestions] = useState<Record<string, QuestionState>>({});
  const [handoffs, setHandoffs] = useState<Record<string, HandoffState>>({});
  const stop = useRef<AbortController | null>(null);

  useEffect(() => () => stop.current?.abort(), []);

  const update = useCallback((id: number, change: (turn: ReplyTurn) => ReplyTurn) => {
    setTurns((all) =>
      all.map((turn) => (turn.id === id && turn.role === 'reply' ? change(turn) : turn)),
    );
  }, []);

  const ask = useCallback(
    (message: string, frames: Frame[], fresh: boolean) => {
      stop.current?.abort();
      const controller = new AbortController();
      stop.current = controller;
      const reply: ReplyTurn = {
        id: ++nextId,
        role: 'reply',
        text: '',
        program: '',
        streaming: true,
        status: 'Thinking',
      };
      const visitor: VisitorTurn = { id: ++nextId, role: 'visitor', text: message };
      setTurns((all) => [...(fresh ? [] : all), visitor, reply]);
      if (fresh) {
        setQuestions({});
        setHandoffs({});
      }
      let streamed = '';
      void replay(
        frames,
        {
          status: (phase, card) =>
            update(reply.id, (turn) => ({ ...turn, status: statusLine(phase, card) })),
          text: (chunk) => update(reply.id, (turn) => ({ ...turn, text: turn.text + chunk })),
          delta: (chunk) => {
            streamed += chunk;
            const program = streamed;
            update(reply.id, (turn) => ({ ...turn, program }));
          },
          final: (program) =>
            update(reply.id, (turn) => ({ ...turn, program: finalProgram(streamed, program) })),
        },
        controller.signal,
      ).then(() =>
        update(reply.id, (turn) => ({ ...turn, text: turn.text.trim(), streaming: false })),
      );
    },
    [update],
  );

  const start = useCallback(
    (scenario: Scenario) => ask(scenario.question, scenario.frames, true),
    [ask],
  );

  const send = useCallback(
    (message: string) => ask(message, scenarioFor(message)?.frames ?? fallbackFrames(), false),
    [ask],
  );

  const onAction = useCallback(
    (action: ArteeAction) => {
      switch (action.type) {
        case 'send':
        case 'book':
          send(action.message);
          return;
        case 'answer':
          setQuestions((all) => ({ ...all, [action.id]: { answer: action.message } }));
          send(action.message);
          return;
        case 'skip':
          setQuestions((all) => ({ ...all, [action.id]: { open: false } }));
          return;
        case 'open':
          window.open(action.url, '_blank', 'noopener');
          return;
        case 'handoff':
          setHandoffs((all) => ({ ...all, [action.id]: { sending: true } }));
          setTimeout(
            () => setHandoffs((all) => ({ ...all, [action.id]: { sent: true } })),
            SENT_AFTER,
          );
      }
    },
    [send],
  );

  return { turns, questions, handoffs, start, onAction };
}
