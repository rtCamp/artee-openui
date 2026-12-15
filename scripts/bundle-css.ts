import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ENTRY = 'src/styles/artee-cards.css';
const OUT = 'dist/artee-cards.css';
const IMPORT = /^@import '\.\/([a-z-]+\.css)';$/;

/**
 * The entry stylesheet with each of its `@import` lines replaced by the
 * imported file, so the package ships one plain CSS file.
 *
 * @param path The entry stylesheet.
 */
function inline(path: string): string {
  const folder = dirname(path);
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((line) => {
      const file = IMPORT.exec(line.trim())?.[1];
      return file !== undefined ? readFileSync(join(folder, file), 'utf8').trimEnd() : line;
    })
    .join('\n');
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, inline(ENTRY));
