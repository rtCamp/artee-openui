const MINOR_WORDS = new Set(['a', 'an', 'and', 'at', 'for', 'in', 'of', 'on', 'the']);

/**
 * Pure: the initials a face shows in place of a logo, skipping small words
 * like "of" and "the".
 *
 * @param client The client's name.
 */
export function initials(client: string): string {
  const words = client
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word) && !MINOR_WORDS.has(word.toLowerCase()));
  const letters =
    words.length > 1 ? `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}` : client.slice(0, 2);
  return letters.toUpperCase();
}

/**
 * Pure: a web address as people say it: its host without "www.", then its
 * path when it has one, without the trailing slash.
 *
 * @param url The address.
 */
export function siteHost(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.hostname.replace(/^www\./, '')}${path}`;
  } catch {
    return url;
  }
}

/**
 * Pure: a reading item's type and time, as the line under its title.
 *
 * @param item         The reading item.
 * @param item.type    Its page type, like "Article".
 * @param item.minutes Its reading time, if known.
 */
export function readingMeta(item: { type: string; minutes?: number | undefined }): string {
  return item.minutes === undefined ? item.type : `${item.type}, ${item.minutes} min read`;
}

/**
 * Whether the visitor asked the system for less motion.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
