import { DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ROVERS } from '../../core/models/rover';
import { Subject } from 'rxjs';
import { localToday } from '../../core/data/api-request';
import { RoverPhotos } from '../../core/data/rover-photos';
import { NO_FILTERS, Photo, PhotoFilters, PhotoPage } from '../../core/models/photo';
import { PhotoFeed } from './photo-feed';

const pageOf = (hasMore: boolean, ...ids: string[]): PhotoPage => ({
  photos: ids.map((id) => ({ id }) as Photo),
  total: null,
  hasMore,
});

describe('PhotoFeed', () => {
  let requests: { page: number; filters: PhotoFilters; reply: Subject<PhotoPage> }[];
  let feed: PhotoFeed;

  beforeEach(() => {
    requests = [];
    const source = {
      page: (_rover: string, filters: PhotoFilters, page: number) => {
        const reply = new Subject<PhotoPage>();
        requests.push({ page, filters, reply });
        return reply;
      },
    };
    TestBed.configureTestingModule({
      providers: [PhotoFeed, { provide: RoverPhotos, useValue: source }],
    });
    feed = TestBed.inject(PhotoFeed);
  });

  const ids = () => feed.photos().map((photo) => photo.id);

  it('appends pages without repeating photos', () => {
    feed.reset('curiosity', NO_FILTERS);
    requests[0].reply.next(pageOf(true, 'a', 'b'));
    feed.loadMore();
    requests[1].reply.next(pageOf(false, 'b', 'c'));

    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(requests.map((r) => r.page)).toEqual([0, 1]);
    feed.loadMore();
    expect(requests).toHaveLength(2);
  });

  it('asks for one page at a time', () => {
    feed.reset('curiosity', NO_FILTERS);
    feed.loadMore();
    expect(requests).toHaveLength(1);
  });

  it('ignores the answer of a search that was replaced', () => {
    feed.reset('curiosity', NO_FILTERS);
    feed.reset('perseverance', NO_FILTERS);
    requests[0].reply.next(pageOf(true, 'stale'));
    requests[1].reply.next(pageOf(true, 'fresh'));
    expect(ids()).toEqual(['fresh']);
  });

  it('searches today by default', () => {
    feed.reset('curiosity', NO_FILTERS);
    expect(requests[0].filters.date).toBe(localToday());
    requests[0].reply.next(pageOf(false, 'a'));
    expect(feed.showingLatest()).toBe(false);
  });

  it('shows the newest photos when today has none yet', () => {
    feed.reset('curiosity', { ...NO_FILTERS, camera: 'mastcam' });
    requests[0].reply.next(pageOf(false));

    expect(requests[1].filters).toEqual({ sol: null, date: '', camera: 'mastcam' });
    expect(requests[1].page).toBe(0);
    requests[1].reply.next(pageOf(true, 'old'));
    expect(ids()).toEqual(['old']);
    expect(feed.showingLatest()).toBe(true);
  });

  it('keeps an empty result for a date or sol that was chosen', () => {
    feed.reset('curiosity', { ...NO_FILTERS, date: '2020-01-01' });
    requests[0].reply.next(pageOf(false));
    feed.reset('curiosity', { ...NO_FILTERS, sol: 3 });
    requests[1].reply.next(pageOf(false));

    expect(requests).toHaveLength(2);
    expect(requests[1].filters.date).toBe('');
  });

  it('does not date the archive rovers', () => {
    feed.reset('spirit', NO_FILTERS);
    expect(requests[0].filters.date).toBe('');
  });

  it('retries the page that failed and keeps what was loaded', () => {
    feed.reset('curiosity', NO_FILTERS);
    requests[0].reply.next(pageOf(true, 'a'));
    feed.loadMore();
    requests[1].reply.error(new Error('offline'));
    expect(feed.status()).toBe('error');
    expect(ids()).toEqual(['a']);

    feed.loadMore();
    expect(requests).toHaveLength(2);
    feed.retry();
    expect(requests[2].page).toBe(1);
  });
});

describe('rover dates', () => {
  it('show the calendar day of the landing in any time zone', () => {
    const format = new DatePipe('en-US');
    expect(format.transform(ROVERS.perseverance.landed, 'd MMM y')).toBe('18 Feb 2021');
  });
});
