import { computed, Service } from '@angular/core';
import { Photo } from '../models/photo';
import { persistedList } from './persisted';

@Service()
export class Favorites {
  private readonly list = persistedList<Photo>('rover.favorites');
  private readonly ids = computed(() => new Set(this.list().map((photo) => photo.id)));

  readonly items = this.list.asReadonly();

  has(id: string): boolean {
    return this.ids().has(id);
  }

  toggle(photo: Photo): void {
    this.list.update((items) =>
      this.has(photo.id) ? items.filter((item) => item.id !== photo.id) : [photo, ...items],
    );
  }
}
