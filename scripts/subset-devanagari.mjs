#!/usr/bin/env node
/**
 * Rebuilds the tiny Devanagari font subset used by the Philosophy section
 * (only the glyphs of the six value words in src/data/brand-story.ts).
 *
 *   npm run fonts:devanagari
 *
 * Needs Python fonttools with Brotli: `pip install fonttools brotli`.
 * Shaping features are kept so conjuncts (त्म, ष्ठ, ज्ञ, क्ति) render correctly.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(resolve(root, 'src/data/brand-story.ts'), 'utf8');
const words = [...source.matchAll(/devanagari:\s*'([^']+)'/g)].map((m) => m[1]);
if (words.length === 0) throw new Error('No devanagari words found in src/data/brand-story.ts');

const text = [...new Set(words.join(''))].join('');
const input = resolve(root, 'node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-500-normal.woff2');
const output = resolve(root, 'src/assets/fonts/noto-sans-devanagari-500-anjora-values.woff2');

execFileSync(
  'pyftsubset',
  [input, `--text=${text}`, '--layout-features=*', '--flavor=woff2', `--output-file=${output}`, '--no-hinting'],
  { stdio: 'inherit' },
);
console.log(`Subset ${words.length} words (${text.length} characters) → ${output}`);
