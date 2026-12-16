import { useEffect, useMemo, useRef, useState } from 'react';

import { Thread } from '@/chat/Thread';
import { useConversation } from '@/chat/useConversation';
import { SCENARIOS } from '@/scenarios';
import { demoTools } from '@/tools';

/**
 * The demo page: a scenario picker that replays a reply into
 * `@rtcamp/artee-openui`'s cards as it was streamed, and the conversation
 * that follows from what the visitor presses.
 */
export function App() {
  const tools = useMemo(() => demoTools(), []);
  const { turns, questions, handoffs, start, onAction } = useConversation();
  const [readOnly, setReadOnly] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length]);

  return (
    <div className="demo">
      <header className="demo-header">
        <p className="demo-brand">
          <span className="demo-mark" aria-hidden="true">
            A
          </span>
          ArTee <span className="demo-brand__sub">OpenUI cards demo</span>
        </p>
        <label className="demo-toggle">
          <input
            type="checkbox"
            checked={readOnly}
            onChange={(event) => setReadOnly(event.currentTarget.checked)}
          />
          Read-only (a shared chat)
        </label>
      </header>
      <main className="demo-main">
        <section className="demo-intro">
          <h1>Generative UI in a chat reply</h1>
          <p>
            Each scenario replays a reply as the model wrote it: its text and its OpenUI Lang
            program, streamed token by token into <code>ArteeCards</code>. Data cards load through a
            local tool provider. Press anything in the cards to carry on.
          </p>
          <div className="demo-picker" role="group" aria-label="Scenarios">
            {SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                className="demo-chip"
                aria-pressed={picked === scenario.id}
                onClick={() => {
                  setPicked(scenario.id);
                  start(scenario);
                }}
              >
                {scenario.label}
                {!scenario.recorded && <span className="demo-chip__tag">written</span>}
              </button>
            ))}
          </div>
        </section>
        <Thread
          turns={turns}
          questions={questions}
          handoffs={handoffs}
          tools={tools}
          readOnly={readOnly}
          onAction={onAction}
        />
        <div ref={end} />
      </main>
    </div>
  );
}
