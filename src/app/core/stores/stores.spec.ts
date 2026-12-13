import { TestBed } from '@angular/core/testing';
import { Photo } from '../models/photo';
import { Favorites } from './favorites';
import { SavedFilters } from './saved-filters';

const photo = { id: 'curiosity-1', rover: 'curiosity' } as Photo;

describe('Favorites', () => {
  beforeEach(() => localStorage.clear());

  it('toggles a photo and survives a reload', () => {
    const favorites = TestBed.inject(Favorites);
    favorites.toggle(photo);
    expect(favorites.has(photo.id)).toBe(true);
    TestBed.tick();

    TestBed.resetTestingModule();
    expect(TestBed.inject(Favorites).items()).toEqual([photo]);

    TestBed.inject(Favorites).toggle(photo);
    expect(TestBed.inject(Favorites).items()).toEqual([]);
  });

  it('starts empty when storage is corrupt', () => {
    localStorage.setItem('space.favorites', '{oops');
    expect(TestBed.inject(Favorites).items()).toEqual([]);
  });
});

describe('SavedFilters', () => {
  beforeEach(() => localStorage.clear());

  it('saves a search once and removes it', () => {
    const saved = TestBed.inject(SavedFilters);
    const filters = { sol: 10, date: '', camera: '' };
    saved.save('curiosity', filters);
    saved.save('curiosity', filters);
    expect(saved.items()).toHaveLength(1);
    saved.remove(saved.items()[0].id);
    expect(saved.items()).toEqual([]);
  });
});
