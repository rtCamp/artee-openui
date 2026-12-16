import type { z } from 'zod';

import {
  actionsProps,
  askProps,
  buttonProps,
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
import { replyProps, rowProps, sectionProps, stackProps, tabsProps } from '@/core/layout';

export const COMPONENTS = {
  Reply: {
    props: replyProps,
    description: 'The cards of one reply, in order, under its text.',
  },
  Stack: {
    props: stackProps,
    description: 'Cards one under another, with an optional gap: "s", "m" or "l".',
  },
  Row: {
    props: rowProps,
    description: 'Cards that answer one part together, one under another at full width.',
  },
  Section: {
    props: sectionProps,
    description: 'A titled group of cards.',
  },
  Tabs: {
    props: tabsProps,
    description: 'Groups of cards behind tabs, each tab with its label.',
  },
  KeyPoints: {
    props: keyPointsProps,
    description: 'A short list of points, each a lead and its detail.',
  },
  Timeline: {
    props: timelineProps,
    description: 'The phases of a project in order, each with what happens.',
  },
  Compare: {
    props: compareProps,
    description: 'Two or more options side by side, row by row; highlight marks one column.',
  },
  Stats: {
    props: statsProps,
    description: 'A few figures, each a value and its label.',
  },
  Risks: {
    props: risksProps,
    description: 'Risks of a plan, each with its level and how it is handled.',
  },
  Flow: {
    props: flowProps,
    description: 'The steps of a process as a flow; key marks the central step.',
  },
  Meme: {
    props: memeProps,
    description: 'A light-hearted picture with a caption above and below it.',
  },
  Ask: {
    props: askProps,
    description: 'A question with options to pick: style "one" (default) or "multi".',
  },
  Range: {
    props: rangeProps,
    description: 'A question answered with a number between min and max.',
  },
  Follow: {
    props: followProps,
    description: 'Follow-up questions the visitor can ask next.',
  },
  Handoff: {
    props: handoffProps,
    description:
      'A form to reach the team, filled in with the brief rows so far; with invite, a button that opens it.',
  },
  Cases: {
    props: casesProps,
    description: 'Case studies with their results. Takes a "case_studies" Query result.',
  },
  Quote: {
    props: quoteProps,
    description: 'A client\'s words about us. Takes a "quote" Query result.',
  },
  Reading: {
    props: readingProps,
    description: 'Pages to read next. Takes a "reading" Query result.',
  },
  Clients: {
    props: clientsProps,
    description:
      'A wall of clients, filterable by industry. Takes a "clients" Query result and an optional $binding for the industry.',
  },
  Services: {
    props: servicesProps,
    description: 'Our service lines as tiles. Takes a "services" Query result.',
  },
  Product: {
    props: productProps,
    description: 'One product with its features. Takes a "product" Query result.',
  },
  Products: {
    props: productsProps,
    description: 'Every product, each with what it does. Takes a "products" Query result.',
  },
  Redirect: {
    props: redirectProps,
    description: 'A topic that lives on another site. Takes a "redirect" Query result.',
  },
  Ready: {
    props: readyProps,
    description: 'A readiness check answered Yes, Partly or No. Takes a "ready" Query result.',
  },
  Actions: {
    props: actionsProps,
    description: 'A row of one to four Buttons, under the cards they act on.',
  },
  Button: {
    props: buttonProps,
    description:
      'A button: its label, its action, and style "primary" or "secondary" (default). Without an action it sends its label.',
  },
} as const satisfies Record<string, { props: z.ZodObject; description: string }>;

export type ComponentName = keyof typeof COMPONENTS;

export type PropsOf<N extends ComponentName> = z.infer<(typeof COMPONENTS)[N]['props']>;

export const COMPONENT_NAMES = Object.keys(COMPONENTS) as ComponentName[];
