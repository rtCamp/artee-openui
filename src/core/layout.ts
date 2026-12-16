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

const CARDS = [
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
];

/**
 * Builds a family of Reply and the layouts, with the children they hold:
 * the family's own layouts, every card, then the extra members, in order.
 * Each family has its own schema objects, as OpenUI names a component by
 * its props schema within one library.
 *
 * @param extra The members a layout holds besides the layouts and the cards,
 *              read on first use, as they may refer back to the family.
 */
export function layoutFamily(extra: () => readonly z.ZodType[]) {
  let children: z.ZodArray<z.ZodType> | undefined;

  /**
   * What a layout of the family holds, in order. Built on first use, as the
   * layouts and this list refer to each other.
   */
  const childList = (): z.ZodArray<z.ZodType> => {
    if (children === undefined) {
      const members: z.ZodType[] = [stack, row, section, tabs, ...CARDS, ...extra()];
      children = z.array(z.union(members));
    }
    return children;
  };

  const reply = z.object({
    get children() {
      return childList();
    },
  });

  const stack: z.ZodObject = z.object({
    get children() {
      return childList();
    },
    gap: z.enum(['s', 'm', 'l']).optional(),
  });

  const row: z.ZodObject = z.object({
    get children() {
      return childList();
    },
  });

  const section: z.ZodObject = z.object({
    title: z.string(),
    get children() {
      return childList();
    },
  });

  const tabs: z.ZodObject = z.object({
    tabs: z.array(
      z.object({
        label: z.string(),
        get children() {
          return childList();
        },
      }),
    ),
  });

  return { reply, stack, row, section, tabs, children: childList };
}

const cards = layoutFamily(() => []);

export const replyProps = cards.reply;

export const stackProps: z.ZodObject = cards.stack;

export const rowProps: z.ZodObject = cards.row;

export const sectionProps: z.ZodObject = cards.section;

export const tabsProps: z.ZodObject = cards.tabs;
