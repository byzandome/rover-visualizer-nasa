import { TestBed } from '@angular/core/testing';
import { EVENT_LABELS } from '../data/donki';
import { ROVER_LIST } from '../models/rover';
import { en } from './en';
import { es } from './es';
import { I18n } from './i18n';

const browserSpeaks = (language: string) =>
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(language);

describe('I18n', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts in the language of the browser, English when it is another one', () => {
    browserSpeaks('es-MX');
    expect(TestBed.inject(I18n).lang()).toBe('es');

    TestBed.resetTestingModule();
    browserSpeaks('fr-FR');
    expect(TestBed.inject(I18n).lang()).toBe('en');
  });

  it('remembers the chosen language and marks the document with it', () => {
    browserSpeaks('en-US');
    const i18n = TestBed.inject(I18n);
    i18n.toggle();
    TestBed.tick();
    expect(document.documentElement.lang).toBe('es');
    expect(i18n.t()).toBe(es);

    TestBed.resetTestingModule();
    expect(TestBed.inject(I18n).lang()).toBe('es');
  });

  it.each([en, es])('names every camera, rover and event type', (words) => {
    for (const rover of ROVER_LIST) {
      expect(words.rovers[rover.id].summary).toBeTruthy();
      for (const camera of rover.cameras) expect(words.cameras[camera.id]).toBeTruthy();
    }
    for (const type of Object.keys(EVENT_LABELS)) expect(words.events[type]).toBeTruthy();
  });
});
