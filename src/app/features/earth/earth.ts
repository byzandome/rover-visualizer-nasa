import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, linkedSignal, signal } from '@angular/core';
import { localToday } from '../../core/data/api-request';
import { earthRequest, parseEarthImages } from '../../core/data/epic';
import { PageHeader } from '../../shared/ui/page-header';
import { StateView } from '../../shared/ui/state-view';

@Component({
  selector: 'app-earth',
  imports: [DatePipe, DecimalPipe, PageHeader, StateView],
  host: { class: 'block [--accent:var(--color-terra)]' },
  template: `
    <app-page-header
      heading="Earth from deep space"
      description="The whole sunlit side of the planet, photographed by the EPIC camera aboard DSCOVR."
    >
      <label class="grid gap-1 text-sm font-semibold">
        Show a date
        <input
          type="date"
          class="field"
          min="2015-06-13"
          [attr.max]="today"
          [value]="date() || today"
          (change)="pick($event)"
        />
      </label>
    </app-page-header>

    @if (images.hasValue()) {
      @if (selected(); as image) {
        @if (!date() && image.takenAt.slice(0, 10) !== today) {
          <p class="mb-4 rounded-2xl px-4 py-3 text-sm text-mist tile" role="status">
            No images from today yet. Showing the most recent, from
            {{ image.takenAt | date: 'd MMM y' : 'UTC' }}.
          </p>
        }
        <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <img
            [src]="image.src"
            width="1080"
            height="1080"
            [alt]="'Earth on ' + (image.takenAt | date: 'longDate' : 'UTC')"
            class="mx-auto aspect-square w-full max-w-2xl mix-blend-screen"
          />
          <div class="rounded-3xl p-5 glass">
            <dl class="grid gap-3 text-sm">
              <div>
                <dt class="text-mist">Taken</dt>
                <dd class="font-semibold">
                  {{ image.takenAt | date: 'd MMM y, HH:mm' : 'UTC' }} UTC
                </dd>
              </div>
              <div>
                <dt class="text-mist">Centre of the view</dt>
                <dd class="font-semibold tabular-nums">
                  {{ image.lat | number: '1.1-1' }}°, {{ image.lon | number: '1.1-1' }}°
                </dd>
              </div>
              <div>
                <dt class="text-mist">Spacecraft distance</dt>
                <dd class="font-semibold tabular-nums">{{ image.distanceKm | number }} km</dd>
              </div>
            </dl>
            <ul class="mt-5 grid grid-cols-4 gap-2" aria-label="Images from this day">
              @for (item of images.value(); track item.id; let index = $index) {
                <li>
                  <button
                    type="button"
                    class="block w-full rounded-full border-2 border-transparent aria-pressed:border-terra"
                    [attr.aria-pressed]="index === frame()"
                    [attr.aria-label]="'Image taken at ' + (item.takenAt | date: 'HH:mm' : 'UTC')"
                    (click)="frame.set(index)"
                  >
                    <img
                      width="72"
                      height="72"
                      [src]="item.thumb"
                      alt=""
                      loading="lazy"
                      class="aspect-square w-full rounded-full bg-black"
                    />
                  </button>
                </li>
              }
            </ul>
          </div>
        </div>
      } @else {
        <app-state-view kind="empty" message="EPIC took no pictures that day. Try another date." />
      }
    } @else if (images.isLoading()) {
      <app-state-view kind="loading" />
    } @else {
      <app-state-view
        kind="error"
        message="The EPIC service did not answer."
        (retry)="images.reload()"
      />
    }
  `,
})
export default class Earth {
  protected readonly today = localToday();
  protected readonly date = signal('');
  protected readonly images = httpResource(() => earthRequest(this.date()), {
    parse: parseEarthImages,
  });
  protected readonly frame = linkedSignal({ source: this.date, computation: () => 0 });
  protected readonly selected = computed(() =>
    this.images.hasValue() ? this.images.value()[this.frame()] : undefined,
  );

  protected pick(event: Event): void {
    const { value } = event.target as HTMLInputElement;
    // Today asks for the latest images: EPIC usually publishes a couple of days late.
    this.date.set(value === this.today ? '' : value);
  }
}
