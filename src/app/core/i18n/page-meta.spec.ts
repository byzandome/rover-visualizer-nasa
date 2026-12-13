import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { en } from './en';
import { es } from './es';
import { I18n, LocalizedTitle } from './i18n';

@Component({ template: '' })
class Page {}

const content = (selector: string) => document.querySelector(selector)?.getAttribute('content');
const canonical = () => document.querySelector('link[rel="canonical"]')?.getAttribute('href');

describe('page metadata', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    TestBed.configureTestingModule({
      providers: [
        { provide: TitleStrategy, useExisting: LocalizedTitle },
        provideRouter([
          { path: 'asteroids', title: 'asteroids', component: Page },
          { path: 'favorites', title: 'favorites', component: Page },
        ]),
      ],
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it('describes the current page, without its filters, in the chosen language', async () => {
    const harness = await RouterTestingHarness.create('/asteroids?date=2026-12-13');
    TestBed.tick();
    expect(document.title).toBe(`${en.titles.asteroids} · Space`);
    expect(content('meta[name="description"]')).toBe(en.descriptions.asteroids);
    expect(content('meta[property="og:title"]')).toBe(document.title);
    expect(content('meta[property="og:description"]')).toBe(en.descriptions.asteroids);
    expect(content('meta[property="og:url"]')).toBe('https://space.zandome.dev/asteroids');
    expect(canonical()).toBe('https://space.zandome.dev/asteroids');

    TestBed.inject(I18n).toggle();
    harness.detectChanges();
    TestBed.tick();
    expect(content('meta[name="description"]')).toBe(es.descriptions.asteroids);
  });

  it('keeps personal pages out of search results', async () => {
    const harness = await RouterTestingHarness.create('/favorites');
    TestBed.tick();
    expect(content('meta[name="robots"]')).toBe('noindex');

    await harness.navigateByUrl('/asteroids');
    TestBed.tick();
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });
});
