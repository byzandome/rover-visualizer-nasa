import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Favorites } from '../../core/stores/favorites';
import { PageHeader } from '../../shared/ui/page-header';
import { PhotoGrid } from '../../shared/ui/photo-grid';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-favorites-page',
  imports: [RouterLink, PageHeader, PhotoGrid],
  template: `
    @let t = i18n.t();

    <app-page-header [heading]="t.favorites.heading" [description]="t.favorites.description" />
    @if (favorites.items().length) {
      <app-photo-grid [photos]="favorites.items()" />
    } @else {
      <div class="grid justify-items-center gap-4 rounded-lg px-6 py-12 text-center tile">
        <p class="text-mist">{{ t.favorites.empty }}</p>
        <a routerLink="/mars" class="btn btn-primary">{{ t.favorites.browse }}</a>
      </div>
    }
  `,
})
export default class FavoritesPage {
  protected readonly i18n = inject(I18n);
  protected readonly favorites = inject(Favorites);
}
