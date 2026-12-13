import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { daysAgo } from '../../core/data/api-request';
import { DailyPicture } from '../../core/data/daily-picture';
import { eventsRequest, parseNotifications } from '../../core/data/donki';
import { earthRequest, parseEarthImages } from '../../core/data/epic';
import { asteroidsRequest, parseAsteroids } from '../../core/data/neows';
import { ROVERS } from '../../core/models/rover';
import { StateView } from '../../shared/ui/state-view';
import { RoverTelemetry } from '../mars/rover-telemetry';
import { EarthStage } from './space/earth-stage';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe, RouterLink, EarthStage, RoverTelemetry, StateView],
  templateUrl: './dashboard.html',
})
export default class Dashboard {
  protected readonly i18n = inject(I18n);
  protected readonly rovers = [ROVERS.perseverance, ROVERS.curiosity];

  // Each module has its own request, so one outage never blanks the page.
  protected readonly asteroids = httpResource(
    // NeoWs serves at most a week at a time.
    () => asteroidsRequest(daysAgo(0), daysAgo(-6)),
    { parse: parseAsteroids },
  );
  protected readonly events = httpResource(() => eventsRequest(daysAgo(29), daysAgo(0)), {
    parse: parseNotifications,
  });
  protected readonly earth = httpResource(() => earthRequest(''), { parse: parseEarthImages });
  private readonly pictures = inject(DailyPicture);
  protected readonly apod = rxResource({ stream: () => this.pictures.load() });

  protected readonly latestEvents = computed(() =>
    this.events.hasValue()
      ? this.events
          .value()
          .filter((event) => event.type !== 'Report')
          .slice(0, 4)
      : [],
  );
}
