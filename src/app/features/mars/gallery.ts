import { DatePipe, DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  linkedSignal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { filtersFromParams, paramsFromFilters } from '../../core/filters';
import { PhotoFilters } from '../../core/models/photo';
import { cameraCodes, RoverId, ROVERS } from '../../core/models/rover';
import { SavedFilter, SavedFilters } from '../../core/stores/saved-filters';
import { Icon } from '../../shared/ui/icon';
import { InView } from '../../shared/ui/in-view';
import { PageHeader } from '../../shared/ui/page-header';
import { PhotoGrid } from '../../shared/ui/photo-grid';
import { StateView } from '../../shared/ui/state-view';
import { FilterPanel } from './filter-panel';
import { PhotoFeed } from './photo-feed';

@Component({
  selector: 'app-gallery',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    FilterPanel,
    Icon,
    InView,
    PageHeader,
    PhotoGrid,
    StateView,
  ],
  providers: [PhotoFeed],
  host: { class: 'block [--accent:var(--color-rust)]' },
  templateUrl: './gallery.html',
})
export class Gallery {
  /** Route and query parameters. The URL is the source of truth for the search. */
  readonly rover = input.required<RoverId>();
  readonly sol = input<string>();
  readonly date = input<string>();
  readonly camera = input<string>();

  protected readonly feed = inject(PhotoFeed);
  private readonly saved = inject(SavedFilters);
  private readonly router = inject(Router);

  protected readonly sheetOpen = signal(false);
  /** Last removed search, offered for undo until the rover changes. */
  protected readonly removed = linkedSignal<RoverId, SavedFilter | null>({
    source: () => this.rover(),
    computation: () => null,
  });
  protected readonly info = computed(() => ROVERS[this.rover()]);
  protected readonly filters = computed(
    () =>
      filtersFromParams(this.info(), {
        sol: this.sol(),
        date: this.date(),
        camera: this.camera(),
      }),
    { equal: (a, b) => a.sol === b.sol && a.date === b.date && a.camera === b.camera },
  );
  protected readonly savedHere = computed(() =>
    this.saved.items().filter((item) => item.rover === this.rover()),
  );

  constructor() {
    effect(() => {
      const rover = this.rover();
      const filters = this.filters();
      untracked(() => this.feed.reset(rover, filters));
    });
  }

  protected search(filters: PhotoFilters): void {
    this.sheetOpen.set(false);
    void this.router.navigate(['/mars', this.rover()], {
      queryParams: paramsFromFilters(filters),
    });
  }

  protected save(): void {
    this.saved.save(this.rover(), this.filters());
  }

  protected remove(item: SavedFilter): void {
    this.saved.remove(item.id);
    this.removed.set(item);
  }

  protected undo(item: SavedFilter): void {
    this.saved.restore(item);
    this.removed.set(null);
  }

  protected params(item: SavedFilter): Record<string, string> {
    return paramsFromFilters(item.filters);
  }

  protected describe({ filters }: SavedFilter): string {
    const camera = cameraCodes(this.rover(), filters.camera).length
      ? this.info().cameras.find((c) => c.id === filters.camera)?.label
      : 'All cameras';
    const when =
      filters.sol !== null ? `sol ${filters.sol}` : filters.date ? filters.date : 'today';
    return `${camera}, ${when}`;
  }
}
