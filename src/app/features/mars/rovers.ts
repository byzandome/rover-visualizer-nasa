import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ROVER_LIST } from '../../core/models/rover';
import { PageHeader } from '../../shared/ui/page-header';
import { RoverTelemetry } from './rover-telemetry';

@Component({
  selector: 'app-rovers',
  imports: [DatePipe, RouterLink, PageHeader, RoverTelemetry],
  host: { class: 'block' },
  template: `
    <app-page-header
      heading="Mars rovers"
      description="Two rovers are still sending pictures home. Two more finished their missions and left an archive."
    />

    <div class="grid gap-4 md:grid-cols-2">
      @for (rover of active; track rover.id) {
        <article class="flex flex-col gap-5 rounded-lg p-5 glass">
          <div>
            <h2 class="heading">{{ rover.name }}</h2>
            <p class="mt-2 text-mist">{{ rover.summary }}</p>
            <p class="mt-1 text-sm text-mist">
              Landed {{ rover.landed | date: 'd MMM y' }} in {{ rover.site }}.
            </p>
          </div>
          <app-rover-telemetry [rover]="rover" />
          <a [routerLink]="['/mars', rover.id]" class="btn btn-primary mt-auto">
            See {{ rover.name }} photos
          </a>
        </article>
      }
    </div>

    <h2 class="heading mt-8 mb-4">Finished missions</h2>
    <div class="grid gap-4 md:grid-cols-2">
      @for (rover of archive; track rover.id) {
        <article class="flex flex-wrap items-center justify-between gap-4 rounded-lg p-5 tile">
          <div>
            <h3 class="heading">{{ rover.name }}</h3>
            <p class="mt-2 text-sm text-mist">{{ rover.summary }}</p>
            <p class="text-sm text-mist">
              {{ rover.landed | date: 'y' }} to {{ rover.ended | date: 'y' }}
            </p>
          </div>
          <a [routerLink]="['/mars', rover.id]" class="btn">Open the {{ rover.name }} archive</a>
        </article>
      }
    </div>
  `,
})
export class Rovers {
  protected readonly active = ROVER_LIST.filter((rover) => rover.status === 'active');
  protected readonly archive = ROVER_LIST.filter((rover) => rover.status === 'archive');
}
