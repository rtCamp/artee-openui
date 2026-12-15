import { mergeStatements } from '@openuidev/lang-core';

/**
 * Pure: the program to show once a reply is final: the final program's
 * statements merged over the streamed ones by name, so a patch that replaces
 * the root and changes a few cards applies as well as a whole program does.
 * Statements the final root no longer reaches are left out when drawn.
 *
 * @param streamed The program as it streamed.
 * @param final    The final program, or a patch of its changed statements.
 */
export function finalProgram(streamed: string, final: string): string {
  return streamed.trim() === '' ? final : mergeStatements(streamed, final, 'root');
}
