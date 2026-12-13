import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, signal, inject } from '@angular/core';
import { daysAgo, toDay } from '../../core/data/api-request';
import { asteroidsRequest, parseAsteroids } from '../../core/data/neows';
import { PageHeader } from '../../shared/ui/page-header';
import { Radar } from '../../shared/ui/radar';
import { StateView } from '../../shared/ui/state-view';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-asteroids',
  imports: [DatePipe, DecimalPipe, PageHeader, Radar, StateView],
  host: { class: 'block' },
  templateUrl: './asteroids.html',
})
export default class Asteroids {
  protected readonly i18n = inject(I18n);
  /** NeoWs serves at most seven days per request. */
  protected readonly days = signal(1);
  protected readonly asteroids = httpResource(
    // Asking backwards from six days ahead gives the coming week.
    () => asteroidsRequest(toDay(new Date()), daysAgo(1 - this.days())),
    { parse: parseAsteroids },
  );
  protected readonly hazardous = computed(() =>
    this.asteroids.hasValue() ? this.asteroids.value().filter((a) => a.hazardous).length : 0,
  );
}
