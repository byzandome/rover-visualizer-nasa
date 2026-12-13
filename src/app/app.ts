import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Favorites } from './core/stores/favorites';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  protected readonly favorites = inject(Favorites);
  protected readonly links = [
    { path: '/', label: 'Overview', short: 'Home' },
    { path: '/earth', label: 'Earth', short: 'Earth' },
    { path: '/asteroids', label: 'Asteroids', short: 'Rocks' },
    { path: '/space-weather', label: 'Space weather', short: 'Sun' },
    { path: '/mars', label: 'Mars', short: 'Mars' },
    { path: '/favorites', label: 'Favorites', short: 'Saved' },
  ];
}
