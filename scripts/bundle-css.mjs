import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const entry = 'src/styles/artee-cards.css';
const out = 'dist/artee-cards.css';
const IMPORT = /^@import '\.\/([a-z-]+\.css)';$/;

/**
 * The entry stylesheet with each of its `@import` lines replaced by the
 * imported file, so the package ships one plain CSS file.
 *
 * @param path The entry stylesheet.
 */
function inline(path) {
  const folder = dirname(path);
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((line) => {
      const match = IMPORT.exec(line.trim());
      return match ? readFileSync(join(folder, match[1]), 'utf8').trimEnd() : line;
    })
    .join('\n');
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, inline(entry));
