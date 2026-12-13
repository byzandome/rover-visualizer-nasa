import { DatePipe, DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { daysAgo, toDay } from '../../core/data/api-request';
import { DailyPicture } from '../../core/data/daily-picture';
import { eventsRequest, parseNotifications } from '../../core/data/donki';
import { earthRequest, parseEarthImages } from '../../core/data/epic';
import { asteroidsRequest, parseAsteroids } from '../../core/data/neows';
import { ROVERS } from '../../core/models/rover';
import { Radar } from '../../shared/ui/radar';
import { StateView } from '../../shared/ui/state-view';
import { RoverTelemetry } from '../mars/rover-telemetry';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe, RouterLink, Radar, RoverTelemetry, StateView],
  templateUrl: './dashboard.html',
})
export default class Dashboard {
  protected readonly rovers = [ROVERS.perseverance, ROVERS.curiosity];

  // Each module has its own request, so one outage never blanks the page.
  protected readonly asteroids = httpResource(
    () => asteroidsRequest(toDay(new Date()), toDay(new Date())),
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
