import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { computed, effect, inject, Service, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Dictionary, en, PageTitle } from './en';
import { es } from './es';

registerLocaleData(localeEs);

export type Lang = 'en' | 'es';

const KEY = 'space.lang';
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
    effect(() => {
      document.documentElement.lang = this.current();
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute('content', this.t().description);
    });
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

/** Route titles are dictionary keys, so they follow the language. */
@Service()
export class LocalizedTitle extends TitleStrategy {
  private readonly i18n = inject(I18n);
  private readonly title = inject(Title);
  private readonly page = signal<PageTitle>('overview');

  constructor() {
    super();
    effect(() => {
      const page = this.page();
      const name = this.i18n.t().titles[page];
      this.title.setTitle(page === 'overview' ? name : `${name} · Space`);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.page.set((this.buildTitle(snapshot) as PageTitle | undefined) ?? 'overview');
  }
}
