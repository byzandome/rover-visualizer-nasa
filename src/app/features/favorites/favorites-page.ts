import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Favorites } from '../../core/stores/favorites';
import { PageHeader } from '../../shared/ui/page-header';
import { PhotoGrid } from '../../shared/ui/photo-grid';

@Component({
  selector: 'app-favorites-page',
  imports: [RouterLink, PageHeader, PhotoGrid],
  template: `
    <app-page-header
      heading="Favorites"
      description="Photos you marked with the heart. They are stored in this browser only."
    />
    @if (favorites.items().length) {
      <app-photo-grid [photos]="favorites.items()" />
    } @else {
      <div class="grid justify-items-center gap-4 rounded-2xl px-6 py-12 text-center tile">
        <p class="text-mist">
          Nothing saved yet. Tap the heart on any rover photo to keep it here.
        </p>
        <a routerLink="/mars" class="btn btn-primary">Browse Mars photos</a>
      </div>
    }
  `,
})
export default class FavoritesPage {
  protected readonly favorites = inject(Favorites);
}
