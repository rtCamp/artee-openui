import { createLibrary, defineComponent, type PromptOptions } from '@openuidev/lang-core';

import { COMPONENT_NAMES, COMPONENTS } from '@/core/specs';
import { TOOL_SPECS } from '@/core/tools';

/**
 * The React-free OpenUI library of ArTee's components: each component's name,
 * props and description, with no renderer. A service parses and prompts with
 * it; the React library is built from the same list, so the two agree.
 */
export const arteeCoreLibrary = createLibrary({
  root: 'Reply',
  components: COMPONENT_NAMES.map((name) =>
    defineComponent({ name, ...COMPONENTS[name], component: null }),
  ),
});

/**
 * The OpenUI Lang instructions for ArTee's components and data tools, built by
 * OpenUI from the library. The caller brings its own preamble, rules and
 * examples; the tool descriptors are always added.
 *
 * @param options OpenUI's prompt options, without the tools.
 */
export function arteeCorePrompt(options: Omit<PromptOptions, 'tools'> = {}): string {
  return arteeCoreLibrary.prompt({ ...options, tools: TOOL_SPECS });
}
