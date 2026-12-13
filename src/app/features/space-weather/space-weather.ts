import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { daysAgo } from '../../core/data/api-request';
import { EVENT_LABELS, eventsRequest, parseNotifications } from '../../core/data/donki';
import { PageHeader } from '../../shared/ui/page-header';
import { StateView } from '../../shared/ui/state-view';

@Component({
  selector: 'app-space-weather',
  imports: [DatePipe, DecimalPipe, PageHeader, StateView],
  host: { class: 'block [--accent:var(--color-solar)]' },
  template: `
    <app-page-header
      heading="Space weather"
      description="Solar eruptions and their effects over the last 30 days, from NASA’s DONKI notifications."
    />

    @if (events.hasValue()) {
      @if (events.value().length) {
        <div class="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by event type">
          <button
            type="button"
            class="btn"
            [class.btn-primary]="!type()"
            [attr.aria-pressed]="!type()"
            (click)="type.set('')"
          >
            All ({{ events.value().length }})
          </button>
          @for (option of types(); track option.id) {
            <button
              type="button"
              class="btn"
              [class.btn-primary]="type() === option.id"
              [attr.aria-pressed]="type() === option.id"
              (click)="type.set(option.id)"
            >
              {{ option.label }} ({{ option.count }})
            </button>
          }
        </div>

        <ol class="ml-2 grid gap-4 border-l border-solar/35 pl-6">
          @for (event of visible(); track event.id) {
            <li class="relative">
              <span
                class="absolute top-6 -left-[1.85rem] size-2.5 rounded-full bg-solar outline-4 outline-void"
                aria-hidden="true"
              ></span>
              <article class="rounded-2xl p-5 tile">
                <h2 class="text-sm">{{ event.label }}</h2>
                <p class="mt-2 text-sm text-mist tabular-nums">
                  <time [attr.datetime]="event.time">
                    {{ event.time | date: 'd MMM y, HH:mm' : 'UTC' }} UTC
                  </time>
                  @if (event.speedKms) {
                    <span class="ml-3 text-solar">{{ event.speedKms | number }} km/s</span>
                  }
                </p>
                <p class="mt-3 max-w-prose text-pretty break-words">{{ event.summary }}</p>
                <a
                  [href]="event.url"
                  target="_blank"
                  rel="noopener"
                  class="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                >
                  Read the full notification
                </a>
              </article>
            </li>
          }
        </ol>
      } @else {
        <app-state-view
          kind="empty"
          message="The Sun has been quiet: no notifications in 30 days."
        />
      }
    } @else if (events.isLoading()) {
      <app-state-view kind="loading" />
    } @else {
      <app-state-view
        kind="error"
        message="The space weather service did not answer."
        (retry)="events.reload()"
      />
    }
  `,
})
export default class SpaceWeather {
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
    return [...counts].map(([id, count]) => ({ id, count, label: EVENT_LABELS[id] ?? id }));
  });
}
