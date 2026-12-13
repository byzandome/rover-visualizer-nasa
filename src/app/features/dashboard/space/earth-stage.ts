import { DatePipe, DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Asteroid } from '../../../core/models/space';
import { Theme } from '../../../core/theme';
import { Scene, SCENE_FACTORY } from './scene';
import { I18n } from '../../../core/i18n/i18n';

/** A drag shorter than this is a click. */
const CLICK_SLOP = 6;

@Component({
  selector: 'app-earth-stage',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './earth-stage.html',
  host: { class: 'block' },
})
export class EarthStage {
  protected readonly i18n = inject(I18n);
  readonly asteroids = input.required<readonly Asteroid[]>();

  private readonly factory = inject(SCENE_FACTORY);
  private readonly theme = inject(Theme);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly list = viewChild.required<ElementRef<HTMLUListElement>>('list');
  private readonly scene = signal<Scene | null>(null);
  private destroyed = false;
  private drag: { x: number; y: number; travelled: number } | null = null;

  protected readonly unavailable = signal(false);
  protected readonly spinning = signal(
    !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  protected readonly selectedId = signal<string | null>(null);
  protected readonly selected = computed(() =>
    this.asteroids().find((asteroid) => asteroid.id === this.selectedId()),
  );
  protected readonly hazardous = computed(
    () => this.asteroids().filter((asteroid) => asteroid.hazardous).length,
  );

  constructor() {
    afterNextRender(() => void this.build());
    effect(() => this.scene()?.setTheme(this.theme.mode()));
    effect(() => this.scene()?.setAsteroids(this.asteroids()));
    effect(() => this.scene()?.select(this.selected()?.id ?? null));
    effect(() => this.scene()?.setSpinning(this.spinning()));
    // A pick made in the 3D view may be far down the list.
    afterRenderEffect(() => {
      if (this.selectedId()) this.reveal();
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.scene()?.dispose();
    });
  }

  /** Scrolls the list alone: `scrollIntoView` would move the page too. */
  private reveal(): void {
    const list = this.list().nativeElement;
    const row = list.querySelector('[aria-pressed="true"]');
    if (!row) return;
    const outer = list.getBoundingClientRect();
    const inner = row.getBoundingClientRect();
    list.scrollBy?.({ top: inner.top - outer.top - (outer.height - inner.height) / 2 });
  }

  protected toggle(id: string): void {
    this.selectedId.update((current) => (current === id ? null : id));
    // A chosen object should hold still.
    if (this.selectedId()) this.spinning.set(false);
  }

  protected zoom(factor: number): void {
    this.scene()?.zoom(factor);
  }

  /** Control (or Command) and the wheel, or a trackpad pinch, zoom the globe, not the page. */
  protected wheel(event: WheelEvent): void {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    // A mouse notch is about 100 and a pinch about 3, so large steps are capped.
    this.zoom(Math.exp(-Math.max(-50, Math.min(50, event.deltaY)) * 0.005));
  }

  protected press(event: PointerEvent): void {
    this.drag = { x: event.clientX, y: event.clientY, travelled: 0 };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected move(event: PointerEvent): void {
    if (!this.drag) return;
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    this.drag = {
      x: event.clientX,
      y: event.clientY,
      travelled: this.drag.travelled + Math.abs(dx) + Math.abs(dy),
    };
    this.scene()?.rotate(dx, dy);
  }

  protected release(event: PointerEvent): void {
    if (this.drag && this.drag.travelled < CLICK_SLOP) {
      const id = this.scene()?.pick(event.offsetX, event.offsetY);
      if (id) this.toggle(id);
    }
    this.drag = null;
  }

  protected cancel(): void {
    this.drag = null;
  }

  private async build(): Promise<void> {
    try {
      const scene = await this.factory(this.canvas().nativeElement);
      if (this.destroyed) scene.dispose();
      else this.scene.set(scene);
    } catch {
      this.unavailable.set(true);
    }
  }
}
