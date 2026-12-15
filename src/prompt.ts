import type { PromptOptions } from '@openuidev/lang-core';

import type { ArteeLibrary } from './library.js';

/**
 * The instructions that teach a model to answer in ArTee's components, as
 * OpenUI Lang, built by OpenUI from the library's components and their props.
 * The text does not change between turns, so a provider can cache it.
 *
 * @param library The library from `createArteeLibrary()`.
 * @param options OpenUI's prompt options (a preamble, examples, extra rules).
 */
export function arteePrompt(library: ArteeLibrary, options?: PromptOptions): string {
  return library.prompt(options);
}
