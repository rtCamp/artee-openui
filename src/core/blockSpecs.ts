import type { ComponentGroup } from '@openuidev/lang-core';
import type { z } from 'zod';

import {
  accordionProps,
  badgeProps,
  barsProps,
  blockLayouts,
  calloutProps,
  dividerProps,
  factsProps,
  featureProps,
  gridProps,
  headingProps,
  heroProps,
  listProps,
  meterProps,
  panelProps,
  prosConsProps,
  statProps,
  stepsProps,
  textProps,
} from '@/core/blocks';
import { COMPONENT_GROUPS } from '@/core/groups';
import { COMPONENT_NAMES, COMPONENTS, type ComponentName } from '@/core/specs';

type Spec = { props: z.ZodObject; description: string };

export const BLOCK_COMPONENTS = {
  Panel: {
    props: panelProps,
    description:
      'A card made of blocks: a surface holding blocks or cards, with an optional title and eyebrow; tone "plain" (default), "soft", "accent" or "dark".',
  },
  Grid: {
    props: gridProps,
    description:
      'Panels or blocks side by side in 2 (default), 3 or 4 columns, one column on narrow screens.',
  },
  Heading: {
    props: headingProps,
    description: 'A heading with an optional eyebrow above it; size "m" (default) or "l".',
  },
  Text: {
    props: textProps,
    description: 'A paragraph of plain text; tone "body" (default), "muted" or "lead".',
  },
  Stat: {
    props: statProps,
    description:
      'One figure: its value, its label, an optional note, icon and trend "up", "down" or "flat".',
  },
  Badge: {
    props: badgeProps,
    description: 'A short label; tone "neutral" (default), "accent", "success" or "warning".',
  },
  Callout: {
    props: calloutProps,
    description:
      'A highlighted note: a title, optional text and icon; tone "info" (default), "success", "warning" or "accent".',
  },
  List: {
    props: listProps,
    description:
      'Short items in a list; marker "bullet" (default), "check", "cross", "number" or "arrow".',
  },
  Meter: {
    props: meterProps,
    description: 'A level from 0 to 100 drawn as a bar, with its label and an optional note.',
  },
  Facts: {
    props: factsProps,
    description: 'Label and value pairs, one per row.',
  },
  Feature: {
    props: featureProps,
    description: 'An icon tile with a title and one line of text.',
  },
  Divider: {
    props: dividerProps,
    description: 'A thin line between blocks.',
  },
  Hero: {
    props: heroProps,
    description:
      'A large lead statement for the top of a screen: a title, optional text and eyebrow; tone "plain" (default), "accent" or "dark".',
  },
  Steps: {
    props: stepsProps,
    description:
      'Numbered steps, each a title and optional text; orientation "column" (default) or "row", which stacks on narrow screens.',
  },
  Accordion: {
    props: accordionProps,
    description: 'Rows a visitor opens one at a time, each a title and its text; the first opens.',
  },
  ProsCons: {
    props: prosConsProps,
    description:
      'Two short lists side by side, ticked pros and crossed cons, with optional labels for each.',
  },
  Bars: {
    props: barsProps,
    description:
      'Labelled bars with an optional title: each value from 0 to 100 sets a width, display the text shown.',
  },
} as const satisfies Record<string, Spec>;

export type BlockName = keyof typeof BLOCK_COMPONENTS;

export type BlockPropsOf<N extends BlockName> = z.infer<(typeof BLOCK_COMPONENTS)[N]['props']>;

export const BLOCK_NAMES: readonly BlockName[] = Object.keys(BLOCK_COMPONENTS) as BlockName[];

export const BLOCK_CONTAINERS = ['Panel', 'Grid'] as const satisfies readonly BlockName[];

export type BlocksComponentName = ComponentName | BlockName;

export const BLOCKS_COMPONENT_NAMES: readonly BlocksComponentName[] = [
  ...COMPONENT_NAMES,
  ...BLOCK_NAMES,
];

export const BLOCKS_COMPONENTS: Record<BlocksComponentName, Spec> = {
  ...COMPONENTS,
  Reply: { ...COMPONENTS.Reply, props: blockLayouts.reply },
  Stack: { ...COMPONENTS.Stack, props: blockLayouts.stack },
  Row: { ...COMPONENTS.Row, props: blockLayouts.row },
  Section: { ...COMPONENTS.Section, props: blockLayouts.section },
  Tabs: { ...COMPONENTS.Tabs, props: blockLayouts.tabs },
  ...BLOCK_COMPONENTS,
};

export const BLOCKS_COMPONENT_GROUPS: ComponentGroup[] = COMPONENT_GROUPS.flatMap((group) =>
  group.name === 'Layout'
    ? [
        group,
        {
          name: 'Blocks',
          components: [...BLOCK_NAMES],
          notes: [
            'Blocks compose a new layout for an answer no card fits: pick the blocks that show it best.',
            'A Panel groups blocks, and may hold cards, into one card; a Grid lays panels or blocks side by side.',
            "A Panel's title is its only title: a card inside it drops its own frame and title, so do not open a titled Panel with a Heading.",
            'Keep nesting shallow: a Grid of Panels of blocks, no deeper.',
            'Block text is plain: no markdown.',
          ],
        },
      ]
    : [group],
);
