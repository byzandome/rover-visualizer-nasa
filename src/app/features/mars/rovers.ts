import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ROVER_LIST } from '../../core/models/rover';
import { PageHeader } from '../../shared/ui/page-header';
import { RoverTelemetry } from './rover-telemetry';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-rovers',
  imports: [DatePipe, RouterLink, PageHeader, RoverTelemetry],
  host: { class: 'block' },
  template: `
    @let t = i18n.t();
    @let locale = i18n.locale();

    <app-page-header [heading]="t.mars.heading" [description]="t.mars.description" />

    <div class="grid gap-4 md:grid-cols-2">
      @for (rover of active; track rover.id) {
        <article class="flex flex-col gap-5 rounded-lg p-5 glass">
          <div>
            <h2 class="heading">{{ rover.name }}</h2>
            <p class="mt-2 text-mist">{{ t.rovers[rover.id].summary }}</p>
            <p class="mt-1 text-sm text-mist">
              {{
                t.mars.landed(
                  (rover.landed | date: 'd MMM y' : undefined : locale)!,
                  t.rovers[rover.id].site
                )
              }}
            </p>
          </div>
          <app-rover-telemetry [rover]="rover" />
          <a [routerLink]="['/mars', rover.id]" class="btn btn-primary mt-auto">
            {{ t.mars.roverPhotos(rover.name) }}
          </a>
        </article>
      }
    </div>

    <h2 class="heading mt-8 mb-4">{{ t.mars.finished }}</h2>
    <div class="grid gap-4 md:grid-cols-2">
      @for (rover of archive; track rover.id) {
        <article class="flex flex-wrap items-center justify-between gap-4 rounded-lg p-5 tile">
          <div>
            <h3 class="heading">{{ rover.name }}</h3>
            <p class="mt-2 text-sm text-mist">{{ t.rovers[rover.id].summary }}</p>
            <p class="text-sm text-mist">
              {{ t.mars.span((rover.landed | date: 'y')!, (rover.ended | date: 'y')!) }}
            </p>
          </div>
          <a [routerLink]="['/mars', rover.id]" class="btn">{{ t.mars.archive(rover.name) }}</a>
        </article>
      }
    </div>
  `,
})
export class Rovers {
  protected readonly i18n = inject(I18n);
  protected readonly active = ROVER_LIST.filter((rover) => rover.status === 'active');
  protected readonly archive = ROVER_LIST.filter((rover) => rover.status === 'archive');
}
