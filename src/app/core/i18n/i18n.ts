import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { computed, effect, inject, Service, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Dictionary, en, PageTitle } from './en';
import { es } from './es';

registerLocaleData(localeEs);

export type Lang = 'en' | 'es';

const KEY = 'space.lang';
/** Where the site lives, for the addresses search engines keep. */
const ORIGIN = 'https://space.zandome.dev';
/** Pages with nothing to find from outside. */
const UNLISTED: PageTitle[] = ['favorites', 'notFound'];
const DICTIONARIES: Record<Lang, Dictionary> = { en, es };
/** Locale ids for the date and number pipes. */
const LOCALES: Record<Lang, string> = { en: 'en-US', es: 'es' };

/** The language of our own copy. What NASA writes stays in English. */
@Service()
export class I18n {
  private readonly current = signal<Lang>(initial());

  readonly lang = this.current.asReadonly();
  readonly t = computed(() => DICTIONARIES[this.current()]);
  readonly locale = computed(() => LOCALES[this.current()]);

  constructor() {
    effect(() => (document.documentElement.lang = this.current()));
  }

  toggle(): void {
    const next = this.current() === 'en' ? 'es' : 'en';
    this.current.set(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage may be blocked; the choice lasts for this visit.
    }
  }
}

function initial(): Lang {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    // Without storage the browser language decides.
  }
  if (stored === 'en' || stored === 'es') return stored;
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
}

/** Route titles are dictionary keys, so the title and the description follow the language. */
@Service()
export class LocalizedTitle extends TitleStrategy {
  private readonly i18n = inject(I18n);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly page = signal<PageTitle>('overview');
  private readonly path = signal('/');

  constructor() {
    super();
    effect(() => {
      const page = this.page();
      const words = this.i18n.t();
      const name = words.titles[page];
      const title = page === 'overview' ? name : `${name} · Space`;
      const description = words.descriptions[page];
      const url = ORIGIN + this.path();

      this.title.setTitle(title);
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ property: 'og:description', content: description });
      this.meta.updateTag({ property: 'og:url', content: url });
      canonical().href = url;
      if (UNLISTED.includes(page)) this.meta.updateTag({ name: 'robots', content: 'noindex' });
      else this.meta.removeTag('name="robots"');
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.page.set((this.buildTitle(snapshot) as PageTitle | undefined) ?? 'overview');
    this.path.set(snapshot.url.split(/[?#]/)[0]);
  }
}

function canonical(): HTMLLinkElement {
  const existing = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (existing) return existing;
  const link = document.createElement('link');
  link.rel = 'canonical';
  return document.head.appendChild(link);
}
