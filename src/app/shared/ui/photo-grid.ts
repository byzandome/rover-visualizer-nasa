import { DatePipe } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { cameraName } from '../../core/i18n/camera-name';
import { Photo } from '../../core/models/photo';
import { Favorites } from '../../core/stores/favorites';
import { Icon } from './icon';
import { Lightbox } from './lightbox';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-photo-grid',
  imports: [DatePipe, Icon, Lightbox],
  host: { class: 'block' },
  template: `
    @let t = i18n.t();
    @let locale = i18n.locale();

    <ul class="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      @for (photo of photos(); track photo.id; let index = $index) {
        <li
          class="relative overflow-hidden rounded-lg tile [contain-intrinsic-size:auto_300px] [content-visibility:auto]"
        >
          <button type="button" class="block w-full text-left" (click)="selected.set(index)">
            <img
              [src]="photo.thumb"
              [alt]="photo.title"
              lang="en"
              loading="lazy"
              decoding="async"
              width="320"
              height="320"
              class="aspect-square w-full bg-hull object-cover"
            />
            <span class="block px-3 py-2">
              <span class="block truncate text-sm font-semibold">
                {{ photo.cameraName ? cameraName(photo) : photo.title }}
              </span>
              <span class="block text-xs text-mist tabular-nums">
                {{ photo.takenAt | date: 'd MMM y' : 'UTC' : locale }}
                @if (photo.sol !== null) {
                  (sol {{ photo.sol }})
                }
              </span>
            </span>
          </button>
          <button
            type="button"
            class="btn-icon absolute top-2 right-2"
            [class.text-accent]="favorites.has(photo.id)"
            [attr.aria-pressed]="favorites.has(photo.id)"
            [attr.aria-label]="t.photo.favoriteNamed(photo.title)"
            (click)="favorites.toggle(photo)"
          >
            <app-icon name="heart" [filled]="favorites.has(photo.id)" />
          </button>
        </li>
      }
    </ul>
    <app-lightbox [photos]="photos()" [(index)]="selected" />
  `,
})
export class PhotoGrid {
  protected readonly i18n = inject(I18n);
  readonly photos = input.required<Photo[]>();
  protected readonly favorites = inject(Favorites);
  protected readonly selected = signal<number | null>(null);
  protected cameraName(photo: Photo): string {
    return cameraName(this.i18n.t(), photo);
  }
}
