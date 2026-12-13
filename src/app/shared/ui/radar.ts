import { DecimalPipe } from '@angular/common';
import { Component, computed, input, signal, inject } from '@angular/core';
import { Asteroid } from '../../core/models/space';
import { I18n } from '../../core/i18n/i18n';

const INNER = 16;
const OUTER = 96;
/** Lunar distances mapped to the inner and outer edge of the scope. */
const NEAREST = 0.3;
const FARTHEST = 200;

export function radiusFor(lunar: number): number {
  const clamped = Math.min(Math.max(lunar, NEAREST), FARTHEST);
  return INNER + (OUTER - INNER) * (Math.log(clamped / NEAREST) / Math.log(FARTHEST / NEAREST));
}

/** NeoWs gives no direction, so each object gets a stable, purely illustrative angle. */
function angleFor(id: string): number {
  return ((Number(id) * 137.508) % 360) * (Math.PI / 180);
}

@Component({
  selector: 'app-radar',
  imports: [DecimalPipe],
  templateUrl: './radar.html',
})
export class Radar {
  protected readonly i18n = inject(I18n);
  readonly asteroids = input.required<Asteroid[]>();

  protected readonly active = signal<Asteroid | null>(null);
  protected readonly rings = [1, 10, 100].map((lunar) => ({ lunar, radius: radiusFor(lunar) }));
  protected readonly dots = computed(() =>
    this.asteroids().map((asteroid) => {
      const radius = radiusFor(asteroid.missLunar);
      const angle = angleFor(asteroid.id);
      return {
        asteroid,
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        size: Math.min(2 + Math.sqrt(asteroid.diameterMax) / 7, 7),
      };
    }),
  );
  protected readonly readout = computed(() => this.active() ?? this.asteroids()[0] ?? null);
}
