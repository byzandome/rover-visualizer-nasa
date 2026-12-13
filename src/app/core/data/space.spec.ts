import apod from '../../../testing/fixtures/apod.json';
import donki from '../../../testing/fixtures/donki-notifications.json';
import epic from '../../../testing/fixtures/epic.json';
import neows from '../../../testing/fixtures/neows.json';
import { parseApod } from './apod';
import { parseNotifications } from './donki';
import { parseEarthImages } from './epic';
import { parseAsteroids } from './neows';

describe('NeoWs', () => {
  it('flattens the days and sorts by miss distance', () => {
    const list = parseAsteroids(neows);
    expect(list.length).toBeGreaterThan(1);
    const distances = list.map((a) => a.missLunar);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(list[0].name).not.toContain('(');
    expect(list[0].diameterMax).toBeGreaterThan(list[0].diameterMin);
  });
});

describe('DONKI notifications', () => {
  it('lists newest first with a readable summary', () => {
    const events = parseNotifications(donki);
    expect(events).toHaveLength(donki.length);
    const times = events.map((e) => e.time);
    expect(times).toEqual([...times].sort().reverse());
    const cme = events.find((e) => e.type === 'CME');
    expect(cme?.label).toBe('Coronal mass ejection');
    expect(cme?.summary).not.toContain('##');
    expect(cme?.summary.length).toBeGreaterThan(10);
    // Updates of an earlier CME do not repeat its speed.
    expect(events.find((e) => e.speedKms)?.speedKms).toBeGreaterThan(0);
  });
});

describe('DONKI summaries', () => {
  it('are cut between words', () => {
    const [event] = parseNotifications([
      { ...donki[0], messageBody: `## Summary:\n${'solar '.repeat(200)}` },
    ]);
    expect(event.summary).toMatch(/solar…$/);
    expect(event.summary.length).toBeLessThanOrEqual(421);
  });
});

describe('EPIC', () => {
  it('builds archive URLs that need no API key', () => {
    const [first] = parseEarthImages(epic);
    expect(first.src).toBe(
      'https://epic.gsfc.nasa.gov/archive/natural/2026/12/11/jpg/epic_1b_20261211002712.jpg',
    );
    expect(first.thumb).toContain('/thumbs/');
    expect(first.takenAt).toBe('2026-12-11T00:22:24Z');
    expect(first.distanceKm).toBeGreaterThan(1_000_000);
  });
});

describe('APOD', () => {
  const [today] = apod;

  it('reads the newest entry and asks for a resized picture', () => {
    const picture = parseApod(apod);
    expect(picture.title).toBe(today.title);
    expect(picture.link).toBe(today.permalink);
    expect(picture.alt).toBe(today.alt);
    expect(picture.image).toContain('/dynamicimage/assets/');
    expect(picture.image).toMatch(/\?w=1280&fit=clip$/);
  });

  it('turns the HTML fields into plain text', () => {
    const picture = parseApod(apod);
    expect(picture.explanation).not.toMatch(/<|^Explanation|Tomorrow.s picture/);
    expect(picture.explanation).toContain('gamma rays');
    expect(picture.credit).not.toContain('<');
  });

  it('keeps other image hosts untouched and falls back to NASA as credit', () => {
    const picture = parseApod([
      { ...today, hdurl: 'https://example.org/a.jpg', credit: '', copyright: '' },
    ]);
    expect(picture.image).toBe('https://example.org/a.jpg');
    expect(picture.credit).toBe('NASA');
  });

  it('rejects anything that is not a list of pictures', () => {
    expect(() => parseApod({ error: 'x' })).toThrow();
    expect(() => parseApod([])).toThrow();
  });
});
