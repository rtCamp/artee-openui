import { createContext, useContext } from 'react';

export const InPanel = createContext(false);

/**
 * Whether the card or block being drawn stands inside a Panel, which draws
 * the surface and the one title for everything in it.
 */
export function useInPanel(): boolean {
  return useContext(InPanel);
}
