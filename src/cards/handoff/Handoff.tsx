import {
  FormNameContext,
  FormValidationContext,
  useCreateFormValidation,
  useIsStreaming,
  useStateField,
} from '@openuidev/react-lang';
import { Check, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { BriefRows } from '@/cards/handoff/BriefRows';
import { TextField, TrapField } from '@/cards/handoff/fields';
import { list } from '@/cards/shared';
import {
  useArteeCards,
  useCardActions,
  useReadOnly,
  type HandoffState,
  type TeamInfo,
} from '@/context';
import type { PropsOf } from '@/core/specs';

const NAME_RULES = { required: true, maxLength: 120 };
const EMAIL_RULES = { required: true, email: true, maxLength: 254 };
const NOTES_RULES = { maxLength: 2000 };

/**
 * Who reads the visitor's message, with their photo and how soon they reply.
 *
 * @param props       The team and the line to show.
 * @param props.team  The team's details from the page.
 * @param props.title The line naming who reads it.
 */
function TeamHead({ team, title }: { team: TeamInfo | undefined; title: string }) {
  return (
    <div className="artee-handoff__head">
      {team?.photo && <img className="artee-handoff__photo" src={team.photo} alt="" />}
      <p className="artee-handoff__lead">
        <b className="artee-handoff__title">{title}</b>
        {team?.responseTime}
      </p>
    </div>
  );
}

/**
 * The handoff as an OpenUI form: the brief filled in from the chat and
 * editable, the visitor's name, work email and notes, checked with OpenUI's
 * validators; a failed send moves focus to the first field in error. Sending
 * runs the `ArteeHandoff` action with the form's state; the page posts it and
 * reports back through `handoffs`.
 *
 * @param props       The card, its id and the page's state for it.
 * @param props.card  The handoff card.
 * @param props.id    The handoff's id.
 * @param props.state The page's sending and error state for it.
 * @param props.team  The team's details.
 */
function HandoffForm({
  card,
  id,
  state,
  team,
}: {
  card: PropsOf<'Handoff'>;
  id: string;
  state: HandoffState | undefined;
  team: TeamInfo | undefined;
}) {
  const { handoff } = useCardActions();
  const { contact } = useArteeCards();
  const validation = useCreateFormValidation();
  const streaming = useIsStreaming();
  const readOnly = useReadOnly();
  const form = useRef<HTMLFormElement>(null);
  const focusInvalid = useRef(false);
  const formName = `handoff.${id}`;
  const rows = list(card.rows);
  const sending = state?.sending === true;
  const off = streaming || sending || readOnly;
  const who = team?.name || 'Our team';
  const label = team?.company ? `Talk to the ${team.company} team` : 'Talk to the team';

  useEffect(() => {
    if (focusInvalid.current) {
      focusInvalid.current = false;
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [validation.errors]);

  return (
    <FormNameContext.Provider value={formName}>
      <FormValidationContext.Provider value={validation}>
        <form
          ref={form}
          className="artee-card artee-handoff artee-stage artee-stage--1"
          aria-label={label}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (off) {
              return;
            }
            if (validation.validateForm()) {
              handoff(id, formName);
            } else {
              focusInvalid.current = true;
            }
          }}
        >
          <TeamHead team={team} title={`${who} reads every message.`} />
          <div className="artee-handoff__body">
            {rows.length > 0 && (
              <div className="artee-handoff__summary">
                <p className="artee-handoff__prefill">
                  <Sparkles className="artee-icon" aria-hidden="true" />
                  Filled in from our chat
                </p>
                <BriefRows rows={rows} />
              </div>
            )}
            <TextField
              name="name"
              label="Full name"
              rules={NAME_RULES}
              autoComplete="name"
              initial={contact?.name}
            />
            <TextField
              name="email"
              label="Work email"
              type="email"
              rules={EMAIL_RULES}
              autoComplete="email"
              initial={contact?.email}
            />
            <TextField name="notes" label="Anything else?" rules={NOTES_RULES} multiline full />
            <TrapField name="website" />
            {state?.error && (
              <p className="artee-error artee-handoff__full" role="alert">
                {state.error}
              </p>
            )}
          </div>
          <div className="artee-handoff__foot">
            <span>We use your details only to reply to this message.</span>
            <button
              type="submit"
              className="artee-button artee-button--primary artee-button--sm"
              disabled={off}
            >
              {sending ? 'Sending…' : 'Send message'}
            </button>
          </div>
        </form>
      </FormValidationContext.Provider>
    </FormNameContext.Provider>
  );
}

/**
 * The way to the team: with `invite`, first an invitation whose button
 * opens the form (kept open in OpenUI state); the handoff form; then, once
 * the page says it was sent, the confirmation with what the page shows under
 * it (a booking calendar, say). In a read-only chat the invitation does not
 * open and the form does not send.
 *
 * @param props      The card and its id.
 * @param props.card The handoff card.
 * @param props.id   The handoff's id.
 */
export function Handoff({ card, id }: { card: PropsOf<'Handoff'>; id: string }) {
  const { team, handoffs, renderBooking, next, readOnly } = useArteeCards();
  const opened = useStateField(`handoff.${id}.open`, false);
  const state = handoffs?.[id];
  if (next?.show === false) {
    return null;
  }
  if (state?.sent !== true && card.invite === true && opened.value !== true) {
    return (
      <div className="artee-card artee-handoff artee-handoff--invite artee-stage artee-stage--1">
        <TeamHead team={team} title={`${team?.name || 'Our team'} can take it from here.`} />
        <button
          type="button"
          className="artee-button artee-button--primary artee-button--sm"
          disabled={readOnly === true}
          onClick={() => opened.setValue(true)}
        >
          Talk to the team
        </button>
      </div>
    );
  }
  if (state?.sent !== true) {
    return <HandoffForm card={card} id={id} state={state} team={team} />;
  }
  return (
    <div
      className="artee-card artee-handoff artee-handoff--sent artee-stage artee-stage--1"
      role="status"
    >
      <div className="artee-handoff__sent">
        <span className="artee-handoff__ok" aria-hidden="true">
          <Check className="artee-icon artee-icon--lg" />
        </span>
        <div>
          <h2 className="artee-handoff__title">Message sent</h2>
          <p className="artee-handoff__lead">{team?.responseTime}</p>
        </div>
      </div>
      {renderBooking?.(id)}
    </div>
  );
}
