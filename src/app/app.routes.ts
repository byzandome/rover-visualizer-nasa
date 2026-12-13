import { CanMatchFn, Routes } from '@angular/router';
import { isRoverId } from './core/models/rover';

const knownRover: CanMatchFn = (_route, segments) => isRoverId(segments[1]?.path);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'overview',
    loadComponent: () => import('./features/dashboard/dashboard'),
  },
  {
    path: 'mars',
    title: 'mars',
    loadComponent: () => import('./features/mars/rovers').then((m) => m.Rovers),
  },
  {
    path: 'mars/:rover',
    canMatch: [knownRover],
    title: 'marsPhotos',
    loadComponent: () => import('./features/mars/gallery').then((m) => m.Gallery),
  },
  { path: 'gallery/:rover', redirectTo: 'mars/:rover' },
  {
    path: 'asteroids',
    title: 'asteroids',
    loadComponent: () => import('./features/asteroids/asteroids'),
  },
  {
    path: 'space-weather',
    title: 'spaceWeather',
    loadComponent: () => import('./features/space-weather/space-weather'),
  },
  {
    path: 'earth',
    title: 'earth',
    loadComponent: () => import('./features/earth/earth'),
  },
  {
    path: 'favorites',
    title: 'favorites',
    loadComponent: () => import('./features/favorites/favorites-page'),
  },
  {
    path: '**',
    title: 'notFound',
    loadComponent: () => import('./features/not-found/not-found'),
  },
];
