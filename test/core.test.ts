import { createParser, type ElementNode } from '@openuidev/lang-core';
import { describe, expect, it } from 'vitest';

import { arteeBlocksCoreLibrary } from '@/core/blocksLibrary';
import { BLOCKS_COMPONENT_NAMES } from '@/core/blockSpecs';
import { COMPONENT_GROUPS } from '@/core/groups';
import { arteeCoreLibrary, arteeCorePrompt, arteeModelLibrary } from '@/core/library';
import { finalProgram } from '@/core/program';
import { cardsToOpenUI } from '@/core/serialize';
import { COMPONENT_NAMES } from '@/core/specs';
import { TOOL_NAMES, TOOL_SPECS } from '@/core/tools';
import { arteeLibrary } from '@/library';
import { LEGACY, PROGRAM } from './fixtures';

const parse = (program: string) =>
  createParser(arteeCoreLibrary.toJSONSchema(), 'Reply').parse(program);

const children = (node: ElementNode | null): ElementNode[] =>
  (node?.props['children'] as ElementNode[] | undefined) ?? [];

describe('the core and React libraries', () => {
  it('have the same components, in the same order, with the same props and groups', () => {
    expect(Object.keys(arteeCoreLibrary.components)).toEqual(COMPONENT_NAMES);
    expect(Object.keys(arteeLibrary.components)).toEqual([...BLOCKS_COMPONENT_NAMES]);
    expect(arteeLibrary.root).toBe(arteeCoreLibrary.root);
    expect(arteeLibrary.toJSONSchema().$defs).toEqual(arteeBlocksCoreLibrary.toJSONSchema().$defs);
    expect(arteeLibrary.toSpec().components).toEqual(arteeBlocksCoreLibrary.toSpec().components);
    expect(arteeLibrary.componentGroups).toEqual(arteeBlocksCoreLibrary.componentGroups);
    expect(arteeModelLibrary.componentGroups).toEqual(COMPONENT_GROUPS);
    expect(COMPONENT_GROUPS.flatMap((group) => group.components).sort()).toEqual(
      [...COMPONENT_NAMES].sort(),
    );
  });

  it('draw every card of the core library under the same signature', () => {
    const core = arteeCoreLibrary.toSpec().components;
    const react = arteeLibrary.toSpec().components;
    const layouts = new Set(['Reply', 'Stack', 'Row', 'Section', 'Tabs']);
    for (const name of COMPONENT_NAMES.filter((name) => !layouts.has(name))) {
      expect(react[name]).toEqual(core[name]);
    }
  });

  it('type the actions only the React side sends, without adding them to the prompt', () => {
    expect(Object.keys(arteeLibrary.actions)).toEqual(['ArteeSkip', 'ArteeHandoff']);
    expect(arteeCorePrompt()).not.toContain('ArteeSkip');
  });

  it('prompt a model without the props only the service sets', () => {
    const model = arteeModelLibrary.toSpec().components;
    expect(model['Ask']?.signature).toMatch(
      /^Ask\(q: string, style\?: "one" \| "multi", about\?: string, options: string\[\]\)/,
    );
    expect(model['Handoff']?.signature).toMatch(
      /^Handoff\(rows\?: \{label: string, value: string\}\[\]\)/,
    );
    expect(Object.keys(model)).toEqual(COMPONENT_NAMES);
    expect(model['Cases']?.signature).toMatch(/^Cases\(data: CasesData\)/);
    expect(model['Stats']?.signature).toContain('{value: string, label: string}[]');
  });

  it('take each prop in the order the model writes it', () => {
    const signatures = arteeCoreLibrary.toSpec().components;
    expect(signatures['Ask']?.signature).toMatch(
      /^Ask\(q: string, style\?: "one" \| "multi", about\?: string, options: string\[\], id\?: string\)/,
    );
    expect(signatures['Section']?.signature).toMatch(/^Section\(title: string, children: /);
    expect(signatures['Clients']?.signature).toMatch(/^Clients\(data: .*, industry\?: \$binding/);
    expect(signatures['Handoff']?.signature).toMatch(
      /^Handoff\(rows\?: .*, id\?: string, invite\?: boolean\)/,
    );
  });
});

describe('the prompt', () => {
  it('lists every data tool with its arguments', () => {
    const prompt = arteeCorePrompt({ preamble: 'Answer with cards.' });
    expect(prompt.startsWith('Answer with cards.')).toBe(true);
    for (const name of TOOL_NAMES) {
      expect(prompt).toContain(`- ${name}(`);
    }
    expect(TOOL_SPECS.map((tool) => tool.name)).toEqual(TOOL_NAMES);
    expect(prompt).not.toMatch(/cloud/i);
    expect(prompt).toContain('write the Query line first');
  });

  it('gives a tool that can find nothing a null result and a null Query default', () => {
    const prompt = arteeCorePrompt();
    for (const name of ['quote', 'product', 'redirect', 'ready'] as const) {
      const spec = TOOL_SPECS.find((tool) => tool.name === name);
      expect(JSON.stringify(spec?.outputSchema)).toContain('"null"');
      expect(prompt).toContain(`- ${name}: \`null\``);
    }
    expect(prompt).toContain('- case_studies: `{"items":[]}`');
  });
});

describe('a program', () => {
  it('parses layouts, their cards and the Query-backed cards', () => {
    const result = parse(PROGRAM);
    expect(result.meta.errors).toEqual([]);
    const root = children(result.root);
    expect(root.map((node) => node.typeName)).toEqual(['Section', 'Tabs', 'Ask', 'Follow']);
    const row = children(root[0] ?? null)[0];
    expect(children(row ?? null).map((node) => node.typeName)).toEqual(['KeyPoints', 'Flow']);
    expect(result.queryStatements.map((query) => query.statementId)).toEqual(['found', 'wall']);
    expect(Object.keys(result.stateDeclarations)).toContain('$industry');
    expect(root[2]?.props).toMatchObject({ q: 'Which platform runs your site?', style: 'one' });
  });

  it('swaps to the final program by statement, dropping what its root leaves out', () => {
    const streamed = 'root = Reply([a, b])\na = Follow(["One"])\nb = Follow(["Two"])';
    const merged = finalProgram(streamed, 'root = Reply([a])\na = Follow(["One more"])');
    const root = children(parse(merged).root);
    expect(root.map((node) => node.props['items'])).toEqual([['One more']]);
    expect(finalProgram('', 'root = Reply([])')).toBe('root = Reply([])');
  });
});

describe('cards stored before programs', () => {
  it('become a program of the components that draw them', () => {
    const result = parse(cardsToOpenUI(LEGACY));
    const root = children(result.root);
    expect(root.map((node) => node.typeName)).toEqual([
      'Compare',
      'Ask',
      'Quote',
      'Range',
      'Follow',
      'Handoff',
    ]);
    expect(root[1]?.props).toMatchObject({
      q: 'Which platform runs your site?',
      style: 'one',
      options: ['WordPress', 'Another CMS'],
      id: 'q1',
    });
    expect(root[2]?.props['data']).toMatchObject({ name: 'Sam Lee' });
    expect(root[3]?.props).toMatchObject({ q: 'How many sites?', unit1: 'site' });
    expect(root[5]?.props).toMatchObject({
      id: 'h1',
      rows: [{ label: 'Project' }],
      invite: false,
    });
  });
});
