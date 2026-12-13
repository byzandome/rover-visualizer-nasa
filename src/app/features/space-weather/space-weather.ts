import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal, inject } from '@angular/core';
import { daysAgo } from '../../core/data/api-request';
import { eventsRequest, parseNotifications } from '../../core/data/donki';
import { PageHeader } from '../../shared/ui/page-header';
import { StateView } from '../../shared/ui/state-view';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-space-weather',
  imports: [DatePipe, DecimalPipe, PageHeader, StateView],
  host: { class: 'block' },
  template: `
    @let t = i18n.t();
    @let locale = i18n.locale();

    <app-page-header [heading]="t.weather.heading" [description]="t.weather.description" />

    @if (events.hasValue()) {
      @if (events.value().length) {
        <div class="mb-6 flex flex-wrap gap-2" role="group" [attr.aria-label]="t.weather.filter">
          <button
            type="button"
            class="btn"
            [class.btn-primary]="!type()"
            [attr.aria-pressed]="!type()"
            (click)="type.set('')"
          >
            {{ t.weather.all(events.value().length) }}
          </button>
          @for (option of types(); track option.id) {
            <button
              type="button"
              class="btn"
              [class.btn-primary]="type() === option.id"
              [attr.aria-pressed]="type() === option.id"
              (click)="type.set(option.id)"
            >
              {{ t.events[option.id] ?? option.id }} ({{ option.count }})
            </button>
          }
        </div>

        <ol class="ml-2 grid gap-4 border-l border-accent/35 pl-6">
          @for (event of visible(); track event.id) {
            <li class="relative">
              <span
                class="absolute top-6 -left-[1.85rem] size-2.5 rounded-full bg-accent outline-4 outline-void"
                aria-hidden="true"
              ></span>
              <article class="rounded-lg p-5 tile">
                <h2 class="heading">{{ t.events[event.type] ?? event.label }}</h2>
                <p class="mt-2 text-sm text-mist tabular-nums">
                  <time [attr.datetime]="event.time">
                    {{ event.time | date: 'd MMM y, HH:mm' : 'UTC' : locale }} UTC
                  </time>
                  @if (event.speedKms) {
                    <span class="ml-3 text-accent"
                      >{{ event.speedKms | number: undefined : locale }} km/s</span
                    >
                  }
                </p>
                <p class="mt-3 max-w-prose text-pretty break-words" lang="en">
                  {{ event.summary }}
                </p>
                <a
                  [href]="event.url"
                  target="_blank"
                  rel="noopener"
                  class="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                >
                  {{ t.weather.read }}
                </a>
              </article>
            </li>
          }
        </ol>
      } @else {
        <app-state-view kind="empty" [message]="t.weather.empty" />
      }
    } @else if (events.isLoading()) {
      <app-state-view kind="loading" />
    } @else {
      <app-state-view kind="error" [message]="t.weather.error" (retry)="events.reload()" />
    }
  `,
})
export default class SpaceWeather {
  protected readonly i18n = inject(I18n);
  protected readonly type = signal('');
  protected readonly events = httpResource(() => eventsRequest(daysAgo(29), daysAgo(0)), {
    parse: parseNotifications,
  });
  private readonly all = computed(() => (this.events.hasValue() ? this.events.value() : []));
  protected readonly visible = computed(() =>
    this.all().filter((event) => !this.type() || event.type === this.type()),
  );
  protected readonly types = computed(() => {
    const counts = new Map<string, number>();
    for (const event of this.all()) counts.set(event.type, (counts.get(event.type) ?? 0) + 1);
    return [...counts].map(([id, count]) => ({ id, count }));
  });
}
