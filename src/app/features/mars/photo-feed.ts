import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { localToday } from '../../core/data/api-request';
import { RoverPhotos } from '../../core/data/rover-photos';
import { Photo, PhotoFilters } from '../../core/models/photo';
import { RoverId, ROVERS } from '../../core/models/rover';

/** The growing list behind the gallery. One instance per gallery. */
@Injectable()
export class PhotoFeed {
  private readonly source = inject(RoverPhotos);

  readonly photos = signal<Photo[]>([]);
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly hasMore = signal(false);
  readonly total = signal<number | null>(null);

  /** True when today has no photos yet and the newest ones are listed instead. */
  readonly showingLatest = signal(false);

  private query?: { rover: RoverId; filters: PhotoFilters; fallback?: PhotoFilters };
  private nextPage = 0;
  private request?: Subscription;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
  }

  reset(rover: RoverId, filters: PhotoFilters): void {
    this.request?.unsubscribe();
    // Without a sol or a date, an active rover is searched for today.
    const today = ROVERS[rover].status === 'active' && filters.sol === null && !filters.date;
    this.query = {
      rover,
      filters: today ? { ...filters, date: localToday() } : filters,
      fallback: today ? filters : undefined,
    };
    this.showingLatest.set(false);
    this.nextPage = 0;
    this.photos.set([]);
    this.total.set(null);
    this.hasMore.set(false);
    this.load();
  }

  loadMore(): void {
    if (this.status() === 'ready' && this.hasMore()) this.load();
  }

  retry(): void {
    if (this.status() === 'error') this.load();
  }

  private load(): void {
    if (!this.query) return;
    const { rover, filters } = this.query;
    this.status.set('loading');

    this.request = this.source.page(rover, filters, this.nextPage).subscribe({
      next: (page) => {
        const fallback = this.query?.fallback;
        if (this.nextPage === 0 && !page.photos.length && fallback) {
          this.query = { rover, filters: fallback };
          this.showingLatest.set(true);
          this.load();
          return;
        }
        this.nextPage++;
        this.photos.update((photos) => {
          const known = new Set(photos.map((photo) => photo.id));
          return [...photos, ...page.photos.filter((photo) => !known.has(photo.id))];
        });
        this.total.set(page.total);
        this.hasMore.set(page.hasMore);
        this.status.set('ready');
      },
      error: () => this.status.set('error'),
    });
  }
}
