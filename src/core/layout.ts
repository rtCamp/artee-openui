import { z } from 'zod';

import {
  actionsProps,
  askProps,
  compareProps,
  flowProps,
  followProps,
  handoffProps,
  keyPointsProps,
  memeProps,
  rangeProps,
  risksProps,
  statsProps,
  timelineProps,
} from '@/core/content';
import {
  casesProps,
  clientsProps,
  productProps,
  productsProps,
  quoteProps,
  readingProps,
  readyProps,
  redirectProps,
  servicesProps,
} from '@/core/data';

let children: z.ZodArray<z.ZodType> | undefined;

/**
 * What a layout holds: any card or another layout, in order. Built on first
 * use, as the layouts and this list refer to each other.
 */
function childList(): z.ZodArray<z.ZodType> {
  children ??= z.array(
    z.union([
      stackProps,
      rowProps,
      sectionProps,
      tabsProps,
      keyPointsProps,
      timelineProps,
      compareProps,
      statsProps,
      risksProps,
      flowProps,
      memeProps,
      askProps,
      rangeProps,
      followProps,
      handoffProps,
      casesProps,
      quoteProps,
      readingProps,
      clientsProps,
      servicesProps,
      productProps,
      productsProps,
      redirectProps,
      readyProps,
      actionsProps,
    ]),
  );
  return children;
}

export const replyProps = z.object({
  get children() {
    return childList();
  },
});

export const stackProps: z.ZodObject = z.object({
  get children() {
    return childList();
  },
  gap: z.enum(['s', 'm', 'l']).optional(),
});

export const rowProps: z.ZodObject = z.object({
  get children() {
    return childList();
  },
});

export const sectionProps: z.ZodObject = z.object({
  title: z.string(),
  get children() {
    return childList();
  },
});

export const tabsProps: z.ZodObject = z.object({
  tabs: z.array(
    z.object({
      label: z.string(),
      get children() {
        return childList();
      },
    }),
  ),
});
