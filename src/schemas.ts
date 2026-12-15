import { z } from 'zod';

const metric = z.object({ value: z.string(), label: z.string() });

export const compareProps = z.object({
  title: z.string().optional(),
  columns: z.array(z.string()),
  rows: z.array(z.object({ label: z.string(), values: z.array(z.string()) })),
  highlight: z.number().optional(),
});

export const keyPointsProps = z.object({
  title: z.string().optional(),
  points: z.array(z.object({ lead: z.string(), detail: z.string() })),
});

export const timelineProps = z.object({
  title: z.string().optional(),
  phases: z.array(
    z.object({ name: z.string(), duration: z.string().optional(), detail: z.string() }),
  ),
});

export const statsProps = z.object({
  title: z.string().optional(),
  items: z.array(metric),
});

export const casesProps = z.object({
  items: z.array(
    z.object({
      url: z.string(),
      title: z.string(),
      client: z.string(),
      industry: z.string().optional(),
      summary: z.string().optional(),
      metrics: z.array(metric),
      match: z.string().optional(),
    }),
  ),
});

export const quoteProps = z.object({
  text: z.string(),
  name: z.string(),
  role: z.string().optional(),
  url: z.string(),
});

export const readingProps = z.object({
  title: z.string().optional(),
  items: z.array(
    z.object({
      url: z.string(),
      title: z.string(),
      type: z.string(),
      minutes: z.number().optional(),
    }),
  ),
});

export const risksProps = z.object({
  title: z.string().optional(),
  items: z.array(
    z.object({ level: z.enum(['high', 'medium', 'low']), risk: z.string(), fix: z.string() }),
  ),
});

export const flowProps = z.object({
  title: z.string().optional(),
  nodes: z.array(z.object({ name: z.string(), detail: z.string().optional() })),
  key: z.number().optional(),
});

export const askProps = z.object({
  id: z.string(),
  question: z.string(),
  style: z.enum(['single', 'multi', 'chips']),
  options: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      hint: z.string().optional(),
      icon: z.string().optional(),
    }),
  ),
  about: z.string().optional(),
});

export const suggestionsProps = z.object({
  items: z.array(z.object({ label: z.string(), icon: z.string().optional() })),
});

export const handoffProps = z.object({
  id: z.string(),
  rows: z.array(z.object({ label: z.string(), value: z.string() })),
  invite: z.boolean().optional(),
});

export const cardProps = z.object({
  kind: z.string(),
  data: z.record(z.string(), z.unknown()),
});

/** Each card kind with its own component, and the props that component takes. */
export const CARD_SCHEMAS = {
  compare: compareProps,
  keypoints: keyPointsProps,
  timeline: timelineProps,
  stats: statsProps,
  cases: casesProps,
  quote: quoteProps,
  reading: readingProps,
  risks: risksProps,
  flow: flowProps,
  ask: askProps,
  suggestions: suggestionsProps,
  handoff: handoffProps,
} as const;

export type ModelledKind = keyof typeof CARD_SCHEMAS;

export type CardOf<K extends ModelledKind> = { kind: K } & z.infer<(typeof CARD_SCHEMAS)[K]>;

/** A card as the ArTee service sends it: a `kind` and its fields. */
export interface WireCard {
  kind: string;
  [field: string]: unknown;
}
