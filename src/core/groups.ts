import type { ComponentGroup } from '@openuidev/lang-core';

import { askProps, handoffProps } from '@/core/content';

export const COMPONENT_GROUPS: ComponentGroup[] = [
  {
    name: 'Root',
    components: ['Reply'],
    notes: ["Reply holds the reply's cards in reading order."],
  },
  {
    name: 'Layout',
    components: ['Stack', 'Row', 'Section', 'Tabs'],
    notes: ['A layout holds cards and may hold another layout; keep it to two levels.'],
  },
  {
    name: 'Content',
    components: ['KeyPoints', 'Timeline', 'Compare', 'Stats', 'Risks', 'Flow', 'Meme'],
    notes: ["A content card's props are written in full in the program."],
  },
  {
    name: 'Data',
    components: [
      'Cases',
      'Quote',
      'Reading',
      'Clients',
      'Services',
      'Product',
      'Products',
      'Redirect',
      'Ready',
    ],
    notes: [
      'A data card takes one Query result: write the Query line first, then the card that reads it.',
      "A Query's default is its tool's empty value.",
    ],
  },
  {
    name: 'Actions',
    components: ['Actions', 'Button'],
    notes: [
      "A Button takes one @step, or Action([...]) for several: @ToAssistant(message) asks the next question in the visitor's words, @OpenUrl(url) opens a page on the site, @Set($variable, value) or @Reset($variable) changes a filter.",
      'Setting a $variable changes every card and Query that reads it, e.g. Button("Retail clients", @Set($industry, "Retail")) filters Clients(wall, $industry).',
      'Write @ToAssistant with its message alone: a context is dropped.',
    ],
  },
  {
    name: 'End',
    components: ['Ask', 'Range', 'Follow', 'Handoff'],
    notes: ['These come last in a reply, after its other cards.'],
  },
];

export const askModelProps = askProps.omit({ id: true });

export const handoffModelProps = handoffProps.omit({ id: true, invite: true });
