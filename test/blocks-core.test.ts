import { createParser, type ElementNode } from '@openuidev/lang-core';
import { describe, expect, it } from 'vitest';

import {
  arteeBlocksCoreLibrary,
  arteeBlocksModelLibrary,
  arteeBlocksPrompt,
} from '@/core/blocksLibrary';
import {
  BLOCK_COMPONENTS,
  BLOCK_CONTAINERS,
  BLOCK_NAMES,
  BLOCKS_COMPONENT_GROUPS,
  BLOCKS_COMPONENT_NAMES,
} from '@/core/blockSpecs';
import { arteeCoreLibrary, arteeCorePrompt, arteeModelLibrary } from '@/core/library';
import { COMPONENT_NAMES } from '@/core/specs';
import { TOOL_NAMES } from '@/core/tools';
import { BLOCKS_PROGRAM, MORE_BLOCKS, MORE_PROGRAM } from './blocks-fixtures';

const CARD_CHILDREN = [
  'Stack',
  'Row',
  'Section',
  'Tabs',
  'KeyPoints',
  'Timeline',
  'Compare',
  'Stats',
  'Risks',
  'Flow',
  'Meme',
  'Ask',
  'Range',
  'Follow',
  'Handoff',
  'Cases',
  'Quote',
  'Reading',
  'Clients',
  'Services',
  'Product',
  'Products',
  'Redirect',
  'Ready',
  'Actions',
];

const children = (node: ElementNode | null): ElementNode[] =>
  (node?.props['children'] as ElementNode[] | undefined) ?? [];

describe('the default prompt', () => {
  it('has none of the blocks', () => {
    const prompt = arteeCorePrompt();
    for (const name of BLOCK_NAMES) {
      expect(prompt).not.toContain(`\n${name}(`);
    }
    expect(prompt).not.toContain('Panel(');
    expect(prompt).not.toContain('Callout(');
    expect(prompt).not.toContain('Grid(');
    expect(prompt).not.toContain('### Blocks');
  });

  it('keeps the layouts holding the cards alone, in their order', () => {
    const reply = arteeCoreLibrary.toSpec().components['Reply'];
    expect(reply?.signature).toBe(`Reply(children: (${CARD_CHILDREN.join(' | ')})[])`);
    expect(Object.keys(arteeModelLibrary.components)).toEqual(COMPONENT_NAMES);
  });
});

describe('the blocks library', () => {
  it('lists every card, then the blocks, with a Blocks group after the layouts', () => {
    expect(BLOCK_NAMES).toEqual([
      'Panel',
      'Grid',
      'Heading',
      'Text',
      'Stat',
      'Badge',
      'Callout',
      'List',
      'Meter',
      'Facts',
      'Feature',
      'Divider',
      'Hero',
      'Steps',
      'Accordion',
      'ProsCons',
      'Bars',
    ]);
    expect(BLOCK_CONTAINERS).toEqual(['Panel', 'Grid']);
    expect(Object.keys(BLOCK_COMPONENTS)).toEqual(BLOCK_NAMES);
    expect(Object.keys(arteeBlocksCoreLibrary.components)).toEqual([...BLOCKS_COMPONENT_NAMES]);
    expect(Object.keys(arteeBlocksModelLibrary.components)).toEqual([...BLOCKS_COMPONENT_NAMES]);
    expect(BLOCKS_COMPONENT_GROUPS.map((group) => group.name)).toEqual([
      'Root',
      'Layout',
      'Blocks',
      'Content',
      'Data',
      'Actions',
      'End',
    ]);
    expect(BLOCKS_COMPONENT_GROUPS.flatMap((group) => group.components).sort()).toEqual(
      [...BLOCKS_COMPONENT_NAMES].sort(),
    );
  });

  it('lets a layout and a container hold the cards, the layouts and the blocks', () => {
    const specs = arteeBlocksCoreLibrary.toSpec().components;
    const union = `(${[...CARD_CHILDREN, ...BLOCK_NAMES].join(' | ')})[]`;
    expect(specs['Reply']?.signature).toBe(`Reply(children: ${union})`);
    expect(specs['Panel']?.signature).toBe(
      `Panel(children: ${union}, title?: string, eyebrow?: string, tone?: "plain" | "soft" | "accent" | "dark")`,
    );
    expect(specs['Grid']?.signature).toBe(`Grid(children: ${union}, columns?: 2 | 3 | 4)`);
  });

  it('prompts a model with the blocks and the Blocks group', () => {
    const prompt = arteeBlocksPrompt({ preamble: 'Answer with cards.' });
    expect(prompt.startsWith('Answer with cards.')).toBe(true);
    expect(prompt).toContain('### Blocks');
    for (const name of BLOCK_NAMES) {
      expect(prompt).toContain(`\n${name}(`);
    }
    expect(prompt).toContain('\nHeading(text: string, eyebrow?: string, size?: "m" | "l")');
    expect(prompt).toContain('\nDivider()');
    for (const name of MORE_BLOCKS) {
      expect(prompt).toContain(`${name}(`);
    }
    expect(prompt).toContain(
      '\nSteps(items: {title: string, text?: string}[], orientation?: "row" | "column")',
    );
    expect(prompt).toContain(
      '\nBars(items: {label: string, value: number, display?: string}[], title?: string)',
    );
    expect(prompt).toContain('\nAsk(q: string, style?: "one" | "multi", about?: string, options:');
    expect(prompt).not.toContain('invite?: boolean');
    for (const name of TOOL_NAMES) {
      expect(prompt).toContain(`- ${name}(`);
    }
  });
});

describe('a block program', () => {
  it('parses clean against the blocks library', () => {
    const result = createParser(arteeBlocksCoreLibrary.toJSONSchema(), 'Reply').parse(
      BLOCKS_PROGRAM,
    );
    expect(result.meta.errors).toEqual([]);
    expect(result.meta.unresolved).toEqual([]);
    const root = children(result.root);
    expect(root.map((node) => node.typeName)).toEqual(['Heading', 'Grid', 'Callout']);
    const panels = children(root[1] ?? null);
    expect(panels.map((node) => node.typeName)).toEqual(['Panel', 'Panel']);
    expect(children(panels[1] ?? null).map((node) => node.typeName)).toEqual([
      'Feature',
      'Facts',
      'Badge',
      'Divider',
      'Text',
      'KeyPoints',
    ]);
    expect(panels[0]?.props).toMatchObject({ title: 'Speed', tone: 'accent' });
  });

  it('parses the newer blocks clean against the blocks library', () => {
    const result = createParser(arteeBlocksCoreLibrary.toJSONSchema(), 'Reply').parse(MORE_PROGRAM);
    expect(result.meta.errors).toEqual([]);
    expect(result.meta.unresolved).toEqual([]);
    const root = children(result.root);
    expect(root.map((node) => node.typeName)).toEqual(['Hero', 'Grid', 'Accordion']);
    const panels = children(root[1] ?? null);
    expect(children(panels[1] ?? null).map((node) => node.typeName)).toEqual(['Bars', 'ProsCons']);
    expect(root[0]?.props).toMatchObject({ title: 'A faster site in six weeks', tone: 'dark' });
  });

  it('does not parse against the default library', () => {
    const result = createParser(arteeCoreLibrary.toJSONSchema(), 'Reply').parse(BLOCKS_PROGRAM);
    expect(result.meta.errors.some((error) => error.code === 'unknown-component')).toBe(true);
  });
});
