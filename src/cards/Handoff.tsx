import { Check, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { BriefRows } from '@/cards/BriefRows';
import { useArteeCards, type HandoffCard, type TeamInfo } from '@/context';

/**
 * Who reads the visitor's message, with their photo and how soon they reply.
 *
 * @param props       The team and the line to show.
 * @param props.team  The team's details from the page.
 * @param props.title The line naming who reads it.
 */
function TeamHead({ team, title }: { team: TeamInfo | undefined; title: string }) {
  return (
    <div className="aipwc-handoff__head">
      {team?.photo && <img className="aipwc-handoff__photo" src={team.photo} alt="" />}
      <p className="aipwc-handoff__lead">
        <b className="aipwc-handoff__title">{title}</b>
        {team?.responseTime}
      </p>
    </div>
  );
}

/**
 * The way to the team: an invitation with a button when the reply only
 * offers it, then the brief filled in from the chat with the page's form in
 * its place (or the page's form alone, when it draws the whole card), and a
 * confirmation once the page says it was sent. Nothing when the page has no
 * form.
 *
 * @param props      The card.
 * @param props.card The handoff card.
 */
export function Handoff({ card }: { card: HandoffCard }) {
  const { team, sent, renderHandoffForm, handoffFormCard } = useArteeCards();
  const [open, setOpen] = useState(card.invite !== true);
  const [rows, setRows] = useState(card.rows);
  if (renderHandoffForm === undefined) {
    return null;
  }
  const who = team?.name || 'Our team';
  const brief = { ...card, rows };

  if (sent?.includes(card.id)) {
    return (
      <div
        className="aipwc-card aipwc-handoff aipwc-handoff--sent aipwc-stage aipwc-stage--3"
        role="status"
      >
        <div className="aipwc-handoff__sent">
          <span className="aipwc-handoff__ok" aria-hidden="true">
            <Check className="aipwc-icon aipwc-icon--lg" />
          </span>
          <div>
            <h2 className="aipwc-handoff__title">Message sent</h2>
            <p className="aipwc-handoff__lead">{team?.responseTime}</p>
          </div>
        </div>
        {renderHandoffForm(brief, { sent: true })}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="aipwc-card aipwc-handoff aipwc-handoff--invite aipwc-stage aipwc-stage--3">
        <TeamHead team={team} title={`${who} can take it from here.`} />
        <button
          type="button"
          className="aipwc-button aipwc-button--primary aipwc-button--sm"
          onClick={() => setOpen(true)}
        >
          Talk to the team
        </button>
      </div>
    );
  }

  if (handoffFormCard === true) {
    return <>{renderHandoffForm(card, { sent: false })}</>;
  }

  return (
    <section
      className="aipwc-card aipwc-handoff aipwc-stage aipwc-stage--3"
      aria-label="Talk to the team"
    >
      <TeamHead team={team} title={`${who} reads every message.`} />
      {rows.length > 0 && (
        <div className="aipwc-handoff__body aipwc-handoff__brief">
          <div className="aipwc-handoff__summary">
            <p className="aipwc-handoff__prefill">
              <Sparkles className="aipwc-icon" aria-hidden="true" />
              Filled in from our chat
            </p>
            <BriefRows rows={rows} onChange={setRows} />
          </div>
        </div>
      )}
      {renderHandoffForm(brief, { sent: false })}
    </section>
  );
}
