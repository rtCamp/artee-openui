import { z } from 'zod';

import { layoutFamily } from '@/core/layout';

export const BLOCK_ICONS = [
  'zap',
  'shield',
  'gauge',
  'rocket',
  'layers',
  'users',
  'globe',
  'clock',
  'check',
  'alert',
  'trending-up',
  'database',
  'code',
  'layout',
  'search',
  'lock',
  'sparkles',
  'workflow',
  'server',
  'dollar',
  'calendar',
  'target',
  'puzzle',
  'message',
] as const;

export type BlockIcon = (typeof BLOCK_ICONS)[number];

export const blockIcon = z.enum(BLOCK_ICONS);

export const panelProps: z.ZodObject = z.object({
  get children() {
    return blockLayouts.children();
  },
  title: z.string().optional(),
  eyebrow: z.string().optional(),
  tone: z.enum(['plain', 'soft', 'accent', 'dark']).optional(),
});

export const gridProps: z.ZodObject = z.object({
  get children() {
    return blockLayouts.children();
  },
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
});

export const headingProps = z.object({
  text: z.string(),
  eyebrow: z.string().optional(),
  size: z.enum(['m', 'l']).optional(),
});

export const textProps = z.object({
  text: z.string(),
  tone: z.enum(['body', 'muted', 'lead']).optional(),
});

export const statProps = z.object({
  value: z.string(),
  label: z.string(),
  note: z.string().optional(),
  icon: blockIcon.optional(),
  trend: z.enum(['up', 'down', 'flat']).optional(),
});

export const badgeProps = z.object({
  text: z.string(),
  tone: z.enum(['neutral', 'accent', 'success', 'warning']).optional(),
});

export const calloutProps = z.object({
  title: z.string(),
  text: z.string().optional(),
  tone: z.enum(['info', 'success', 'warning', 'accent']).optional(),
  icon: blockIcon.optional(),
});

export const listProps = z.object({
  items: z.array(z.string()),
  marker: z.enum(['bullet', 'check', 'cross', 'number', 'arrow']).optional(),
});

export const meterProps = z.object({
  label: z.string(),
  value: z.number(),
  note: z.string().optional(),
});

export const factsProps = z.object({
  rows: z.array(z.object({ label: z.string(), value: z.string() })),
});

export const featureProps = z.object({
  icon: blockIcon,
  title: z.string(),
  text: z.string(),
});

export const dividerProps = z.object({});

export const heroProps = z.object({
  title: z.string(),
  text: z.string().optional(),
  eyebrow: z.string().optional(),
  tone: z.enum(['plain', 'accent', 'dark']).optional(),
});

export const stepsProps = z.object({
  items: z.array(z.object({ title: z.string(), text: z.string().optional() })),
  orientation: z.enum(['row', 'column']).optional(),
});

export const accordionProps = z.object({
  items: z.array(z.object({ title: z.string(), text: z.string() })),
});

export const prosConsProps = z.object({
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  prosLabel: z.string().optional(),
  consLabel: z.string().optional(),
});

export const barsProps = z.object({
  items: z.array(
    z.object({ label: z.string(), value: z.number(), display: z.string().optional() }),
  ),
  title: z.string().optional(),
});

export const blockLayouts = layoutFamily(() => [
  panelProps,
  gridProps,
  headingProps,
  textProps,
  statProps,
  badgeProps,
  calloutProps,
  listProps,
  meterProps,
  factsProps,
  featureProps,
  dividerProps,
  heroProps,
  stepsProps,
  accordionProps,
  prosConsProps,
  barsProps,
]);
