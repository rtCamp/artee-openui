import { createLibrary, defineComponent, type PromptOptions } from '@openuidev/lang-core';

import { askModelProps, COMPONENT_GROUPS, handoffModelProps } from '@/core/groups';
import { COMPONENT_NAMES, COMPONENTS, type ComponentName } from '@/core/specs';
import { TOOL_SPECS } from '@/core/tools';

/**
 * The React-free OpenUI library of ArTee's components: each component's name,
 * props and description, in groups, with no renderer. A service parses with
 * it, final programs included; the React library is built from the same
 * list, so the two agree.
 */
export const arteeCoreLibrary = createLibrary({
  root: 'Reply',
  componentGroups: COMPONENT_GROUPS,
  components: COMPONENT_NAMES.map((name) =>
    defineComponent({ name, ...COMPONENTS[name], component: null }),
  ),
});

/**
 * Pure: the props a model writes for a component: those of the full library,
 * less the `id` an Ask and a Handoff get from the service and a Handoff's
 * `invite`.
 *
 * @param name The component's name.
 */
function modelProps(name: ComponentName) {
  if (name === 'Ask') {
    return askModelProps;
  }
  return name === 'Handoff' ? handoffModelProps : COMPONENTS[name].props;
}

/**
 * The library a model is prompted with: the core library's components and
 * groups in the same order, without the props only the service sets.
 */
export const arteeModelLibrary = createLibrary({
  root: 'Reply',
  componentGroups: COMPONENT_GROUPS,
  components: COMPONENT_NAMES.map((name) =>
    defineComponent({
      name,
      props: modelProps(name),
      description: COMPONENTS[name].description,
      component: null,
    }),
  ),
});

/**
 * The OpenUI Lang instructions for ArTee's components and data tools, built by
 * OpenUI from the model-facing library. The caller brings its own preamble,
 * rules and examples; the tool descriptors are always added.
 *
 * @param options OpenUI's prompt options, without the tools.
 */
export function arteeCorePrompt(options: Omit<PromptOptions, 'tools'> = {}): string {
  return arteeModelLibrary.prompt({ ...options, tools: TOOL_SPECS });
}
