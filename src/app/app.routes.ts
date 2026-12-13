import { CanMatchFn, Routes } from '@angular/router';
import { isRoverId } from './core/models/rover';

const knownRover: CanMatchFn = (_route, segments) => isRoverId(segments[1]?.path);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Space',
    loadComponent: () => import('./features/dashboard/dashboard'),
  },
  {
    path: 'mars',
    title: 'Mars rovers · Space',
    loadComponent: () => import('./features/mars/rovers').then((m) => m.Rovers),
  },
  {
    path: 'mars/:rover',
    canMatch: [knownRover],
    title: 'Mars photos · Space',
    loadComponent: () => import('./features/mars/gallery').then((m) => m.Gallery),
  },
  { path: 'gallery/:rover', redirectTo: 'mars/:rover' },
  {
    path: 'asteroids',
    title: 'Asteroids · Space',
    loadComponent: () => import('./features/asteroids/asteroids'),
  },
  {
    path: 'space-weather',
    title: 'Space weather · Space',
    loadComponent: () => import('./features/space-weather/space-weather'),
  },
  {
    path: 'earth',
    title: 'Earth · Space',
    loadComponent: () => import('./features/earth/earth'),
  },
  {
    path: 'favorites',
    title: 'Favorites · Space',
    loadComponent: () => import('./features/favorites/favorites-page'),
  },
  {
    path: '**',
    title: 'Not found · Space',
    loadComponent: () => import('./features/not-found/not-found'),
  },
];
