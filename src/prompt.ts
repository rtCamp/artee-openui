import type { PromptOptions } from '@openuidev/lang-core';

import { arteeLibrary } from './library.js';

/**
 * The instructions that teach a model to answer in ArTee's components, as
 * OpenUI Lang, built by OpenUI from the library's components and their props.
 * The text does not change between turns, so a provider can cache it.
 *
 * @param options OpenUI's prompt options (a preamble, examples, extra rules).
 */
export function arteePrompt(options?: PromptOptions): string {
  return arteeLibrary.prompt(options);
}
