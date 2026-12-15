import { useEffect, useRef } from 'react';

const TYPING = 'input, textarea, select, [contenteditable="true"]';
const MODAL = '[aria-modal="true"], dialog[open]';

/**
 * Pure: the option a key press picks, counting from 1, or -1 for none.
 *
 * @param key   The pressed key.
 * @param count How many options there are.
 */
export function numberKeyIndex(key: string, count: number): number {
  if (!/^[1-9]$/.test(key)) {
    return -1;
  }
  const index = Number(key) - 1;
  return index < count ? index : -1;
}

/**
 * Pick an option with its number key, 1 to 9, while `active`: not while the
 * visitor types in a field, holds a modifier key or has a dialog open.
 *
 * @param count  How many options there are.
 * @param onPick Picks the option at this index.
 * @param active Whether the keys pick.
 */
export function useNumberKeys(count: number, onPick: (index: number) => void, active: boolean) {
  const pick = useRef(onPick);
  pick.current = onPick;

  useEffect(() => {
    if (!active) {
      return undefined;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const target = event.target;
      if (target instanceof Element && target.closest(TYPING) !== null) {
        return;
      }
      const index = numberKeyIndex(event.key, count);
      if (index < 0 || document.querySelector(MODAL) !== null) {
        return;
      }
      event.preventDefault();
      pick.current(index);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [count, active]);
}
