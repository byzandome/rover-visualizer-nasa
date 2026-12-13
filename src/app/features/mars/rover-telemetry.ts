import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RoverPhotos } from '../../core/data/rover-photos';
import { NO_FILTERS } from '../../core/models/photo';
import { Rover } from '../../core/models/rover';
import { StateView } from '../../shared/ui/state-view';

/** Live figures read from the newest photo a rover has sent. */
@Component({
  selector: 'app-rover-telemetry',
  imports: [DatePipe, DecimalPipe, StateView],
  host: { class: 'block' },
  template: `
    @if (latest.hasValue() && latest.value().photos[0]; as photo) {
      <img
        [src]="photo.src"
        width="640"
        height="360"
        loading="lazy"
        [alt]="'Newest photo from ' + rover().name"
        class="mb-4 aspect-video w-full rounded-2xl bg-hull object-cover"
      />
      <dl class="grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt class="text-mist">Latest sol</dt>
          <dd class="text-lg font-semibold tabular-nums">{{ photo.sol | number }}</dd>
        </div>
        <div>
          <dt class="text-mist">Last photo</dt>
          <dd class="text-lg font-semibold">{{ photo.takenAt | date: 'd MMM' : 'UTC' }}</dd>
        </div>
        <div>
          <dt class="text-mist">Days on Mars</dt>
          <dd class="text-lg font-semibold tabular-nums">{{ days() | number }}</dd>
        </div>
      </dl>
    } @else if (latest.isLoading()) {
      <app-state-view kind="loading" [compact]="true" />
    } @else {
      <app-state-view
        kind="error"
        [message]="'Telemetry from ' + rover().name + ' is not available.'"
        (retry)="latest.reload()"
      />
    }
  `,
})
export class RoverTelemetry {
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
