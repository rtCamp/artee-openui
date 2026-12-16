import {
  CLIENTS_PROGRAM,
  CLIENTS_TEXT,
  FALLBACK_TEXT,
  READINESS_PROGRAM,
  READINESS_TEXT,
} from '@/authored';
import { parseFrames, writtenFrames, type Frame } from '@/chat/stream';
import aem from '@/recordings/aem-vs-wordpress.sse?raw';
import newsroom from '@/recordings/ai-newsroom.sse?raw';
import cases from '@/recordings/case-studies.sse?raw';
import timeline from '@/recordings/migration-timeline.sse?raw';
import pricing from '@/recordings/pricing.sse?raw';
import products from '@/recordings/products.sse?raw';
import speed from '@/recordings/site-speed.sse?raw';
import team from '@/recordings/talk-to-the-team.sse?raw';

export interface Scenario {
  id: string;
  label: string;
  question: string;
  recorded: boolean;
  frames: Frame[];
  asks?: string[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'aem',
    label: 'Compare AEM vs WordPress',
    question: 'Why should I move from AEM to WordPress?',
    recorded: true,
    frames: parseFrames(aem),
  },
  {
    id: 'cases',
    label: 'Case studies',
    question: "Show me some enterprise clients you've worked with",
    recorded: true,
    frames: parseFrames(cases),
  },
  {
    id: 'pricing',
    label: 'Pricing',
    question: 'How much does a WordPress VIP build cost?',
    recorded: true,
    frames: parseFrames(pricing),
    asks: ['What does a migration cost?'],
  },
  {
    id: 'ready',
    label: 'Readiness check',
    question: 'Are we ready to move to WordPress?',
    recorded: false,
    frames: writtenFrames(READINESS_TEXT, READINESS_PROGRAM),
  },
  {
    id: 'clients',
    label: 'Layouts and actions',
    question: 'Which teams have you moved to WordPress?',
    recorded: false,
    frames: writtenFrames(CLIENTS_TEXT, CLIENTS_PROGRAM),
  },
  {
    id: 'products',
    label: 'Products',
    question: 'What products have you built?',
    recorded: true,
    frames: parseFrames(products),
  },
  {
    id: 'speed',
    label: 'Site speed',
    question: 'Our site is slow, what can you do?',
    recorded: true,
    frames: parseFrames(speed),
  },
  {
    id: 'newsroom',
    label: 'AI for a newsroom',
    question: 'Can you help us add AI to our WordPress newsroom?',
    recorded: true,
    frames: parseFrames(newsroom),
  },
  {
    id: 'team',
    label: 'Talk to the team',
    question: 'I want to talk to someone about a headless build',
    recorded: true,
    frames: parseFrames(team),
  },
  {
    id: 'timeline',
    label: 'Migration timeline',
    question: 'How long would a migration take?',
    recorded: true,
    frames: parseFrames(timeline),
    asks: [
      'How long does an AEM to WordPress migration take?',
      'How long do these enterprise migrations usually take?',
    ],
  },
];

/**
 * Pure: the scenario that answers a message: the one it asks, by its
 * question or one of the follow-ups recorded to lead to it.
 *
 * @param message The visitor's message.
 */
export function scenarioFor(message: string): Scenario | undefined {
  const asked = message.trim().toLowerCase();
  return SCENARIOS.find(
    (scenario) =>
      scenario.question.toLowerCase() === asked ||
      (scenario.asks ?? []).some((ask) => ask.toLowerCase() === asked),
  );
}

/**
 * Pure: the reply to a message no recording answers: a note and the
 * scenarios' questions as follow-ups.
 */
export function fallbackFrames(): Frame[] {
  const asks = SCENARIOS.slice(0, 4).map((scenario) => JSON.stringify(scenario.question));
  return writtenFrames(
    FALLBACK_TEXT,
    `root = Reply([follow])\nfollow = Follow([${asks.join(', ')}])`,
  );
}
