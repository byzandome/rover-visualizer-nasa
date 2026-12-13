import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, distinctUntilChanged, skip } from 'rxjs';
import { Favorites } from './core/stores/favorites';
import { Theme } from './core/theme';
import { Icon } from './shared/ui/icon';
import { I18n } from './core/i18n/i18n';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app.html',
})
export class App {
  protected readonly favorites = inject(Favorites);
  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(Theme);
  protected readonly links = [
    { path: '/', label: 'overview', short: 'home' },
    { path: '/earth', label: 'earth', short: 'earth' },
    { path: '/asteroids', label: 'asteroids', short: 'rocks' },
    { path: '/space-weather', label: 'spaceWeather', short: 'sun' },
    { path: '/mars', label: 'mars', short: 'mars' },
    { path: '/favorites', label: 'favorites', short: 'saved' },
  ] as const;

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // A new page is announced by moving focus to it. Filters live in the query and keep focus.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        map((event) => event.urlAfterRedirects.split(/[?#]/)[0]),
        distinctUntilChanged(),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.main().nativeElement.focus({ preventScroll: true }));
  }
}
