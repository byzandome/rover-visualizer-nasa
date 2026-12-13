import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import apod from '../../../testing/fixtures/apod.json';
import { PictureOfTheDay } from '../models/space';
import { DailyPicture } from './daily-picture';

/** 13:00 in New York on the date of the fixture. */
const PUBLISHED = '2026-12-13T18:00:00Z';

describe('DailyPicture', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(PUBLISHED));
  });
  afterEach(() => vi.useRealTimers());

  /** A new app visit: fresh injector, same storage. */
  function visit(answer?: 'ok' | 'down') {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    let picture: PictureOfTheDay | undefined;
    let failed = false;
    TestBed.inject(DailyPicture)
      .load()
      .subscribe({ next: (value) => (picture = value), error: () => (failed = true) });

    const requests = TestBed.inject(HttpTestingController).match(() => true);
    if (answer === 'ok') requests[0]?.flush(apod);
    if (answer === 'down') requests[0]?.flush('', { status: 503, statusText: 'Down' });
    return { picture: () => picture, failed: () => failed, requests: requests.length };
  }

  it('asks once and reuses the picture until the next New York midnight', () => {
    expect(visit('ok').requests).toBe(1);

    vi.setSystemTime(new Date('2026-12-14T04:59:00Z'));
    const later = visit();
    expect(later.requests).toBe(0);
    expect(later.picture()?.title).toBe(apod[0].title);

    vi.setSystemTime(new Date('2026-12-14T05:01:00Z'));
    expect(visit('ok').requests).toBe(1);
  });

  it('waits an hour before asking again when the new picture is not out yet', () => {
    vi.setSystemTime(new Date('2026-12-14T05:01:00Z'));
    visit('ok');

    vi.setSystemTime(new Date('2026-12-14T05:30:00Z'));
    expect(visit().requests).toBe(0);
    vi.setSystemTime(new Date('2026-12-14T06:02:00Z'));
    expect(visit('ok').requests).toBe(1);
  });

  it('shows the previous picture when the service is down', () => {
    visit('ok');
    vi.setSystemTime(new Date('2026-12-15T18:00:00Z'));
    expect(visit('down').picture()?.title).toBe(apod[0].title);
  });

  it('fails when there is nothing to show', () => {
    localStorage.setItem('space.apod', '{oops');
    expect(visit('down').failed()).toBe(true);
  });
});
