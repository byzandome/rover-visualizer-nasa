import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROVER_LIST } from '../src/app/core/models/rover.js';

const ORIGIN = 'https://space.zandome.dev';
const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

describe('what search engines and link previews read', () => {
  const index = read('src/index.html');

  it.each([
    'rel="canonical"',
    'property="og:title"',
    'property="og:description"',
    'property="og:url"',
    'property="og:image"',
    'name="twitter:card"',
    'type="image/svg+xml"',
    'rel="apple-touch-icon"',
    'rel="manifest"',
    'application/ld+json',
  ])('index.html has %s', (tag) => expect(index).toContain(tag));

  it('lists every public page in the sitemap', () => {
    const paths = ['/', '/earth', '/asteroids', '/space-weather', '/mars'].concat(
      ROVER_LIST.map((rover) => `/mars/${rover.id}`),
    );
    const listed = [...read('public/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(listed.sort()).toEqual(paths.map((path) => ORIGIN + path).sort());
  });

  it('points robots to the sitemap and keeps them out of the proxy', () => {
    const robots = read('public/robots.txt');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  });

  it('ships every icon the manifest names', () => {
    const manifest = JSON.parse(read('public/manifest.webmanifest') || '{"icons":[]}');
    expect(manifest.icons.length).toBeGreaterThan(0);
    for (const { src } of manifest.icons) expect(existsSync(`public/${src}`)).toBe(true);
  });
});
