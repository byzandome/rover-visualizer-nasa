import { computed, effect, Service, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const KEY = 'space.theme';
/** Colour of the browser chrome, the same as `--color-void`. */
const CHROME: Record<ThemeMode, string> = { dark: '#010102', light: '#f4f6fb' };

/** Follows the system until the visitor chooses. `index.html` applies it before the first paint. */
@Service()
export class Theme {
  private readonly chosen = signal(read());
  private readonly system = signal<ThemeMode>('dark');

  readonly mode = computed(() => this.chosen() ?? this.system());

  constructor() {
    const query = globalThis.matchMedia?.('(prefers-color-scheme: light)');
    if (query) {
      this.system.set(query.matches ? 'light' : 'dark');
      query.addEventListener('change', ({ matches }) =>
        this.system.set(matches ? 'light' : 'dark'),
      );
    }
    effect(() => {
      const mode = this.mode();
      document.documentElement.dataset['theme'] = mode;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CHROME[mode]);
    });
  }

  toggle(): void {
    const next = this.mode() === 'dark' ? 'light' : 'dark';
    this.chosen.set(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage may be blocked; the choice lasts for this visit.
    }
  }
}

function read(): ThemeMode | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}
