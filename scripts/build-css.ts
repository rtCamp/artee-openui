import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import { compile } from 'sass';

const ENTRY = 'src/styles/artee-cards.scss';
const OUT = 'dist/artee-cards.css';

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, compile(ENTRY, { style: 'expanded' }).css);
