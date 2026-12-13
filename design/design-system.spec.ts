import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** The visual rules of AGENTS.md, checked against every template and component. */
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /(?<!\.spec)\.(ts|html)$/.test(name) ? [path] : [];
  });

const RULES: [string, RegExp][] = [
  [
    'one corner radius: rounded-lg, or rounded-full for dots',
    /\brounded-(sm|md|xl|2xl|3xl|4xl|\[)/,
  ],
  ['one accent colour', /-(ion|rust|solar|terra|near)\b|--accent:/],
  ['theme colours only, so both themes work', /-white\b/],
  ['flat surfaces, no shadows', /\b(drop-|text-)?shadow(-\w+)?\b(?!\w)/],
  ['pane padding is p-5', /\bp-[678] [^"']*\b(glass|tile)\b|\b(glass|tile)\b[^"']* p-[678]\b/],
  [
    'headings use the title or heading class',
    /<h[1-3][^>]*class="[^"]*\btext-(xs|sm|lg|xl|\dxl)\b/,
  ],
];

describe('design system', () => {
  const sources = files('src/app').map((path) => ({ path, text: readFileSync(path, 'utf8') }));

  it.each(RULES)('%s', (_rule, pattern) => {
    expect(sources.filter(({ text }) => pattern.test(text)).map(({ path }) => path)).toEqual([]);
  });
});
