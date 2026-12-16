import { createLibrary, defineComponent, type PromptOptions } from '@openuidev/lang-core';

import {
  BLOCKS_COMPONENT_GROUPS,
  BLOCKS_COMPONENT_NAMES,
  BLOCKS_COMPONENTS,
  type BlocksComponentName,
} from '@/core/blockSpecs';
import { askModelProps, handoffModelProps } from '@/core/groups';
import { TOOL_SPECS } from '@/core/tools';

/**
 * The React-free OpenUI library of ArTee's components with the building
 * blocks: every card, the layouts of the blocks family, and the blocks, in
 * groups, with no renderer. A service parses block programs with it.
 */
export const arteeBlocksCoreLibrary = createLibrary({
  root: 'Reply',
  componentGroups: BLOCKS_COMPONENT_GROUPS,
  components: BLOCKS_COMPONENT_NAMES.map((name) =>
    defineComponent({ name, ...BLOCKS_COMPONENTS[name], component: null }),
  ),
});

/**
 * Pure: the props a model writes for a component of the blocks library:
 * those of the full library, less the `id` an Ask and a Handoff get from the
 * service and a Handoff's `invite`.
 *
 * @param name The component's name.
 */
function modelProps(name: BlocksComponentName) {
  if (name === 'Ask') {
    return askModelProps;
  }
  return name === 'Handoff' ? handoffModelProps : BLOCKS_COMPONENTS[name].props;
}

/**
 * The library a model is prompted with for block programs: the blocks
 * library's components and groups in the same order, without the props only
 * the service sets.
 */
export const arteeBlocksModelLibrary = createLibrary({
  root: 'Reply',
  componentGroups: BLOCKS_COMPONENT_GROUPS,
  components: BLOCKS_COMPONENT_NAMES.map((name) =>
    defineComponent({
      name,
      props: modelProps(name),
      description: BLOCKS_COMPONENTS[name].description,
      component: null,
    }),
  ),
});

/**
 * The OpenUI Lang instructions for ArTee's components, the building blocks
 * and the data tools, built by OpenUI from the blocks model library. The
 * caller brings its own preamble, rules and examples; the tool descriptors
 * are always added.
 *
 * @param options OpenUI's prompt options, without the tools.
 */
export function arteeBlocksPrompt(options: Omit<PromptOptions, 'tools'> = {}): string {
  return arteeBlocksModelLibrary.prompt({ ...options, tools: TOOL_SPECS });
}
