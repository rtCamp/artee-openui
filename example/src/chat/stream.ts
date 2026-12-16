export type Frame =
  | { kind: 'status'; phase: string; card: string | undefined }
  | { kind: 'text'; text: string }
  | { kind: 'delta'; delta: string }
  | { kind: 'final'; program: string };

export interface ReplayHandlers {
  status: (phase: string, card: string | undefined) => void;
  text: (chunk: string) => void;
  delta: (chunk: string) => void;
  final: (program: string) => void;
}

const TEXT_PACE = 28;
const PROGRAM_PACE = 12;
const PROGRAM_CHUNK = 4;

/**
 * Pure: a field of a frame's JSON data when it is a string.
 *
 * @param data The parsed data.
 * @param key  The field.
 */
function field(data: unknown, key: string): string | undefined {
  if (typeof data !== 'object' || data === null || !(key in data)) {
    return undefined;
  }
  const value: unknown = Reflect.get(data, key);
  return typeof value === 'string' ? value : undefined;
}

/**
 * Pure: a recorded reply's frames, read from its server-sent events: the
 * status, the reply's text (`token`), its OpenUI Lang program as it streamed
 * (`openui`, each a `delta`) and the final program (`openui_final`).
 *
 * @param raw The recording, as `event:` and `data:` lines.
 */
export function parseFrames(raw: string): Frame[] {
  return raw.split(/\n\n+/).flatMap((block): Frame[] => {
    const event = /^event: (.+)$/m.exec(block)?.[1];
    const json = /^data: (.+)$/m.exec(block)?.[1];
    const data: unknown = json === undefined ? null : JSON.parse(json);
    const text = field(data, 'text');
    const delta = field(data, 'delta');
    const program = field(data, 'program');
    if (event === 'status') {
      return [{ kind: 'status', phase: field(data, 'phase') ?? '', card: field(data, 'kind') }];
    }
    if (event === 'token' && text !== undefined) {
      return [{ kind: 'text', text }];
    }
    if (event === 'openui' && delta !== undefined) {
      return [{ kind: 'delta', delta }];
    }
    return event === 'openui_final' && program !== undefined ? [{ kind: 'final', program }] : [];
  });
}

/**
 * Pure: a reply written for the demo as frames, the way the service streams
 * one: thinking, its text, its program, then the same program as final.
 *
 * @param text    The reply's text.
 * @param program Its OpenUI Lang program.
 */
export function writtenFrames(text: string, program: string): Frame[] {
  return [
    { kind: 'status', phase: 'thinking', card: undefined },
    { kind: 'text', text },
    { kind: 'delta', delta: program },
    { kind: 'final', program },
  ];
}

/**
 * Pure: a piece of streamed text cut the way a model's tokens arrive: words
 * for the reply's text, a few characters at a time for a program.
 *
 * @param text    The piece.
 * @param program Whether it is part of a program.
 */
export function chunks(text: string, program: boolean): string[] {
  if (!program) {
    return text.match(/\S+\s*|\s+/g) ?? [];
  }
  const cut: string[] = [];
  for (let at = 0; at < text.length; at += PROGRAM_CHUNK) {
    cut.push(text.slice(at, at + PROGRAM_CHUNK));
  }
  return cut;
}

/**
 * Waits, unless the replay was stopped.
 *
 * @param ms     How long, in milliseconds.
 * @param signal Stops the replay.
 */
function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/**
 * Plays a reply's frames back at a model's pace, chunk by chunk, until it
 * ends or the signal stops it.
 *
 * @param frames   The reply's frames.
 * @param handlers What each frame does.
 * @param signal   Stops the replay.
 */
export async function replay(
  frames: readonly Frame[],
  handlers: ReplayHandlers,
  signal: AbortSignal,
): Promise<void> {
  for (const frame of frames) {
    if (signal.aborted) {
      return;
    }
    if (frame.kind === 'status') {
      handlers.status(frame.phase, frame.card);
    } else if (frame.kind === 'final') {
      handlers.final(frame.program);
    } else {
      const program = frame.kind === 'delta';
      for (const chunk of chunks(program ? frame.delta : frame.text, program)) {
        await pause(program ? PROGRAM_PACE : TEXT_PACE, signal);
        if (signal.aborted) {
          return;
        }
        (program ? handlers.delta : handlers.text)(chunk);
      }
    }
  }
}
