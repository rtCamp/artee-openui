import { BuiltinActionType } from '@openuidev/react-lang';
import { describe, expect, it } from 'vitest';

import { ACTIONS, cardActions, handoffDetails, readAction, safeUrl } from '@/actions';

type Event = Parameters<typeof readAction>[0];

const event = (type: string, params: Record<string, unknown>, message = ''): Event => ({
  type,
  params,
  humanFriendlyMessage: message,
});

describe("a card's action", () => {
  it('goes out as OpenUI action plans: ToAssistant, OpenUrl, and custom steps', () => {
    const sent: unknown[] = [];
    const actions = cardActions((message, formName, plan) => {
      sent.push({ message, formName, steps: plan?.steps });
    });
    actions.send('How long?');
    actions.answer('q1', 'WordPress');
    actions.book('A demo, please.');
    actions.open('https://example.com/');
    actions.open('javascript:alert(1)');
    actions.skip('q1');
    actions.handoff('h1', 'handoff.h1');
    expect(sent).toEqual([
      {
        message: 'How long?',
        formName: undefined,
        steps: [{ type: 'continue_conversation', message: 'How long?' }],
      },
      {
        message: 'WordPress',
        formName: undefined,
        steps: [
          { type: 'continue_conversation', message: 'WordPress', context: { answer_to: 'q1' } },
        ],
      },
      {
        message: 'A demo, please.',
        formName: undefined,
        steps: [
          {
            type: 'continue_conversation',
            message: 'A demo, please.',
            context: { action: 'book_call' },
          },
        ],
      },
      {
        message: '',
        formName: undefined,
        steps: [{ type: 'open_url', url: 'https://example.com/' }],
      },
      {
        message: '',
        formName: undefined,
        steps: [{ type: 'custom_action', name: ACTIONS.skip, params: { id: 'q1' } }],
      },
      {
        message: '',
        formName: 'handoff.h1',
        steps: [{ type: 'custom_action', name: ACTIONS.handoff, params: { id: 'h1' } }],
      },
    ]);
  });

  it('reaches the page as an ArTee action', () => {
    const talk = BuiltinActionType.ContinueConversation;
    expect(readAction(event(talk, {}, 'How long?'))).toEqual({
      type: 'send',
      message: 'How long?',
    });
    expect(readAction(event(talk, { context: { answer_to: 'q1' } }, 'WordPress'))).toEqual({
      type: 'answer',
      id: 'q1',
      message: 'WordPress',
    });
    expect(readAction(event(talk, { context: { action: 'book_call' } }, 'A demo.'))).toEqual({
      type: 'book',
      message: 'A demo.',
    });
    expect(readAction(event(BuiltinActionType.OpenUrl, { url: 'https://example.com/' }))).toEqual({
      type: 'open',
      url: 'https://example.com/',
    });
    expect(readAction(event(BuiltinActionType.OpenUrl, { url: 'javascript:alert(1)' }))).toBeNull();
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

describe('a link', () => {
  it('opens only a web address', () => {
    expect(safeUrl('https://example.com/a')).toBe('https://example.com/a');
    expect(safeUrl('http://example.com/')).toBe('http://example.com/');
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'mailto:a@b.c', '/relative', 7]) {
      expect(safeUrl(bad)).toBeNull();
    }
  });
});
