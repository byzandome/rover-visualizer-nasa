import { InjectionToken } from '@angular/core';
import { Asteroid } from '../../../core/models/space';
import { ThemeMode } from '../../../core/theme';

/** What the stage needs from the 3D view. */
export interface Scene {
  setAsteroids(asteroids: readonly Asteroid[]): void;
  select(id: string | null): void;
  /** Id of the asteroid under a point of the canvas, in CSS pixels. */
  pick(x: number, y: number): string | null;
  rotate(dx: number, dy: number): void;
  zoom(factor: number): void;
  setSpinning(spinning: boolean): void;
  setTheme(theme: ThemeMode): void;
  dispose(): void;
}

export type SceneFactory = (canvas: HTMLCanvasElement) => Promise<Scene>;

/** three.js is loaded on demand, so the rest of the page never waits for it. */
export const SCENE_FACTORY = new InjectionToken<SceneFactory>('SCENE_FACTORY', {
  providedIn: 'root',
  factory: () => async (canvas) => {
    const { SpaceScene } = await import('./space-scene');
    return new SpaceScene(canvas);
  },
});
