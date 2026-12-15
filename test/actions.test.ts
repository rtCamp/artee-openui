import { BuiltinActionType } from '@openuidev/react-lang';
import { describe, expect, it } from 'vitest';

import { ACTIONS, cardActions, handoffDetails, readAction } from '@/actions';

type Event = Parameters<typeof readAction>[0];

const event = (type: string, params: Record<string, unknown>, message = ''): Event => ({
  type,
  params,
  humanFriendlyMessage: message,
});

describe("a card's action", () => {
  it("goes out as OpenUI's built-in actions, and ArTee's own for skip and handoff", () => {
    const sent: unknown[] = [];
    const actions = cardActions((message, formName, action) => {
      sent.push({ message, formName, ...action });
    });
    actions.send('How long?');
    actions.answer('q1', 'WordPress');
    actions.book('A demo, please.');
    actions.open('https://example.com/');
    actions.skip('q1');
    actions.handoff('h1', 'handoff.h1');
    expect(sent).toEqual([
      { message: 'How long?', formName: undefined, type: 'continue_conversation', params: {} },
      {
        message: 'WordPress',
        formName: undefined,
        type: 'continue_conversation',
        params: { answer_to: 'q1' },
      },
      {
        message: 'A demo, please.',
        formName: undefined,
        type: 'continue_conversation',
        params: { action: 'book_call' },
      },
      {
        message: '',
        formName: undefined,
        type: 'open_url',
        params: { url: 'https://example.com/' },
      },
      { message: '', formName: undefined, type: ACTIONS.skip, params: { id: 'q1' } },
      { message: '', formName: 'handoff.h1', type: ACTIONS.handoff, params: { id: 'h1' } },
    ]);
  });

  it('reaches the page as an ArTee action', () => {
    const talk = BuiltinActionType.ContinueConversation;
    expect(readAction(event(talk, {}, 'How long?'))).toEqual({
      type: 'send',
      message: 'How long?',
    });
    expect(readAction(event(talk, { answer_to: 'q1' }, 'WordPress'))).toEqual({
      type: 'answer',
      id: 'q1',
      message: 'WordPress',
    });
    expect(readAction(event(talk, { action: 'book_call' }, 'A demo.'))).toEqual({
      type: 'book',
      message: 'A demo.',
    });
    expect(readAction(event(BuiltinActionType.OpenUrl, { url: 'https://example.com/' }))).toEqual({
      type: 'open',
      url: 'https://example.com/',
    });
    expect(readAction(event(ACTIONS.skip, { id: 'q1' }))).toEqual({ type: 'skip', id: 'q1' });
    expect(readAction(event(ACTIONS.skip, {}))).toBeNull();
    expect(readAction(event('something_else', {}))).toBeNull();
  });

  it("reads the handoff form's state into the visitor's details", () => {
    const formState = {
      'handoff.h1': {
        name: { value: 'Sam Lee', componentType: 'Input' },
        email: { value: 'sam@example.com', componentType: 'Input' },
        notes: { value: 'Soon, please.', componentType: 'TextArea' },
        rows: { value: [{ label: 'Project', value: 'A move' }], componentType: 'BriefRows' },
      },
    };
    expect(
      readAction({ ...event(ACTIONS.handoff, { id: 'h1' }), formState, formName: 'handoff.h1' }),
    ).toEqual({
      type: 'handoff',
      id: 'h1',
      details: {
        name: 'Sam Lee',
        email: 'sam@example.com',
        notes: 'Soon, please.',
        website: '',
        rows: [{ label: 'Project', value: 'A move' }],
      },
    });
    expect(handoffDetails(undefined, undefined)).toEqual({
      name: '',
      email: '',
      notes: '',
      website: '',
      rows: [],
    });
  });
});
