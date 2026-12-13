import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, linkedSignal, signal, inject } from '@angular/core';
import { localToday } from '../../core/data/api-request';
import { earthRequest, parseEarthImages } from '../../core/data/epic';
import { PageHeader } from '../../shared/ui/page-header';
import { StateView } from '../../shared/ui/state-view';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-earth',
  imports: [DatePipe, DecimalPipe, PageHeader, StateView],
  host: { class: 'block' },
  template: `
    @let t = i18n.t();
    @let locale = i18n.locale();

    <app-page-header [heading]="t.earth.heading" [description]="t.earth.description">
      <label class="grid gap-1 text-sm font-semibold">
        {{ t.earth.pickDate }}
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
          <p class="mb-4 rounded-lg px-4 py-3 text-sm text-mist tile" role="status">
            {{ t.earth.latest((image.takenAt | date: 'd MMM y' : 'UTC' : locale)!) }}
          </p>
        }
        <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <img
            [src]="image.src"
            width="1080"
            height="1080"
            [alt]="t.earth.alt((image.takenAt | date: 'longDate' : 'UTC' : locale)!)"
            class="mx-auto aspect-square w-full max-w-2xl rounded-lg bg-black dark:bg-transparent dark:mix-blend-screen"
          />
          <div class="rounded-lg p-5 glass">
            <dl class="grid gap-3 text-sm">
              <div>
                <dt class="text-mist">{{ t.earth.taken }}</dt>
                <dd class="font-semibold">
                  {{ image.takenAt | date: 'd MMM y, HH:mm' : 'UTC' : locale }} UTC
                </dd>
              </div>
              <div>
                <dt class="text-mist">{{ t.earth.centre }}</dt>
                <dd class="font-semibold tabular-nums">
                  {{ image.lat | number: '1.1-1' : locale }}°,
                  {{ image.lon | number: '1.1-1' : locale }}°
                </dd>
              </div>
              <div>
                <dt class="text-mist">{{ t.earth.spacecraft }}</dt>
                <dd class="font-semibold tabular-nums">
                  {{ image.distanceKm | number: undefined : locale }} km
                </dd>
              </div>
            </dl>
            <ul class="mt-5 grid grid-cols-4 gap-2" [attr.aria-label]="t.earth.dayImages">
              @for (item of images.value(); track item.id; let index = $index) {
                <li>
                  <button
                    type="button"
                    class="block w-full rounded-full border-2 border-transparent aria-pressed:border-accent"
                    [attr.aria-pressed]="index === frame()"
                    [attr.aria-label]="
                      t.earth.imageAt((item.takenAt | date: 'HH:mm' : 'UTC' : locale)!)
                    "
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
        <app-state-view kind="empty" [message]="t.earth.empty" />
      }
    } @else if (images.isLoading()) {
      <app-state-view kind="loading" />
    } @else {
      <app-state-view kind="error" [message]="t.earth.error" (retry)="images.reload()" />
    }
  `,
})
export default class Earth {
  protected readonly i18n = inject(I18n);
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
