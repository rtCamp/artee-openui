import { action } from '@openuidev/lang-core';
import { z } from 'zod';

export const metric = z.object({ value: z.string(), label: z.string() });

export const briefRow = z.object({ label: z.string(), value: z.string() });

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

export const compareProps = z.object({
  title: z.string().optional(),
  columns: z.array(z.string()),
  rows: z.array(z.object({ label: z.string(), values: z.array(z.string()) })),
  highlight: z.number().optional(),
});

export const statsProps = z.object({
  title: z.string().optional(),
  items: z.array(metric),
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

export const memeProps = z.object({
  top: z.string(),
  bottom: z.string(),
  prop: z.enum(['pizza', 'sheet']).optional(),
  pose: z.enum(['needs', 'working']).optional(),
});

export const askProps = z.object({
  q: z.string(),
  style: z.enum(['one', 'multi']).optional(),
  about: z.string().optional(),
  options: z.array(z.string()),
  id: z.string().optional(),
});

export const rangeProps = z.object({
  q: z.string(),
  min: z.number(),
  max: z.number(),
  step: z.number().optional(),
  value: z.number().optional(),
  unit: z.string(),
  unit1: z.string().optional(),
  about: z.string().optional(),
});

export const followProps = z.object({
  items: z.array(z.string()),
});

export const handoffProps = z.object({
  rows: z.array(briefRow).optional(),
  id: z.string().optional(),
  invite: z.boolean().optional(),
});

export const buttonProps = z.object({
  label: z.string(),
  action: action().optional(),
  style: z.enum(['primary', 'secondary']).optional(),
});

export const actionsProps = z.object({
  buttons: z.array(buttonProps),
});
