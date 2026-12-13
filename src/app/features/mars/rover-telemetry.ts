import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RoverPhotos } from '../../core/data/rover-photos';
import { NO_FILTERS } from '../../core/models/photo';
import { Rover } from '../../core/models/rover';
import { StateView } from '../../shared/ui/state-view';
import { I18n } from '../../core/i18n/i18n';

/** Live figures read from the newest photo a rover has sent. */
@Component({
  selector: 'app-rover-telemetry',
  imports: [DatePipe, DecimalPipe, StateView],
  host: { class: 'block' },
  template: `
    @let t = i18n.t();
    @let locale = i18n.locale();

    @if (latest.hasValue() && latest.value().photos[0]; as photo) {
      <img
        [src]="photo.src"
        width="640"
        height="360"
        loading="lazy"
        [alt]="t.telemetry.newest(rover().name)"
        class="mb-4 aspect-video w-full rounded-lg bg-hull object-cover"
      />
      <dl class="grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt class="text-mist">{{ t.telemetry.sol }}</dt>
          <dd class="text-lg font-semibold tabular-nums">
            {{ photo.sol | number: undefined : locale }}
          </dd>
        </div>
        <div>
          <dt class="text-mist">{{ t.telemetry.last }}</dt>
          <dd class="text-lg font-semibold">
            {{ photo.takenAt | date: 'd MMM' : 'UTC' : locale }}
          </dd>
        </div>
        <div>
          <dt class="text-mist">{{ t.telemetry.days }}</dt>
          <dd class="text-lg font-semibold tabular-nums">
            {{ days() | number: undefined : locale }}
          </dd>
        </div>
      </dl>
    } @else if (latest.isLoading()) {
      <app-state-view kind="loading" [compact]="true" />
    } @else {
      <app-state-view
        kind="error"
        [message]="t.telemetry.error(rover().name)"
        (retry)="latest.reload()"
      />
    }
  `,
})
export class RoverTelemetry {
  protected readonly i18n = inject(I18n);
  readonly rover = input.required<Rover>();
  private readonly photos = inject(RoverPhotos);

  protected readonly latest = rxResource({
    params: () => this.rover().id,
    stream: ({ params }) => this.photos.page(params, NO_FILTERS, 0, 1),
  });
  protected readonly days = computed(() =>
    Math.floor((Date.now() - Date.parse(this.rover().landed)) / 86_400_000),
  );
}
