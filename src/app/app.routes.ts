import { CanMatchFn, Routes } from '@angular/router';
import { isRoverId } from './core/models/rover';

const knownRover: CanMatchFn = (_route, segments) => isRoverId(segments[1]?.path);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Rover Visualizer',
    loadComponent: () => import('./features/dashboard/dashboard'),
  },
  {
    path: 'mars',
    title: 'Mars rovers · Rover Visualizer',
    loadComponent: () => import('./features/mars/rovers').then((m) => m.Rovers),
  },
  {
    path: 'mars/:rover',
    canMatch: [knownRover],
    title: 'Mars photos · Rover Visualizer',
    loadComponent: () => import('./features/mars/gallery').then((m) => m.Gallery),
  },
  { path: 'gallery/:rover', redirectTo: 'mars/:rover' },
  {
    path: 'asteroids',
    title: 'Asteroids · Rover Visualizer',
    loadComponent: () => import('./features/asteroids/asteroids'),
  },
  {
    path: 'space-weather',
    title: 'Space weather · Rover Visualizer',
    loadComponent: () => import('./features/space-weather/space-weather'),
  },
  {
    path: 'earth',
    title: 'Earth · Rover Visualizer',
    loadComponent: () => import('./features/earth/earth'),
  },
  {
    path: 'favorites',
    title: 'Favorites · Rover Visualizer',
    loadComponent: () => import('./features/favorites/favorites-page'),
  },
  {
    path: '**',
    title: 'Not found · Rover Visualizer',
    loadComponent: () => import('./features/not-found/not-found'),
  },
];
