import type { PropsOf } from '@/core/specs';

type ReadyCheck = NonNullable<PropsOf<'Ready'>['data']>;

type ReadyBand = ReadyCheck['bands'][number];

const VALUES = [1, 0.5, 0] as const;

export const READY_ANSWERS = ['Yes', 'Partly', 'No'] as const;

/**
 * Pure: the picks a readiness check holds in its state, one per question, as
 * 0 (Yes), 1 (Partly), 2 (No) or null while unanswered.
 *
 * @param value The stored picks, if any.
 * @param count How many questions the check has.
 */
export function readyPicks(value: unknown, count: number): (number | null)[] {
  const stored = Array.isArray(value) ? value : [];
  return Array.from({ length: count }, (_, index) => {
    const pick: unknown = stored[index];
    return typeof pick === 'number' && pick >= 0 && pick <= 2 ? pick : null;
  });
}

/**
 * Pure: a readiness score out of 100: each question's weight times its
 * answer (Yes 1, Partly a half, No nothing), over the weights' sum.
 *
 * @param card  The readiness check.
 * @param picks Each question's answer, as 0 (Yes), 1 (Partly) or 2 (No).
 */
export function readyScore(card: ReadyCheck, picks: readonly (number | null)[]): number {
  const total = card.questions.reduce((sum, question) => sum + question.weight, 0);
  const got = card.questions.reduce(
    (sum, question, index) => sum + question.weight * (VALUES[picks[index] ?? 2] ?? 0),
    0,
  );
  return total > 0 ? Math.round((100 * got) / total) : 0;
}

/**
 * Pure: the band a score falls in: the highest one it reaches, else the
 * lowest band.
 *
 * @param card  The readiness check.
 * @param score The score.
 */
export function readyBand(card: ReadyCheck, score: number): ReadyBand | undefined {
  const sorted = [...card.bands].sort((a, b) => b.min - a.min);
  return sorted.find((band) => score >= band.min) ?? sorted[sorted.length - 1];
}

/**
 * Pure: the score a readiness answer states, "… 60 of 100 …"; null when it
 * states none.
 *
 * @param text The visitor's answer.
 */
export function scoreIn(text: string): number | null {
  const match = /\b(\d{1,3}) \S+ 100\b/.exec(text);
  return match ? Math.min(100, Number(match[1])) : null;
}

/**
 * Pure: how the visitor closed a readiness check on this card, as its state
 * keeps it: the answer it sent, a skip, or null while it is still open.
 *
 * @param value The stored value, if any.
 */
export function readyDone(value: unknown): { answer: string } | { skipped: true } | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  if ('answer' in value && typeof value.answer === 'string' && value.answer !== '') {
    return { answer: value.answer };
  }
  return 'skipped' in value && value.skipped === true ? { skipped: true } : null;
}

/**
 * Pure: the message a finished readiness check sends: the score and its band,
 * then each question with its answer.
 *
 * @param card  The readiness check.
 * @param picks Each question's answer, as an index into the answers.
 */
export function readyMessage(card: ReadyCheck, picks: readonly (number | null)[]): string {
  const score = readyScore(card, picks);
  const band = readyBand(card, score);
  return [
    `Readiness score: ${score} of 100, ${band?.label ?? ''}.`,
    ...card.questions.map(
      (question, index) => `${question.text} ${READY_ANSWERS[picks[index] ?? 2] ?? ''}`,
    ),
  ].join('\n');
}
