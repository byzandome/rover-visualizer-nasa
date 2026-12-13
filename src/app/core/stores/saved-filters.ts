import { Service } from '@angular/core';
import { paramsFromFilters } from '../filters';
import { PhotoFilters } from '../models/photo';
import { RoverId } from '../models/rover';
import { persistedList } from './persisted';

export interface SavedFilter {
  id: string;
  rover: RoverId;
  filters: PhotoFilters;
}

@Service()
export class SavedFilters {
  private readonly list = persistedList<SavedFilter>('space.filters');

  readonly items = this.list.asReadonly();

  save(rover: RoverId, filters: PhotoFilters): void {
    const id = `${rover}?${new URLSearchParams(paramsFromFilters(filters))}`;
    this.list.update((items) =>
      items.some((item) => item.id === id) ? items : [{ id, rover, filters }, ...items],
    );
  }

  restore(item: SavedFilter): void {
    this.save(item.rover, item.filters);
  }

  remove(id: string): void {
    this.list.update((items) => items.filter((item) => item.id !== id));
  }
}
